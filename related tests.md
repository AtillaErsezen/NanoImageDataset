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

**2026-12-15 · Added:** **Train a YOLO model** section on the analysis page: options and **Copy prompt** for a coding agent. `train_prompt.js`, `test_train_prompt.js`, `analyze.html`, `analyze.js`, README (D-039).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; new `node --test test_train_prompt.js` |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S28 | The new section: options, prompt, copy, kept options |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S18 | `render()` and `refresh()` in `analyze.js` changed |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated run (Chrome for Testing 158, extension loaded unpacked, real download folder):
- 7 right-click downloads into `cat/`, `dog/`, `red_apple/`; the page counts 3 classes, 7 images.
- S28: section shown with the defaults; changing all five options updates the prompt; **Copy prompt** copies the box's text; options kept after a reload; Refresh keeps the section; no console errors. Screenshots at 1100 px and 480 px reviewed.

- [x] §1 Static checks
- [x] S18 (counts, folder line), S28 (automated)
- [ ] S28 in your Chrome: paste the copied prompt into a coding agent
- [x] §4 Docs check
