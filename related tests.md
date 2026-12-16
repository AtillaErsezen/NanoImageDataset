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

**2026-12-16 · Added:** **Include improvement suggestions** checkbox for the training prompt. `train_prompt.js`, `test_train_prompt.js`, `analyze.html`, `analyze.js` (D-041).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; `test_train_prompt` covers the new section |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S29 | The new checkbox |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S28 | The other options and Copy prompt still work |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs:
- `node --test test_train_prompt.js`: **11 / 11 pass** (2,400 option combinations).
- Chromium 1248, extension loaded unpacked, real downloads in two classes: S29 **pass** (off by default, section at the end when ticked, follows the task, removed when unticked, kept after reload, no console errors).

- [x] §1 Static checks
- [x] S29 (automated)
- [ ] S28 Copy prompt in your Chrome (clipboard)
- [x] §4 Docs check
