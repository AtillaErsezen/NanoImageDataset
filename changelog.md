# Changelog

The **last 30 changes**, newest first. For the full history, see [archive.md](archive.md). For the reasons behind changes, see [Decisions.md](Decisions.md).

## How to maintain

1. For every change you push, add one entry at the **top** of the list below.
2. Add the same entry, with more detail if useful, to the top of [archive.md](archive.md).
3. If this file now has more than 30 entries, delete the oldest one at the bottom. It stays in `archive.md`.
4. Fill in the commit hash after committing. Use `—` until then.

Entry format:

```
### YYYY-MM-DD · `hash` · Type
Short summary. Files touched. Related decision (D-xxx), if any.
```

Types: **Added** · **Changed** · **Fixed** · **Removed** · **Docs** · **Chore**

Entries: 30 / 30

---

### 2026-12-24 · `378c5e9` · Changed / Added
New logo: an image database in front of the lightning bolt. Five Chrome Web Store screenshots, and the demo video remade in white and orange. Version 1.2. `assets/`, `icons/`, `manifest.json`, `tests.md` (D-045).

### 2026-12-24 · `c85cdde` · Changed
White and orange theme, a white lightning bolt on orange as the icon, and version 1.1. `popup.html`, `popup.js`, `analyze.html`, `content.js`, `background.js`, `manifest.json`, `icons/`, `assets/store-icon128.png`, `tests.md` (D-044).

### 2026-12-24 · `4f93c87` · Changed
Chrome Web Store prep: the extension is now named NanoImageDataset, with a new description; the analysis page and README say that **Allow access to file URLs** is off for store installs. Added the privacy policy, `PRIVACY.md`. `manifest.json`, `popup.html`, `package.json`, `analyze.js`, README, `tests/e2e/analyze.spec.mjs`, `tests.md` (D-043).

### 2026-12-19 · `031b9a6` · Docs
`tests.md` §1 adds a `node_modules/` check: `npm ls` shows the test dependencies installed and matching the lock file, nothing under `node_modules/` is tracked by git, and `.gitignore` covers it. `tests.md`, `related tests.md`.

### 2026-12-19 · `132cd7c` · Chore
`.gitignore` now ignores `.claude/`, local Claude Code settings. `.gitignore`.

### 2026-12-19 · `30026f1` · Chore
`.gitignore` now ignores `brag-output/`, the demo video's local source and renders (frames, photos, plan). `.gitignore`.

### 2026-12-19 · `d6a16da` · Docs
New 20 s demo video and poster, made with the brag skill. It shows the current product: the popup switch, right-click saves of real (CC0 / public-domain) golden retriever photos into `golden_retriever/` with the browser's own file names, and **Analyze Dataset** with counts and imbalance. Same file names and links; the README label now says 20s. `assets/demo.mp4`, `assets/demo.jpg`, README (D-016).

### 2026-12-19 · `34d6df5` · Added
Automated end-to-end test, `npm test`: Playwright's Chromium with the extension loaded, real right-click downloads from a local test page, and **Analyze Dataset** checked against the files on disk (with and without file access, after disk changes and a new download), plus the training prompt. Covers S2, S3, S4, S18, S28, S29. `package.json`, `playwright.config.mjs`, `tests/e2e/`, `.gitignore`, `tests.md`, `related tests.md`, README (D-042).

### 2026-12-16 · `8a1cfb1` · Added
**Include improvement suggestions** checkbox under the training options: adds a last prompt section with augmentation, padding, noise copies and class balance for the chosen task, naming the small and imbalanced classes; train split only. `train_prompt.js`, `test_train_prompt.js`, `analyze.html`, `analyze.js`, README; tests S29 and §1 (D-041).

### 2026-12-15 · `b271b75` · Docs
README rewritten in plainer language (humanizer pass): no bold labels or dashes in lists, shorter instruction steps. "How it works" now gives the right order for the search (URL `q` first, then the search box, D-028). Content otherwise unchanged. `README.md`.

### 2026-12-15 · `e206274` · Docs
Project renamed to **NanoImageDataset**: GitHub repository (was `FastImgDataset`), README title and links, project name in `Decisions.md` and `archive.md`. The extension name is unchanged (D-040).

### 2026-12-15 · `cfde7cc` · Added
**Train a YOLO model** on the analysis page: options for model (latest by default), size, task, split and platform, and **Copy prompt** for a coding agent that writes the training script. `train_prompt.js`, `test_train_prompt.js`, `analyze.html`, `analyze.js`, README; tests S28 and §1 (D-039).

### 2026-12-11 · `00e6258` · Added / Changed / Removed
Duplicate warning: right-clicking an image already saved shows a notice with **Save anyway** instead of downloading it again. Files keep the browser's name (` (1)` added for taken names); counters and **Reset All Counters** removed. New icon and restyled popup (switch, "Saves to" preview), notice and report page. `background.js`, `content.js`, `popup.html`, `popup.js`, `analyze.html`, `manifest.json`, `icons/`, README; tests S3–S10, S14, S16, S22, S24–S27, E1, E3–E7, E9 (D-036 to D-038).

