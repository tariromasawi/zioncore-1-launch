# Addition-only pull request guard

This guard checks each commit in a linear pull request for removed lines,
deleted files (including empty files), existing binary changes and file-mode
changes. New files and textual insertions are allowed. The base must be an
ancestor of the head; merge commits are rejected. The workflow runs trusted
code from the base branch, not code from the proposed changes.

The workflow alone does not block a merge or direct push. To enforce it on a
branch, a repository administrator must require its `addition-only` check in a
branch rule, require pull requests and up-to-date branches, restrict direct
pushes and configure bypass permissions appropriately. The workflow must exist
on each target branch before the pull request starts.
Administrators may still alter rules or delete the repository. This does not
protect other systems, guarantee recovery, or make history irreversible.
