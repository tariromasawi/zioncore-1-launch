# Observatory evidence report

The Observatory evidence workflow samples up to 30 recent GitHub Actions runs
on its branch. It reports completed conclusions and identifies recent failures.
It runs weekly, on manual dispatch, and for pull requests changing the workflow
or report generator. Reports appear in the run summary and as artifacts retained
for 90 days. An API error fails the job rather than presenting an empty report
as success.

The report is read-only: it does not change repository content, deploy code,
connect to application engines, or automatically generate improvements.
It cannot establish application health, security, irreversible protection, or
truth of spiritual claims. Scheduled runs depend on GitHub Actions being enabled
and may be delayed or disabled by GitHub.
