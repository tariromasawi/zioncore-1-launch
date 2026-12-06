import unittest

from observatory_report import report


class ObservatoryReportTests(unittest.TestCase):
    def test_counts_completed_results_and_reports_failure(self):
        runs = [
            {"status": "completed", "conclusion": "success", "name": "CI", "id": 1},
            {"status": "completed", "conclusion": "failure", "name": "Smoke", "id": 2},
            {"status": "in_progress", "conclusion": None, "name": "CI", "id": 3},
        ]
        result = report("owner/repo", "main", runs, "2026-01-01T00:00:00Z")
        self.assertIn("Sample: 3", result)
        self.assertIn("Completed runs: 2", result)
        self.assertIn("- success: 1", result)
        self.assertIn("- failure: 1", result)
        self.assertIn("Smoke: failure (run ID: 2)", result)

    def test_empty_sample_is_unknown(self):
        result = report("owner/repo", "main", [], "2026-01-01T00:00:00Z")
        self.assertIn("health is unknown", result)
        self.assertIn("does not establish that the system is healthy", result)

    def test_workflow_names_are_escaped(self):
        runs = [{"status": "completed", "conclusion": "failure", "name": "<script>", "id": 4}]
        result = report("owner/repo", "main", runs, "2026-01-01T00:00:00Z")
        self.assertIn("&lt;script&gt;", result)


if __name__ == "__main__":
    unittest.main()
