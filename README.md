# ZionCore 1

Complete ZionCore 1 application source in a pnpm monorepo. The public root is ZionCore Frequency Lab; the separate ZionCore 2 experience is served under /zioncore-2nd/. The API server and shared libraries are included.

## Build and verification

- Use Node.js 24 and pnpm 10 (see pnpm-workspace.yaml).
- Install: `pnpm install --frozen-lockfile`
- Run release checks: `pnpm run verify:release`
- Replit artifact entry points and local workflows are documented in each artifact directory.

## Local frontend and API

The two Vite frontends normally use same-origin `/api` routes. Replit routes
those requests to the API service; standalone Vite does not. After installing
dependencies, start these commands in separate terminals on a trusted machine:

```bash
HOST=127.0.0.1 PORT=8080 pnpm --filter @workspace/api-server dev
PORT=18238 BASE_PATH=/ API_PROXY_TARGET=http://127.0.0.1:8080 pnpm --filter @workspace/zioncore-frequency-lab exec vite --config vite.config.ts --host 127.0.0.1
PORT=22221 BASE_PATH=/zioncore-2nd/ API_PROXY_TARGET=http://127.0.0.1:8080 pnpm --filter @workspace/zioncore-2nd exec vite --config vite.config.ts --host 127.0.0.1
```

Open `http://127.0.0.1:18238/` for ZionCore 1 and
`http://127.0.0.1:22221/zioncore-2nd/` for ZionCore 2. The `HOST` setting
restricts the API to loopback; without it the API uses its existing default
listener. The Vite proxy is development-only; production hosting
must route `/api` to the API server. The ZionCore 2 health check confirms only
the public API health endpoint, not Firebase, AI, billing, or other services.
Firebase-dependent features still require the configuration described below and
in the artifact setup guides. These two local Vite servers use different
origins: links from ZionCore 2 to ZionCore 1 require a shared path router such
as the Replit setup and do not switch ports automatically.

## Configuration and secrets

Environment-specific values are intentionally not committed. Configure required credentials through the deployment platform's secret manager. Safe variable-name templates are in the relevant artifact `.env.example` files and setup guides. Never commit service-account JSON, API secrets, payment secrets, passwords, or customer data.

The checked-in Replit configuration retains workflow and deployment structure, but its local and production value blocks were removed from this public snapshot.

## Included applications

- `artifacts/zioncore-frequency-lab` — ZionCore 1
- `artifacts/zioncore-2nd` — separately preserved ZionCore 2
- `artifacts/api-server` — shared API services
- `lib/` — shared contracts, clients, integrations, and data packages
