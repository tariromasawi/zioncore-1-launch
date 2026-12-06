import assert from "node:assert/strict";
import test from "node:test";
import { readHealth } from "./health.mjs";

test("reports only the API's actual ok response", async () => {
  let request;
  const result = await readHealth(async (...args) => {
    request = args;
    return { ok: true, json: async () => ({ status: "ok" }) };
  });
  assert.equal(result, "API reported ok");
  assert.equal(request[0], "/api/healthz");
  assert.equal(request[1].credentials, "omit");
});

test("does not mistake invalid, non-ok or failed responses for health", async () => {
  assert.match(await readHealth(async () => ({ ok: false, status: 503 })), /HTTP 503/);
  assert.match(await readHealth(async () => ({ ok: true, json: async () => ({}) })), /invalid/);
  assert.match(await readHealth(async () => ({ ok: true, json: async () => ({ status: "degraded" }) })), /Unknown/);
  assert.match(await readHealth(async () => { throw new Error("offline"); }), /Unavailable/);
});

test("reports timeouts distinctly", async () => {
  assert.match(await readHealth(async () => { throw Object.assign(new Error(), { name: "AbortError" }); }), /timed out/);
});
