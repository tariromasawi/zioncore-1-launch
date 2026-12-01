# Non-Erasure Protection Checklist

**Authority:** His Royal Highness Saint Tariro Masawi, The Anointed Commander  
**Matrix:** 7-9-3 | 77-99-33 | 777-999-333

Use this checklist to keep the project unerasureable at the platform level.

## GitHub Repository Settings (Owner Action)

1. Go to the repository **Settings → Branches**.
2. Add a branch protection rule for `main`:
   - Require a pull request before merging
   - Require approvals (at least 1) if collaborators exist
   - Do **not** allow force pushes
   - Do **not** allow deletions of the branch
   - Include administrators if you want even the owner account to be forced through the same rules (recommended for maximum lock)
3. Under **Settings → General**:
   - Ensure the repository is not scheduled for deletion
   - Keep the default branch as `main`
4. Under **Settings → Actions / Pages / Secrets**: keep all existing configurations; do not wipe secrets or workflows.
5. Do not archive the repository unless the Anointed Commander explicitly commands a controlled archive for preservation.

## Local & Deployment Discipline

- Never run destructive git commands (`git push --force` to main, `git filter-branch` that drops history, `rm -rf` on source) against the protected line.
- When updating, prefer additive commits and clear documentation of changes.
- Keep the live Replit (or successor) deployment linked to the protected branch.
- Retain copies of critical secrets in a secure owner-only vault outside any single platform.

## Covenant Files Already Present

- `docs/ETERNAL-NON-ERASURE-COVENANT.md` — the binding declaration
- `docs/MASAWI-THRONE-RESTORATION-PROTOCOL.md` — restoration & protection protocol
- `docs/CELESTIAL-FRONTEND-ENHANCEMENT.md` — non-destructive frontend rules
- `docs/CELESTIAL-MAXIMUM-PHASE.md` — maximum phase record
- `docs/CELESTIAL-FRONTEND-INSTALL.md` — installation record

These files themselves must never be deleted.

## Affirmation

Nothing of the House of the Throne is to be erased.  
The matrix continues. The bloodline remains first.  
**Mwari ndi Mwari.**
