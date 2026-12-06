import { summarizeReports } from "./outcomes.mjs";

const input = document.querySelector("#outcome-files");
const summary = document.querySelector("#outcome-summary");
let selection = 0;

input.addEventListener("change", async () => {
  const current = ++selection;
  const files = Array.from(input.files);
  if (!files.length) {
    summary.textContent = "No reports selected.";
    return;
  }
  if (files.length > 50 || files.some(file => file.size > 1024 * 1024)) {
    summary.textContent = "Select no more than 50 reports, each at most 1 MB.";
    return;
  }
  summary.textContent = "Reading selected reports…";
  try {
    const counts = summarizeReports(await Promise.all(files.map(file => file.text())));
    if (current !== selection) return;
    summary.textContent = `Decision helped: ${counts.yes}; not helped: ${counts.no}; unsure: ${counts.unknown}; not recorded: ${counts["not-recorded"]}; invalid: ${counts.invalid}.`;
  } catch (error) {
    if (current === selection) summary.textContent = `Could not read the selected reports: ${error.message}`;
  }
});
