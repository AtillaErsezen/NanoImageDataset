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

**2026-12-11 · Added / Changed / Removed:** duplicate warning with **Save anyway**; the browser names files (no counters, no Reset button); new icon and restyled popup, notice and report page. `background.js`, `content.js`, `popup.html`, `popup.js`, `analyze.html`, `manifest.json`, `icons/` (D-036 to D-038).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S25, S26, S27 | The new duplicate warning |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S3–S8, S16, S22 | Naming moved to the browser; cancelled and error-page downloads |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S1, S2, S9–S14, S24 | Popup rebuilt (switch, fields, preview, icon) |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S18 | Report page restyled |
| [§3](tests.md#3-naming-and-download-edge-cases) E1, E3–E10 | Folder names, file types, fast clicks, deleted-file known issue |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs (Chromium 1248, extension loaded unpacked, real download folder, files checked on disk):
- Browser suite: **28 / 28 pass** (S1–S8, S11–S14, S16, S17, S19–S23, S25–S27, E1, E2, E4–E8, E10).
- End-to-end download and analysis test, with **Save anyway** for repeats and the deleted-file case (E9): **pass**. Page and script lines match.
- First-install test: **pass**.
- Screenshots of the popup, the notice and the report reviewed.

- [x] §1 Static checks
- [x] S1–S8, S11–S14, S16, S17, S19–S27, E1, E2, E4–E10 (automated)
- [ ] S9, S10 in your Chrome: "Saves to" preview, icon in the toolbar and `chrome://extensions`
- [ ] S25 on real Google Images, E3
- [x] §4 Docs check
