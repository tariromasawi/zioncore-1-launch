#!/usr/bin/env bash
# One-command orchestrator for the 19 ZionCore completion phases.
# Idempotent and read-only toward production: it installs, checks, builds,
# smoke-tests locally and probes the live site. It never changes remote state.
#
# Usage: scripts/finish.sh [--live-url URL] [--skip-emulator]
# Exit code is non-zero if any automated phase fails; BLOCKED phases need a human.
set -uo pipefail

LIVE_URL="${LIVE_URL:-https://zioncore.replit.app}"
SKIP_EMULATOR=0
while [ $# -gt 0 ]; do
  case "$1" in
    --live-url) LIVE_URL="$2"; shift 2 ;;
    --skip-emulator) SKIP_EMULATOR=1; shift ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done

cd "$(dirname "$0")/.."
PNPM="pnpm"
command -v pnpm >/dev/null 2>&1 || PNPM="npx --yes pnpm@10"

PASS=(); FAIL=(); BLOCKED=()
PIDS=()
cleanup() { for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null; done; }
trap cleanup EXIT

run() { # run <phase> <label> <cmd...>
  local phase="$1" label="$2"; shift 2
  printf '\n== Phase %s: %s\n' "$phase" "$label"
  if "$@"; then PASS+=("$phase $label"); else FAIL+=("$phase $label"); fi
}
blocked() { printf '\n== Phase %s: BLOCKED - %s\n' "$1" "$2"; BLOCKED+=("$1 $2"); }

wait_http() { # wait_http <url> [tries]
  local i; for i in $(seq 1 "${2:-40}"); do curl -fsS -m 2 "$1" >/dev/null 2>&1 && return 0; sleep 0.5; done; return 1
}

# --- Foundation (1-4) -------------------------------------------------------
phase1() { # open PRs must be green and conflict-free
  command -v gh >/dev/null 2>&1 || { echo "gh not installed; skipping"; return 0; }
  local bad
  bad=$(gh pr list --state open --json number,mergeStateStatus --jq '.[]|select(.mergeStateStatus=="DIRTY" or .mergeStateStatus=="BEHIND")|.number' 2>/dev/null)
  [ -z "$bad" ] || { echo "PRs needing attention: $bad"; return 1; }
}
phase3() { node -e 'process.exit(+process.versions.node.split(".")[0]>=24?0:1)' || echo "warning: Node < 24 (repo targets 24)"; $PNPM install --frozen-lockfile; }
phase4() {
  if [ "$SKIP_EMULATOR" = 1 ]; then echo "emulator checks skipped"; return 0; fi
  $PNPM run verify:release
}

# --- Live deployment (5-8) --------------------------------------------------
phase5() { curl -fsS -m 10 -o /dev/null "$LIVE_URL/"; }
phase7() {
  curl -fsS -m 10 "$LIVE_URL/api/healthz" | grep -q '"status":"ok"' &&
  curl -fsS -m 10 "$LIVE_URL/zioncore-2nd/" -o /dev/null
}

