# Related tests

The tests from [tests.md](tests.md) that cover **the change being worked on now**. Run every one of them before each push.

## How to maintain

**Every fix you make becomes a test in this file.** When you fix a bug, add a test case for it here under **Current change**, and add the same case to [tests.md](tests.md) so it stays in the full suite.

1. When you start a change, replace the **Current change** section below: say what changed, then list the tests from `tests.md` that cover it (section numbers and case IDs, e.g. §2 S3–S5, §3 E1–E2).
2. Pick them with the "When you changed…" table at the top of `tests.md`. Add any case that touches the code you edited, even if the table doesn't list it.
3. Before pushing, run them all and tick the boxes. Don't push with an unticked box; if a test can't be run, write why next to it.
4. If the change needs a check that `tests.md` doesn't have, add it to `tests.md` first, then list it here.

---

## Current change

**2026-12-24 · Logo with the database in the middle (D-046):** new icons and version 1.3; `assets/` media replaced. No code changed.

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; `manifest.json` changed |
| §2 S10 | New icon |
| [§4 Docs check](tests.md#4-docs-check) | Logs changed |

Runs:
- `npm test`: on this repo and on the contents of the 1.3 store ZIP. Delete `__pycache__/` first, or run Python with `-B`: Chrome reserves names that start with `_` in an extension's folder, and S18 then times out.
- Intermittent: while testing 1.2 in this folder, 2 of 7 `npm test` runs timed out waiting for the extension after a Chromium restart (S18); the other 5 passed, as did the ZIP and 6 of 6 runs on a clean copy of the previous commit. Cause not found; run it again if it happens.
- S10: checked in rendered images at every size, not by hand in Chrome's toolbar.

- [x] §1 Static checks
- [x] §2 S10 (rendered images)
- [x] §4 Docs check
