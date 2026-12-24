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

**2026-12-24 · White and orange theme (D-044):** new colours in the popup, analysis page, duplicate notice and badge; lightning bolt icon; version 1.1. No behaviour changed.

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; `npm test` covers the popup, saving and the analysis page |
| §2 S10, S25 | Icon and duplicate notice look |
| [§4 Docs check](tests.md#4-docs-check) | Logs changed |

Runs:
- `npm test`: on this repo and on the contents of the 1.1 store ZIP. Delete `__pycache__/` first, or run Python with `-B`: Chrome reserves names that start with `_` in an extension's folder, and S18 then times out.
- S10, S25: checked in Chromium screenshots of the popup, report, notice and icons, not by hand in Chrome's toolbar.

- [x] §1 Static checks
- [x] §2 S10, S25 (screenshots)
- [x] §4 Docs check
