const outcomes = ["yes", "no", "unknown", "not-recorded"];

export function summarizeReports(texts) {
  const counts = { yes: 0, no: 0, unknown: 0, "not-recorded": 0, invalid: 0 };
  for (const text of texts) {
    let report;
    try {
      report = JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      counts.invalid++;
      continue;
    }
    if (
      !report || report.kind !== "local-signal-observation" ||
      !report.measurement || typeof report.measurement.observedAt !== "string" ||
      !Number.isFinite(report.measurement.frequencyHz) ||
      !outcomes.includes(report.outcome)
    ) {
      counts.invalid++;
      continue;
    }
    counts[report.outcome]++;
  }
  return counts;
}
