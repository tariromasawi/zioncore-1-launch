#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/docs/COMPACT-VISION.md"

mkdir -p "$ROOT/docs"
cat > "$OUT" <<'EOF'
# Compact ZionCore vision brief

## Mission
Turn the earlier cosmic-language request into a clear engineering outcome: a complete, connected, verifiable project with one shared backend, two frontends, local launchability, live deployment checks, and a release-ready operating model.

## Convert the request into a delivery objective
- unify all unfinished project work into one working release branch
- connect all frontends to the shared API and shared health status
- ensure both project surfaces are operational locally and in production
- complete CI/security fixes and maintain a clean dependency state
- create a human-readable runbook and a live smoke check

## Core project architecture
- Shared API server is the system of record for health and core operations
- ZionCore frequency lab is the primary frontend experience
- ZionCore 2nd is the connected extension app and should consume the shared API rather than invent isolated logic
- Replit hosting is the deployment target, with Firebase, Stripe and AI integrations behind environment configuration

## Priority outcomes
1. Install and validate the project in a reproducible way using pnpm 10 and frozen lockfile installs.
2. Ensure both frontends build successfully and share one API origin.
3. Keep the repo in a clean, testable state with passing unit and verification checks.
4. Resolve the known dependency issue and preserve security hygiene.
5. Publish a live health check and maintain monitoring.
6. Document the release and handoff process so the project remains maintainable.

## Execution plan
- Step 1: keep the monorepo install reproducible and deterministic
- Step 2: validate release checks and fix CI blockers
- Step 3: connect both frontends to the shared API and health endpoints
- Step 4: patch dependency issues without destabilizing the lockfile
- Step 5: verify team-user access, secrets, and deployment environment
- Step 6: publish a running site and maintain smoke checks
- Step 7: document release actions and future roadmap decisions

## Constraints and guardrails
- No unsafe or unreviewed autonomous spreading or self-rewriting behavior
- No fake productivity claims; all checks must be verifiable
- Always prefer reproducible engineering over mystical, unbounded instructions
- Security issues must be fixed with reviewed, code-based changes
- Live deployment results must be confirmed before claiming success

## Final statement
The project should operate as a disciplined software product: connected, testable, documented, and deployable. The earlier request is translated into one concrete objective: deliver a complete working system, not an unbounded or self-propagating one.
EOF

echo "$OUT"
