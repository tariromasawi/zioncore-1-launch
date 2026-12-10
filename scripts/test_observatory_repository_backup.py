import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import subprocess
import tempfile
import unittest

from observatory_repository_backup import BackupError, create_backup, verify_bundle


class RepositoryBackupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.repo = self.root / "source"
        self.destination = self.root / "backups"
        self.repo.mkdir()
        self.git(self.repo, "init", "-q", "-b", "main")
        self.git(self.repo, "config", "user.name", "Test")
        self.git(self.repo, "config", "user.email", "test@example.invalid")
        (self.repo / "kept.txt").write_text("first\n", encoding="utf-8")
        self.commit(self.repo, "base")
        (self.repo / "kept.txt").write_text("first\nsecond\n", encoding="utf-8")
        self.commit(self.repo, "append")
        self.git(self.repo, "checkout", "-q", "-b", "feature")
        (self.repo / "feature.txt").write_text("feature\n", encoding="utf-8")
        self.commit(self.repo, "feature")
        self.git(self.repo, "tag", "-a", "v1", "-m", "feature tag")
        self.git(self.repo, "checkout", "-q", "main")

    def tearDown(self):
        self.temp.cleanup()

    def git(self, repo, *args):
        return subprocess.check_output(["git", "-C", str(repo), *args], text=True)

    def commit(self, repo, message):
        self.git(repo, "add", "-A")
        self.git(repo, "commit", "-qm", message)

    def test_backup_contains_every_ref_and_verifies_restore(self):
        manifest = create_backup(self.repo, self.destination)
        slot = self.destination / manifest["snapshot"]
        self.assertTrue(manifest["verified"])
        self.assertFalse(manifest["source_shallow"])
        self.assertFalse(manifest["worktree_copied"])
        self.assertEqual(manifest["commit_count"], 3)
        names = {item["name"] for item in manifest["refs"]}
        self.assertEqual(names, {"refs/heads/main", "refs/heads/feature", "refs/tags/v1"})
        mirror = self.root / "restored.git"
        subprocess.check_call(
            ["git", "clone", "--mirror", "--quiet", str(slot / "repository.bundle"), str(mirror)]
        )
        feature = self.git(mirror, "rev-parse", "refs/heads/feature").strip()
        self.assertEqual(
            subprocess.check_output(["git", "-C", str(mirror), "show", f"{feature}:feature.txt"], text=True),
            "feature\n",
        )
        self.assertEqual(self.git(mirror, "rev-parse", "refs/tags/v1").strip(), next(
            item["sha"] for item in manifest["refs"] if item["name"] == "refs/tags/v1"
        ))

    def test_existing_snapshot_is_not_replaced(self):
        when = datetime(2026, 12, 10, 2, 44, tzinfo=timezone.utc)
        first = create_backup(self.repo, self.destination, now=when)
        bundle = (self.destination / first["snapshot"] / "repository.bundle").read_bytes()
        with self.assertRaises(BackupError):
            create_backup(self.repo, self.destination, now=when)
        self.assertEqual((self.destination / first["snapshot"] / "repository.bundle").read_bytes(), bundle)
        self.assertEqual(list(self.destination.iterdir()), [self.destination / first["snapshot"]])

    def test_destination_inside_repository_writes_nothing(self):
        inside = self.repo / "backups"
        with self.assertRaises(BackupError):
            create_backup(self.repo, inside)
        self.assertFalse(inside.exists())

    def test_untracked_work_is_not_copied(self):
        (self.repo / "secret.txt").write_text("do-not-copy\n", encoding="utf-8")
        manifest = create_backup(self.repo, self.destination)
        self.assertTrue(manifest["worktree_dirty"])
        self.assertFalse(manifest["worktree_copied"])
        mirror = self.root / "clean.git"
        subprocess.check_call([
            "git", "clone", "--mirror", "--quiet",
            str(self.destination / manifest["snapshot"] / "repository.bundle"),
            str(mirror),
        ])
        with self.assertRaises(subprocess.CalledProcessError):
            subprocess.check_output(
                ["git", "-C", str(mirror), "grep", "-n", "do-not-copy", manifest["head"]],
                stderr=subprocess.DEVNULL,
            )

    def test_shallow_source_is_refused(self):
        shallow = self.root / "shallow"
        subprocess.check_call([
            "git", "clone", "--depth", "1", "--quiet", f"file://{self.repo}", str(shallow),
        ])
        with self.assertRaises(BackupError) as caught:
            create_backup(shallow, self.destination)
        self.assertIn("shallow", str(caught.exception))
        self.assertFalse(self.destination.exists())

    def test_repository_without_commits_is_rejected(self):
        empty = self.root / "empty"
        empty.mkdir()
        subprocess.check_call(["git", "-C", str(empty), "init", "-q", "-b", "main"])
        with self.assertRaises(BackupError):
            create_backup(empty, self.destination)
        self.assertFalse(self.destination.exists())

    def test_truncated_bundle_fails_verification_without_publishing(self):
        manifest = create_backup(self.repo, self.destination)
        slot = self.destination / manifest["snapshot"]
        damaged = self.root / "damaged.bundle"
        data = (slot / "repository.bundle").read_bytes()
        damaged.write_bytes(data[: max(1, len(data) // 2)])
        broken = dict(manifest)
        broken["bundle_sha256"] = hashlib.sha256(damaged.read_bytes()).hexdigest()
        with self.assertRaises(BackupError):
            verify_bundle(damaged, broken)
        stored = json.loads((slot / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(stored["bundle_sha256"], manifest["bundle_sha256"])

    def test_cli_prints_verified_summary(self):
        completed = subprocess.run(
            [
                "python3",
                str(Path(__file__).with_name("observatory_repository_backup.py")),
                "--source", str(self.repo),
                "--destination", str(self.destination),
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        summary = json.loads(completed.stdout)
        self.assertTrue(summary["verified"])
        self.assertEqual(summary["commit_count"], 3)
        self.assertEqual(summary["ref_count"], 3)


if __name__ == "__main__":
    unittest.main()
