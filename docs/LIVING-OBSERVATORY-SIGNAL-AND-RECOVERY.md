# Local signal experiment and recovery

The optional `/living-observatory/signal/index.html` page uses the browser's
microphone only after an explicit user action and permission. It displays the
strongest Web Audio frequency bin above a local threshold. The bin width and
limitations are displayed alongside each reading; this is not calibrated,
medical, predictive or spiritual evidence. Audio is neither recorded nor sent
by this feature. A user can download one reading and optional outcome feedback;
there is no server-side collection, aggregate learning or autonomous evolution.

The evidence workflow's reports are GitHub artifacts, not independent backups.
For independent recovery, an owner must configure a separately controlled,
encrypted backup destination and keep recovery keys separately. Back up the
full repository and any separate databases, object storage, configuration and
deployment secrets using their respective platform backup procedures. Regularly
restore a copy in an isolated environment, verify integrity and record the
result. Git history, CI artifacts and this document do not guarantee recovery.
No independent backup destination or restore test is configured by this change.

A later addition, `scripts/observatory_repository_backup.py`, can write an
append-only verified Git bundle of local refs to a destination the owner
chooses. See `docs/OBSERVATORY-REPOSITORY-BACKUP.md`. That tool still does not
configure an encrypted or offsite destination, and it does not back up
databases, object storage, or secrets that were never committed.

The local outcome review accepts up to 50 user-selected reading reports and
counts their feedback without uploading or retaining the files. Missing and
invalid reports are identified. The summary is a biased sample, not proof of
benefit; it neither changes system configuration nor measures missed outcomes.
