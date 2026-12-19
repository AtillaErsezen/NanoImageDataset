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

**2026-12-19 · Added:** Automated end-to-end test, `npm test` (Playwright's Chromium with the extension loaded). No extension code changed. `package.json`, `package-lock.json`, `playwright.config.mjs`, `tests/e2e/`, `.gitignore` (D-042).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push; now includes `npm test` |
| `npm test` | The new test itself: must pass repeatedly, not just once |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions, tests.md and logs changed |

Automated runs:
- `npm test`: **8 / 8 pass** on three runs in a row (≈4 s each): S2, S3, S4, S18, S28 (Copy prompt with a stand-in clipboard), S29.
- `python3 -m unittest test_analyze_dataset`: **OK**. `node --test test_train_prompt.js`: **11 / 11 pass**.
- JS syntax and `manifest.json`: OK.

- [x] §1 Static checks
- [x] `npm test` (3 runs)
- [x] §4 Docs check
