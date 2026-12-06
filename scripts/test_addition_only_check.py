import os
from pathlib import Path
import subprocess
import tempfile
import unittest

from addition_only_check import check_history


class AdditionOnlyTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.previous = os.getcwd()
        os.chdir(self.temp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.invalid")
        Path("existing").write_text("first\n", encoding="utf-8")
        Path("empty").touch()
        Path("binary").write_bytes(b"\0original")
        self.commit("base")
        self.base = self.git("rev-parse", "HEAD").strip()

    def tearDown(self):
        os.chdir(self.previous)
        self.temp.cleanup()

    def git(self, *args):
        return subprocess.check_output(["git", *args], text=True)

    def commit(self, message):
        self.git("add", "-A")
        self.git("commit", "-qm", message)

    def errors(self):
        return check_history(self.base, self.git("rev-parse", "HEAD").strip())

    def test_new_and_appended_files_are_allowed(self):
        Path("existing").write_text("first\nsecond\n", encoding="utf-8")
        Path("new-binary").write_bytes(b"\0new")
        self.commit("add")
        self.assertEqual(self.errors(), [])

    def test_removal_even_if_later_restored_is_rejected(self):
        Path("existing").write_text("replacement\n", encoding="utf-8")
        self.commit("replace")
        Path("existing").write_text("first\n", encoding="utf-8")
        self.commit("restore")
        self.assertTrue(any("removes 1 line" in item for item in self.errors()))

    def test_empty_file_deletion_is_rejected(self):
        Path("empty").unlink()
        self.commit("delete")
        self.assertTrue(any("not an addition" in item for item in self.errors()))

    def test_binary_replacement_is_rejected(self):
        Path("binary").write_bytes(b"\0replacement")
        self.commit("replace binary")
        self.assertTrue(any("existing binary" in item for item in self.errors()))

    def test_mode_change_is_rejected(self):
        Path("existing").chmod(0o755)
        self.commit("change mode")
        self.assertTrue(any("mode" in item for item in self.errors()))


if __name__ == "__main__":
    unittest.main()
