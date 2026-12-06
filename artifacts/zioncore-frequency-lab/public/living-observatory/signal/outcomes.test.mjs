import assert from "node:assert/strict";
import test from "node:test";
import { summarizeReports } from "./outcomes.mjs";

const report = (outcome) => JSON.stringify({
  kind: "local-signal-observation",
  measurement: { observedAt: "2026-12-06T15:00:00Z", frequencyHz: 440 },
  outcome,
});

test("counts recorded outcomes without mistaking missing feedback for success", () => {
  assert.deepEqual(summarizeReports([report("yes"), report("no"), report("unknown"), report("not-recorded")]),
    { yes: 1, no: 1, unknown: 1, "not-recorded": 1, invalid: 0 });
});

test("rejects malformed, foreign, or incomplete reports", () => {
  assert.equal(summarizeReports(["{", "null", "{}", report("invalid")]).invalid, 4);
});
