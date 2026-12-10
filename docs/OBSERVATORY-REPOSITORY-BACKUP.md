# Observatory repository backup

`scripts/observatory_repository_backup.py` reads a local Git repository and
writes one new snapshot directory under a destination the owner chooses.
The snapshot is a `git bundle --all` plus `manifest.json`. It records every
local ref, HEAD, whether the source is bare, the commit count, the bundle
size, and the bundle SHA-256. `source_shallow` is false on every published
snapshot because a shallow source is refused.

Before the snapshot is published, the tool mirror-clones the bundle in a
temporary directory and checks that every recorded ref, the HEAD commit, the
checksum, and the commit count match. A failed check deletes only its own
partial directory. An existing snapshot name is never replaced, and older
snapshots are not deleted.

What this does not do:

- It does not copy uncommitted or ignored files. A dirty worktree is flagged
  and left out.
- It does not deepen a shallow clone. Shallow sources are refused, because
  a bundle of missing parent commits cannot be restored. Fetch the full
  history first.
- It does not encrypt the snapshot or send it anywhere.
- It does not back up databases, object storage, deployment configuration, or
  secrets that are not already committed.
- It does not change the source repository.
- A verified snapshot is not proof of offsite recovery. Keep the destination
  outside the repository, on storage you control, and restore it again on a
  separate machine.

Example, from a full clone:

```sh
python3 scripts/observatory_repository_backup.py \
  --source . \
  --destination /path/outside/this/repository/observatory-backups
```

The Observatory guardian workflow runs the unit tests for this tool. It does
not upload a bundle. A GitHub Actions checkout is often shallow, and an
artifact stored by GitHub is not an independent backup.
