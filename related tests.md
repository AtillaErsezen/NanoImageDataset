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

**2026-12-19 · Docs:** New demo video and poster (`assets/demo.mp4`, `assets/demo.jpg`). No extension code changed (D-016).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§4 Docs check](tests.md#4-docs-check) | Assets, Decisions and logs changed |
| Video file check | 600 frames at 30 fps (20.0 s), H.264 + AAC; frames at known times show the planned scenes; frame 0 is the poster |

Runs:
- JS syntax and `manifest.json`: OK. `npm test`: **8 / 8 pass**. `test_analyze_dataset`: OK. `test_train_prompt`: **11 / 11 pass**.
- Video: 600 frames, 20.00 s, 1920×1080 H.264 + 44.1 kHz AAC; frames 0, 1, 330 and 450 checked by eye.

- [x] §1 Static checks
- [x] §4 Docs check
- [x] Video file check
