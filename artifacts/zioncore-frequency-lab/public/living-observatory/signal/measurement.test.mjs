import assert from "node:assert/strict";
import test from "node:test";
import { peakFrequency } from "./measurement.mjs";

test("reports the strongest frequency bin and its resolution", () => {
  const result = peakFrequency([-10, -70, -20, -40], 48000, 2048);
  assert.equal(result.frequencyHz, 46.875);
  assert.equal(result.binWidthHz, 23.4375);
  assert.equal(result.relativeLevelDb, -20);
});

test("does not invent a peak for silence or unusable values", () => {
  assert.equal(peakFrequency([-Infinity, -Infinity, -Infinity], 48000, 2048), null);
  assert.equal(peakFrequency([-10, -100, NaN], 48000, 2048), null);
});
