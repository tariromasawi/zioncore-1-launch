#!/usr/bin/env python3
"""Write an append-only, verified Git bundle of every local ref.

The bundle contains the commits and other Git objects reachable from the
source repository's refs. It does not copy an uncommitted working tree,
ignored files, databases, object storage, or secrets that were never
committed. Verification mirror-clones the bundle in a temporary directory
and checks the recorded refs, HEAD, checksum, and commit count.

A verified snapshot is a local copy of Git objects the source already had.
It is not encrypted, offsite, or a guarantee that history can be recovered
after this directory, the machine, or the remote is lost.
"""

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path


class BackupError(Exception):
    """The backup was not published."""


def git(repo, *args, check=True):
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        errors="surrogateescape",
    )
    if check and result.returncode != 0:
        detail = result.stderr.strip() or f"git {' '.join(args)} failed"
        raise BackupError(detail)
    return result


def sha256_file(path):
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def resolved_git_path(repo, *args):
    raw = git(repo, *args).stdout.strip()
    path = Path(raw)
    if not path.is_absolute():
        path = Path(repo) / path
    return path.resolve()


def within(child, parent):
    try:
        Path(child).resolve().relative_to(Path(parent).resolve())
    except ValueError:
        return False
    return True


def list_refs(repo):
    raw = git(repo, "for-each-ref", "--format=%(objectname) %(refname)").stdout
    refs = []
    for line in raw.splitlines():
        sha, name = line.split(" ", 1)
        refs.append({"name": name, "sha": sha})
    refs.sort(key=lambda item: item["name"])
    return refs


def assert_separate(source, destination):
    source = Path(source).resolve()
    destination = Path(destination).resolve()
    git_dir = resolved_git_path(source, "rev-parse", "--absolute-git-dir")
    if within(destination, source) or within(destination, git_dir) or within(source, destination):
        raise BackupError(
            "the destination must be outside the source repository and its Git directory"
        )


def create_backup(source, destination, *, now=None, verify=True):
    source = Path(source).resolve()
    destination = Path(destination).resolve()
    if git(source, "rev-parse", "--is-inside-work-tree", check=False).stdout.strip() != "true" \
            and git(source, "rev-parse", "--is-bare-repository").stdout.strip() != "true":
        raise BackupError(f"{source} is not a Git repository")
    assert_separate(source, destination)

    head_result = git(source, "rev-parse", "--verify", "HEAD", check=False)
    if head_result.returncode != 0:
        raise BackupError("the repository has no commits to back up")
    head = head_result.stdout.strip()
    symbolic = git(source, "symbolic-ref", "-q", "HEAD", check=False)
    head_ref = symbolic.stdout.strip() if symbolic.returncode == 0 else None
    refs = list_refs(source)
    if not refs:
        raise BackupError("the repository has no refs to back up")

    if git(source, "rev-parse", "--is-shallow-repository").stdout.strip() == "true":
        raise BackupError(
            "a shallow repository cannot make a self-contained backup; "
            "fetch the full history and run again"
        )

    when = now or datetime.now(timezone.utc)
    if when.tzinfo is None:
        raise BackupError("backup timestamp must be timezone-aware")
    when = when.astimezone(timezone.utc).replace(microsecond=0)
    snapshot = f"{when.strftime('%Y%m%dT%H%M%SZ')}-{head[:12]}"
    final = destination / snapshot
    if final.exists():
        raise BackupError(f"snapshot already exists and will not be replaced: {final}")

    destination.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=f".partial-{snapshot}-", dir=destination))
    try:
        bundle_path = staging / "repository.bundle"
        git(source, "bundle", "create", str(bundle_path), "--all")
        bare = git(source, "rev-parse", "--is-bare-repository").stdout.strip() == "true"
        dirty = False
        if not bare:
            status = git(source, "status", "--porcelain=v1", "-z")
            dirty = bool(status.stdout)
        manifest = {
            "format": "zioncore-observatory-repository-backup-v1",
            "created_at": when.isoformat().replace("+00:00", "Z"),
            "snapshot": snapshot,
            "source": str(source),
            "head": head,
            "head_ref": head_ref,
            "source_shallow": False,
            "source_bare": bare,
            "refs": refs,
            "commit_count": int(git(source, "rev-list", "--all", "--count").stdout.strip()),
            "bundle": "repository.bundle",
            "bundle_sha256": sha256_file(bundle_path),
            "bundle_bytes": bundle_path.stat().st_size,
            "worktree_dirty": dirty,
            "worktree_copied": False,
            "verified": False,
            "limits": [
                "Committed Git objects reachable from local refs only.",
                "A shallow source is refused because its bundle would not contain every parent commit.",
                "Uncommitted work, ignored files, databases, object storage, and uncommitted secrets are not included.",
                "This directory is not encrypted and is not an offsite copy.",
                "Verification mirror-clones the bundle and matches recorded refs, HEAD, checksum, and commit count.",
                "Previous snapshots are left in place. An existing snapshot name is never replaced.",
            ],
        }
        if verify:
            verify_bundle(bundle_path, manifest)
            manifest["verified"] = True
        (staging / "manifest.json").write_text(
            json.dumps(manifest, indent=2, sort_keys=True) + "\n",
            encoding="utf-8",
        )
        os.rename(staging, final)
    except Exception:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    published = json.loads((final / "manifest.json").read_text(encoding="utf-8"))
    return published


def verify_bundle(bundle_path, manifest):
    bundle_path = Path(bundle_path)
    if sha256_file(bundle_path) != manifest["bundle_sha256"]:
        raise BackupError("bundle checksum does not match the manifest")
    clone_parent = Path(tempfile.mkdtemp(prefix="observatory-restore-"))
    mirror = clone_parent / "mirror.git"
    try:
        result = subprocess.run(
            ["git", "clone", "--mirror", "--quiet", str(bundle_path), str(mirror)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            errors="surrogateescape",
        )
        if result.returncode != 0:
            detail = result.stderr.strip() or "bundle mirror clone failed"
            raise BackupError(detail)
        for ref in manifest["refs"]:
            parsed = git(mirror, "rev-parse", "--verify", ref["name"], check=False)
            if parsed.returncode != 0 or parsed.stdout.strip() != ref["sha"]:
                raise BackupError(f"restored ref {ref['name']} did not match the manifest")
        kind = git(mirror, "cat-file", "-t", manifest["head"], check=False)
        if kind.returncode != 0 or kind.stdout.strip() != "commit":
            raise BackupError("restored HEAD commit is missing")
        count = int(git(mirror, "rev-list", "--all", "--count").stdout.strip())
        if count != manifest["commit_count"]:
            raise BackupError(
                f"restored commit count {count} does not match recorded {manifest['commit_count']}"
            )
    finally:
        shutil.rmtree(clone_parent, ignore_errors=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, help="Git repository to read")
    parser.add_argument("--destination", required=True, help="Directory that receives a new snapshot")
    parser.add_argument(
        "--no-verify",
        action="store_true",
        help="Write the bundle without the temporary restore check. Not a verified backup.",
    )
    args = parser.parse_args(argv)
    manifest = create_backup(args.source, args.destination, verify=not args.no_verify)
    print(json.dumps(
        {
            "snapshot": manifest["snapshot"],
            "head": manifest["head"],
            "commit_count": manifest["commit_count"],
            "ref_count": len(manifest["refs"]),
            "verified": manifest["verified"],
            "bundle_sha256": manifest["bundle_sha256"],
        },
        indent=2,
        sort_keys=True,
    ))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except BackupError as error:
        print(f"Repository backup failed: {error}", file=sys.stderr)
        sys.exit(1)
