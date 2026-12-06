#!/usr/bin/env python3
"""Check each linear pull-request commit for removals and replacements."""

import subprocess
import sys


def git(*args):
    return subprocess.run(
        ["git", *args], check=True, stdout=subprocess.PIPE,
        stderr=subprocess.PIPE, text=True, errors="surrogateescape",
    ).stdout


def check_diff(parent, commit):
    errors = []
    raw = git("diff", "--no-ext-diff", "--no-renames", "--raw", "-z", parent, commit)
    entries = raw.split("\0")
    for metadata, path in zip(entries[0::2], entries[1::2]):
        old_mode, new_mode, _, _, status = metadata[1:].split()
        if status not in ("A", "M"):
            errors.append(f"{path!r}: {status} is not an addition")
        elif status == "M" and old_mode != new_mode:
            errors.append(f"{path!r}: changing an existing file's mode is not an addition")

    numstat = git(
        "diff", "--no-ext-diff", "--no-textconv", "--no-renames",
        "--numstat", "-z", parent, commit,
    )
    for record in filter(None, numstat.split("\0")):
        added, removed, path = record.split("\t", 2)
        if added == "-" or removed == "-":
            # A new binary is an addition; changing an existing binary is not.
            if not any(
                item.startswith(":000000 ") and candidate == path
                for item, candidate in zip(entries[0::2], entries[1::2])
            ):
                errors.append(f"{path!r}: changes to an existing binary are not additions")
        elif int(removed) != 0:
            errors.append(f"{path!r}: removes {removed} line(s)")
    return errors


def check_history(base, head):
    subprocess.run(
        ["git", "merge-base", "--is-ancestor", base, head],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
    )
    commits = git("rev-list", "--first-parent", "--reverse", f"{base}..{head}").splitlines()
    errors = []
    for commit in commits:
        parts = git("rev-list", "--parents", "-n", "1", commit).split()
        if len(parts) != 2:
            errors.append(f"{commit}: merge commits are not supported")
            continue
        errors.extend(f"{commit[:12]}: {error}" for error in check_diff(parts[1], commit))
    return errors


def main():
    if len(sys.argv) != 3:
        raise ValueError("expected base and head commit SHAs")
    errors = check_history(sys.argv[1], sys.argv[2])
    if errors:
        for error in errors:
            print(error, file=sys.stderr)
        return 1
    print("All checked commits contain additions only.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, subprocess.CalledProcessError) as error:
        print(f"Addition-only check could not verify the pull request: {error}", file=sys.stderr)
        sys.exit(1)