### 2026-12-11 · `c1f3cd2` · Changed
The downloader stores "off" on first install (a stored choice is never overwritten), and the popup reminds you to refresh the page if right-click doesn't download. `background.js`, `popup.html`, README; tests S23, S24 (D-034, D-035).

### 2026-12-11 · `382d1e1` · Changed / Fixed
Analysis page needs no folder picker: it finds the download folder from the extension's downloads and reads the class folders from disk. Popup has no Save button; each change shows it saved (and `·` displays correctly). Error-page downloads are deleted and their number reused. `analyze.html`, `analyze.js`, `popup.html`, `popup.js`, `background.js`, README; tests S2, S14, S18, S22 (D-031 to D-033).

### 2026-12-10 · `358e66b` · Fixed / Changed
Accuracy pass for the product goal: safe class names (no nested folders or failed downloads), extensions from the URL path or data type, class from the URL before the search box, unloaded placeholders skipped. Analysis counts only real, distinct images and lists duplicates, broken files and images in several classes. `background.js`, `content.js`, `analyze_dataset.py`, `analyze.js`, `analyze.html`; tests S19–S21, E4, E6, E7, E10 (D-026 to D-030).

### 2026-12-10 · `83a79b1` · Added
**Analyze Dataset** button in the popup: opens a page that counts the images per class in a folder you pick, with shares, bars, min/max/mean, imbalance and duplicates. `analyze.html`, `analyze.js`, `popup.html`, `popup.js`, README; `tests.md` S18 (D-025).

### 2026-12-10 · `83a79b1` · Fixed
Fast right-clicks no longer share a number (all were `_001`), and right-clicking text near images no longer downloads one. Found by running tests.md S1–S16 and E1–E9 in Chromium with Playwright. `background.js`, `content.js`; `tests.md` S12, S17, E5 (D-023, D-024).

### 2026-12-10 · `8355710` · Fixed
Cancelling or failing a download no longer skips a number: download 2, cancel it, and the next image is 2 again, not 3. `background.js`; `tests.md` S16, E9 (D-022).

### 2026-12-10 · `fcd4843` · Added
`analyze_dataset.py`: per-class image counts and distribution (share, bars, imbalance, Chrome duplicates) from the dataset folder. Tests in `test_analyze_dataset.py`; README section; `.gitignore` (D-021).

### 2026-12-10 · `5c9b304` · Fixed
**Enable Downloader** toggle: clicking its text now ticks the box, and all popup settings save as they change, so closing the popup keeps them. The badge is restored on install and browser start. Tabs open before a reload keep the normal right-click instead of swallowing it. `popup.html`, `popup.js`, `background.js`, `content.js`, README, `tests.md` (D-018, D-019, D-020). Added the rule "every fix you make becomes a test" to `tests.md` and `related tests.md`.

### 2026-12-10 · `6fd3c98` · Docs
Renamed `related-tests.md` → `related tests.md`; links in `tests.md` and `Decisions.md` updated (D-017).

### 2026-12-10 · `ed18212` · Docs
Added `related-tests.md`: the tests from `tests.md` that cover the current change, run before each push. Linked from `tests.md` (D-017).

### 2026-12-08 · `730b8d0` · Docs
Added `Decisions.md`, `changelog.md`, `archive.md` and `tests.md` (D-017).

### 2026-10-27 · `8120918` · Docs
Added the demo video (`assets/demo.mp4`) and poster image (`assets/demo.jpg`), linked from the top of the README (D-016).

### 2026-09-20 · `db11e3b` · Docs
README: downloads are saved relative to Chrome's download folder; turn off "Ask where to save each file" (D-003).

### 2026-09-20 · `6fe6fe2` · Docs
Added the MIT `LICENSE` and the `README.md` (features, install, usage, how it works, permissions) (D-016).

### 2026-03-24 · `38eb0f6` · Added / Changed
Files are now named with a zero-padded per-class counter (`name_001.jpg`) instead of a timestamp. Added the **Reset All Counters** button with a confirm prompt. Fallback folder renamed `Unsorted` → `unsorted`. `background.js`, `popup.html`, `popup.js` (D-012, D-013, D-011 superseded).

### 2026-03-24 · `c57d2fe` · Added
**Custom Filename** setting. Files named `<base>_<unix timestamp><ext>`; the extension is detected from the URL, defaulting to `.jpg`. `background.js`, `popup.html`, `popup.js` (D-010, D-011, D-014).

### 2026-03-24 · `03cc821` · Added / Removed
Auto subfolder from the Google search query, lowercased with spaces → `_`. Removed the `QuickSaves` default folder, the install-time defaults/badge, and CSS `background-image` detection. `background.js`, `content.js`, `popup.html` (D-006, D-007, D-008, D-009).
