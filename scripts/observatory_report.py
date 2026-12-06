#!/usr/bin/env python3
"""Produce a bounded, evidence-based report from GitHub Actions runs."""

import datetime
import html
import json
import os
from pathlib import Path
import subprocess
import sys


def report(repository, branch, runs, observed_at):
    completed = [run for run in runs if run.get("status") == "completed"]
    counts = {}
    for run in completed:
        conclusion = run.get("conclusion") or "unknown"
        counts[conclusion] = counts.get(conclusion, 0) + 1

    lines = [
        "# Observatory evidence report",
        "",
        f"- Repository: {html.escape(repository)}",
        f"- Branch: {html.escape(branch)}",
        f"- Observed at: {observed_at}",
        f"- Sample: {len(runs)} most recent workflow runs on this branch "
        "(maximum 30); not a complete history.",
        f"- Completed runs: {len(completed)}",
        "",
        "## Completed run conclusions",
        "",
    ]
    if counts:
        lines.extend(f"- {html.escape(key)}: {value}" for key, value in sorted(counts.items()))
    else:
        lines.append("- No completed runs in the sample; health is unknown.")

    failures = [run for run in completed if run.get("conclusion") in ("failure", "timed_out", "action_required")]
    lines += ["", "## Recent failures requiring investigation", ""]
    if failures:
        for run in failures[:10]:
            name = html.escape(str(run.get("name") or "Unnamed workflow")).replace("\n", " ")
            run_id = run.get("id")
            lines.append(f"- {name}: {run.get('conclusion')} (run ID: {run_id})")
    else:
        lines.append("- None in this sample. This does not establish that the system is healthy.")

    lines += [
        "",
        "## Interpretation and limits",
        "",
        "These are GitHub Actions observations, not live application health, "
        "security certification, predictions, or spiritual revelations. "
        "A missing or stale run is not evidence of success.",
        "Investigate failures in the Actions tab. Review possible improvements "
        "and dependency updates separately; this report changes no code.",
        "",
    ]
    return "\n".join(lines)


def main():
    repository = os.environ["GITHUB_REPOSITORY"]
    branch = os.environ["OBSERVATORY_BRANCH"]
    output = Path(os.environ["OBSERVATORY_REPORT_PATH"])
    result = subprocess.run(
        [
            "gh", "api", "--method", "GET",
            f"repos/{repository}/actions/runs",
            "-f", "per_page=30",
            "-f", f"branch={branch}",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    payload = json.loads(result.stdout)
    runs = payload["workflow_runs"]
    observed_at = datetime.datetime.now(datetime.timezone.utc).isoformat()
    output.write_text(report(repository, branch, runs, observed_at), encoding="utf-8")


if __name__ == "__main__":
    try:
        main()
    except (KeyError, OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"Observatory report failed: {error}", file=sys.stderr)
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr, file=sys.stderr)
        sys.exit(1)
