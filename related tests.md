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

**2026-12-24 · Google search pages only (D-047):** the content script no longer runs on all sites; `file:///*` host permission for Analyze Dataset; version 1.4.

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; `npm test` covers S2, S3, S4, S18, S28, S29 and the new S30 |
| §2 S30 | Saving on the real Google Images, normal right-click elsewhere |
| [§4 Docs check](tests.md#4-docs-check) | README, `PRIVACY.md` and logs changed |

Runs:
- `npm test`: `10 passed` on this repo and on the contents of the 1.4 store ZIP. Delete `__pycache__/` first, or run Python with `-B`: Chrome reserves names that start with `_` in an extension's folder, and S18 then times out.
- S30 by hand: passed on the real Google Images, other sites and Analyze Dataset (checked by the user).

- [x] §1 Static checks
- [x] §2 S30 by hand on the real Google Images
- [x] §4 Docs check