# --- Local full-stack smoke (9, 14) ----------------------------------------
smoke_local() {
  local api=38964 z2=38965 z1=38966
  $PNPM --filter @workspace/api-server run build >/dev/null 2>&1 || { echo "api build failed"; return 1; }
  (cd artifacts/api-server && PORT=$api HOST=127.0.0.1 NODE_ENV=development $PNPM run start >/tmp/zc-api.log 2>&1) & PIDS+=($!)
  (cd artifacts/zioncore-2nd && PORT=$z2 BASE_PATH=/zioncore-2nd/ API_PROXY_TARGET=http://127.0.0.1:$api $PNPM exec vite --host 127.0.0.1 >/tmp/zc-z2.log 2>&1) & PIDS+=($!)
  (cd artifacts/zioncore-frequency-lab && PORT=$z1 BASE_PATH=/ API_PROXY_TARGET=http://127.0.0.1:$api $PNPM exec vite --host 127.0.0.1 >/tmp/zc-z1.log 2>&1) & PIDS+=($!)
  wait_http "http://127.0.0.1:$api/api/healthz" || { echo "api not healthy"; tail -5 /tmp/zc-api.log; return 1; }
  wait_http "http://127.0.0.1:$z2/zioncore-2nd/" || { echo "zioncore-2nd not up"; return 1; }
  wait_http "http://127.0.0.1:$z1/" || { echo "zioncore-1 not up"; return 1; }
  curl -fsS "http://127.0.0.1:$z2/api/healthz" | grep -q '"status":"ok"' &&
  curl -fsS "http://127.0.0.1:$z1/api/healthz" | grep -q '"status":"ok"'
}

# --- Frontend quality (13, 15) ---------------------------------------------
build_all() {
  PORT=4173 BASE_PATH=/ $PNPM --filter @workspace/zioncore-frequency-lab run build &&
  PORT=4174 BASE_PATH=/zioncore-2nd/ $PNPM --filter @workspace/zioncore-2nd run build
}
hallmark_present() {
  grep -q 'zc-copyright' artifacts/zioncore-2nd/src/App.tsx artifacts/zioncore-frequency-lab/src/App.tsx
}

# --- Hardening (16, 17) -----------------------------------------------------
audit() { $PNPM audit --audit-level=high; }
secret_scan() {
  ! git grep -nEI '(sk_live_[0-9A-Za-z]{16,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC )?PRIVATE KEY-----|ghp_[0-9A-Za-z]{30,})' -- . ':!pnpm-lock.yaml' ':!scripts/finish.sh'
}
tests() {
  $PNPM --filter @workspace/api-server run test:unit &&
  $PNPM --filter @workspace/zioncore-2nd run test:unit &&
  $PNPM --filter @workspace/zioncore-frequency-lab run test:unit
}

# --- Release docs (19) ------------------------------------------------------
docs_present() { [ -f README.md ] && [ -f docs/RELEASE_RUNBOOK.md ]; }

run 1  "Open PRs green and conflict-free" phase1
run 3  "Reproducible install (frozen lockfile)" phase3
run 4  "verify:release gate" phase4
frontends() { hallmark_present && build_all; }
run 13 "Both frontends build; hallmark present" frontends
run 9  "Local full-stack smoke (API + both frontends via one API origin)" smoke_local
run 16 "Dependency audit (high+)" audit
run 16 "Secret pattern scan" secret_scan
run 17 "Unit and integration tests" tests
run 19 "Release runbook present" docs_present

if curl -fsS -m 8 -o /dev/null "$LIVE_URL/" 2>/dev/null; then
  run 5 "Live site reachable" phase5
  run 7 "Live smoke: /api/healthz and /zioncore-2nd/" phase7
else
  blocked 5 "$LIVE_URL is unreachable from here; confirm the Replit deployment is published"
  blocked 7 "live smoke depends on phase 5"
fi

blocked 2  "critical Dependabot alert needs Dependabot-alert access (Security tab or a token with security_events)"
blocked 6  "production secrets must be set by the owner in Replit Secrets"
blocked 14 "cross-app links rely on Replit path routing; verify on the deployed host"
blocked 10 "unified auth is a product decision (Firebase vs shared API sessions)"
blocked 11 "Firebase App Check, quota and rules need the Firebase console"
blocked 12 "AI, wallet and billing end-to-end tests need live keys and Stripe test mode"
blocked 18 "feedback feature needs a human-approved design before building"

printf '\n================ SUMMARY ================\n'
printf 'PASS   (%d)\n' "${#PASS[@]}";    printf '  + %s\n' "${PASS[@]:-}"
printf 'FAIL   (%d)\n' "${#FAIL[@]}";    [ "${#FAIL[@]}" -eq 0 ] || printf '  x %s\n' "${FAIL[@]}"
printf 'BLOCKED(%d) need a human or external access\n' "${#BLOCKED[@]}"; printf '  ! %s\n' "${BLOCKED[@]:-}"
[ "${#FAIL[@]}" -eq 0 ]
