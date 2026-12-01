# ZionCore release runbook

## One command

```sh
scripts/finish.sh                 # all automated phases
scripts/finish.sh --skip-emulator # when the Firestore emulator cannot download
LIVE_URL=https://example.test scripts/finish.sh
```

The script installs with the frozen lockfile, runs `verify:release`, builds both
frontends, starts the API and both frontends locally and checks `/api/healthz`
through each proxy, audits dependencies, scans for secret patterns, runs unit
tests and probes the live site. It never changes remote state. It prints PASS,
FAIL and BLOCKED lists and exits non-zero on any FAIL.

## Phases that need a person

| Phase | Owner action |
|---|---|
| 2 | Review the critical Dependabot alert in Security, then fix it. |
| 5, 6 | Publish the Replit deployment and set production secrets. |
| 8 | Enable Replit Publishing → Monitoring alerts. The scheduled workflow `live-smoke.yml` also checks the live site. |
| 10 | Decide how both frontends share authentication. |
| 11 | Re-check Firebase App Check, quota and rules in the Firebase console. |
| 12 | Test AI, wallet and Stripe test-mode flows with real keys. |
| 14 | Verify cross-app links on the deployed host (they rely on Replit path routing). |
| 18 | Approve the feedback-feature design before it is built. |

## Release

1. `scripts/finish.sh` shows no FAIL.
2. CI is green on the release commit.
3. Publish in Replit, then confirm `GET /api/healthz` returns 200.
4. Tag the release, for example `v1.0.0`.

See also `docs/production-operations.md`.
