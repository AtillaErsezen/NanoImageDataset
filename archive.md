# Archive

The **complete history** of NanoImageDataset (formerly FastImgDataset; the extension was One-Click Image Downloader until #30). This file is never trimmed: [changelog.md](changelog.md) keeps only the last 30 changes, and everything stays here. For the reasons behind changes, see [Decisions.md](Decisions.md).

## How to maintain

- Add every change at the **top** of the History section, in the same push as the code.
- Never delete or rewrite old entries. If one was wrong, add a correction entry.
- Add a row to the Releases table when `manifest.json`'s `version` changes.

---

## Project summary

| | |
|---|---|
| Name | NanoImageDataset (repo `NanoImageDataset`, `FastImgDataset` until #22); extension name One-Click Image Downloader until #30 |
| What | Chrome extension (Manifest V3) that downloads an image on right-click, sorted into a per-class folder named after the Google search query |
| Stack | Vanilla JavaScript, no build step, no runtime dependencies; Python 3 standard library for the analysis script; dev only: Playwright end-to-end tests (`npm test`, from #25) |
| Files | `manifest.json`, `background.js` (service worker), `content.js` (content script), `popup.html` / `popup.js` (settings), `analyze.html` / `analyze.js` (analysis page), `train_prompt.js` + `test_train_prompt.js` (training prompt), `analyze_dataset.py` + `test_analyze_dataset.py` (analysis script), `icons/` (extension icon), `assets/` (demo media) |
| Permissions | `downloads`, `storage`; host access to Google search pages and `file:///*` (all sites until #36) |
| Storage keys (`chrome.storage.local`) | `isActive`, `folderName`, `fileName`, `trainOptions` (`counters` until #20) |
| Output | `<Chrome downloads>/<folder>/<browser's name or custom name>`, ` (1)`… added by the browser for taken names (`<base>_<NNN>.<ext>` until #20) |
| License | MIT |
| Started | 2026-03-21 |

## Releases

| Version | Date | Notes |
|---|---|---|
| 1.4 | 2026-12-24 | Runs only on Google search pages (#36). |
| 1.3 | 2026-12-24 | Logo: database in the middle, bolt at its corner (#33). |
| 1.2 | 2026-12-24 | Logo with an image database (#32). |
| 1.1 | 2026-12-24 | White and orange theme, lightning bolt icon (#31). |
| 1.0 | 2026-03-21 | Set in the first commit; not bumped until 1.1 (see Decisions Q-007). |

## Timeline

| Phase | Dates | Commits |
|---|---|---|
| Prototype | 2026-03-21 | 1 |
| Dataset features | 2026-03-24 | 4 |
| Docs & release prep | 2026-09-20 → 2026-10-27 | 3 |
| Project docs | 2026-12-08 → 2026-12-10 | 3 |
| Toggle fixes | 2026-12-10 | 1 |
| Dataset analysis | 2026-12-10 → 2026-12-11 | 3 |
| Counter fixes | 2026-12-10 | 2 |
| Duplicates, browser naming, new look | 2026-12-11 | 1 |
| Training prompt | 2026-12-15 | 1 |
| Rename to NanoImageDataset | 2026-12-15 | 1 |
| Improvement suggestions | 2026-12-16 | 1 |
| End-to-end tests | 2026-12-19 | 1 |
| New demo video | 2026-12-19 | 1 |
| Chrome Web Store prep | 2026-12-24 | 1 |
| White and orange theme | 2026-12-24 | 1 |
| New logo, store screenshots, video | 2026-12-24 | 2 |

---

## History

### #38 · 2026-12-27 · `44b5940` · Docs
**README logo.** The 128×128 Web Store logo (`assets/store-icon128.png`) is shown above the title, and the logo, title and badges are centered. The MIT license badge was already there.

### #37 · 2026-12-27 · `aa2bfe1` · Docs
**README screenshots.** Real screenshots of the popup (`assets/main-page.png`, under Usage) and of the analysis page with the training prompt (`assets/analyze-and-prompt.png`, under Analyze your dataset). An earlier version with the Web Store images (`ef0bff0`, 2026-12-26) had been reverted (`3fdcc05`).

### #36 · 2026-12-24 · `4ffc670` · Changed
**Runs only on Google search pages, version 1.4 (D-047).**
- `manifest.json`: content script matches `https://www.google.<tld>/search*` for Google's 187 domains instead of `<all_urls>`; `file:///*` added to `host_permissions` so Analyze Dataset can still read the class folders.
- `tests/e2e/`: the fake search page is served over HTTPS as `www.google.com`; two new S30 tests (a country domain works, other sites are left alone). The second fails with the old `<all_urls>`.
- README, `PRIVACY.md`, `tests.md`: describe the narrower access.

### #35 · 2026-12-24 · `13f9c2b` · Removed
**Duplicate-notice store screenshot removed.** `assets/store/3-duplicate.png` deleted; the report and training prompt screenshots are now `3-analyze.png` and `4-training-prompt.png`. The extension's duplicate notice is unchanged.

### #34 · 2026-12-24 · `a114a93` · Chore
**Ignore store ZIPs.** `.gitignore` covers `*.zip`, the builds uploaded to the Chrome Web Store.

### #33 · 2026-12-24 · `8e60993` · Changed
**Logo: image database in the middle, bolt at its corner, version 1.3 (D-046).**
- `assets/logo.svg`, `assets/logo-small.svg`, new `assets/logo-16.svg`; `icons/` and `assets/store-icon128.png` rendered from them.
- `assets/store/`, `assets/demo.mp4`, `assets/demo.jpg`: rendered again with the new logo; otherwise unchanged.
- `manifest.json`: version 1.2 → 1.3. `tests.md`: S10 describes the new icon.

### #32 · 2026-12-24 · `378c5e9` · Changed / Added
**Logo with an image database, store screenshots, video remade, version 1.2 (D-045).**
- `assets/logo.svg`, `assets/logo-small.svg`: new logo sources. `icons/` and `assets/store-icon128.png` are rendered from them.
- `assets/store/`: five 1280×800 Chrome Web Store screenshots.
- `assets/demo.mp4` (20.0 s, 1920×1080, 30 fps, H.264 + AAC, ≈5.4 MB) and `assets/demo.jpg`: white and orange, current UI, new logo. Same scenes, timing and music.
- `manifest.json`: version 1.1 → 1.2. `tests.md`: S10 describes the new icon.

### #31 · 2026-12-24 · `c85cdde` · Changed
**White and orange theme, lightning bolt icon, version 1.1 (D-044).**
- `popup.html`, `popup.js`, `analyze.html`, `content.js` (duplicate notice), `background.js` (badge, now with its own text colour): green, amber and slate replaced by orange, white and warm neutrals.
- `icons/`: white lightning bolt on orange. New `assets/store-icon128.png`, the same icon with a 16 px margin for the store listing.
- `manifest.json`: version 1.0 → 1.1.
- `tests.md`: S10 and S25 describe the new look.
- Not changed: layout, wording and behaviour; the demo video still shows the old look.

### #30 · 2026-12-24 · `4f93c87` · Changed
**Name, description and file-access help for the Chrome Web Store (D-043).**
- `manifest.json`: name One-Click Image Downloader → NanoImageDataset; new description that mentions Google Images and class folders. Popup header and `package.json` description use the new name.
- `analyze.js`, README: say that **Allow access to file URLs** is off for Chrome Web Store installs, and how to turn it on.
- `tests/e2e/analyze.spec.mjs`, `tests.md`: check the new message, the name and the description length.
- `PRIVACY.md`: privacy policy for the store listing, linked from the README.
- Not changed: the content script still runs on `<all_urls>`.

### #29 · 2026-12-19 · `031b9a6` · Docs
**`node_modules/` check before pushing.**
- `tests.md` §1: one command, `npm ls --depth=0`, then checks that `git ls-files node_modules` is empty and `git check-ignore node_modules` matches; prints `node_modules OK`. Plus a checkbox saying what to do if it fails (`npm ci`).
- Checked: passes on this repo; fails in a scratch repo with a file under `node_modules/` committed.

### #28 · 2026-12-19 · `132cd7c` · Chore
**Ignore local Claude Code settings.**
- `.gitignore` adds `.claude/` (local `settings.json`; never tracked).

### #27 · 2026-12-19 · `30026f1` · Chore
**Ignore the demo video's source folder.**
- `.gitignore` adds `brag-output/`: the composition, downloaded photos, plan, share copy and rendered frames from making the demo video (#26). They stay local only.

### #26 · 2026-12-19 · `d6a16da` · Docs
**New demo video and poster.**
- `assets/demo.mp4` (20.0 s, 1920×1080, 30 fps, H.264 + AAC, ≈2.5 MB) and `assets/demo.jpg` (poster, ≈390 KB) replaced. README links are unchanged; the label now says "20s demo" (was 22s).
- Made with the brag skill (its slim variant): an HTML page drawn frame by frame in Playwright's Chromium and encoded with ffmpeg, with music generated in numpy (C major, 120 BPM, cuts on the beat).
- Reuses the product's own UI: `popup.html` and `analyze.html` with their scripts removed.
- Scenes:
  - hook: four manual steps × 500 images;
  - the popup switch turning on;
  - four right-clicks saving into `golden_retriever/` as `images.jpeg` to `images (3).jpeg`;
  - **Analyze Dataset** with 3 classes, 245 images and the small `zebra` class highlighted;
  - name, tagline and repository.
- The search results are real golden retriever photos, all CC0 or public domain from Wikimedia Commons, so no credit is required:
  - [Golden-retriever-dog.jpg](https://commons.wikimedia.org/wiki/File:Golden-retriever-dog.jpg): CC0, Karen Arnold
  - [Golden-retriever-1827903 1920.jpg](https://commons.wikimedia.org/wiki/File:Golden-retriever-1827903_1920.jpg): CC0, RetyiRetyi
  - [Image of golden retriever.jpg](https://commons.wikimedia.org/wiki/File:Image_of_golden_retriever.jpg): CC0, A throne man
  - [Golden Retriever, Birmingham, United States (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Golden_Retriever,_Birmingham,_United_States_(Unsplash).jpg): CC0, Tanner Vines tannervee
  - [Retriever 04.JPG](https://commons.wikimedia.org/wiki/File:Retriever_04.JPG): CC0, HTO
  - [Galo.jpg](https://commons.wikimedia.org/wiki/File:Galo.jpg): Public domain, Alvaro
  - [Sitting golden retriever.jpg](https://commons.wikimedia.org/wiki/File:Sitting_golden_retriever.jpg): CC0, Jiyoon Leee
  - [Golden Retriever Swimming.jpg](https://commons.wikimedia.org/wiki/File:Golden_Retriever_Swimming.jpg): Public domain, AZOP
- Everything else is placeholder data: an `example.com` search page, `/Users/you/Downloads`, and illustrative counts computed with the page's own rules.
- The poster frame (11.8 s: the results and four saved files) is also frame 0 of the video. A first cut also showed the duplicate notice; that scene was dropped.
- The video's source files are not committed: they are in the untracked `brag-output/` folder.
- Decision D-016 (updated).

### #25 · 2026-12-19 · `34d6df5` · Added
**Automated end-to-end test (Playwright).**
- `package.json` (dev-only `@playwright/test` 1.65.2; scripts `test`, `test:headed`), `package-lock.json`, `playwright.config.mjs`; `.gitignore` adds `node_modules/`, `test-results/`, `playwright-report/`, `.DS_Store`.
- `tests/e2e/extension.mjs`:
  - Launches Playwright's Chromium with the unpacked extension and a fresh profile whose download folder is a temp directory.
  - Hands downloads back to Chrome over CDP so files keep their class folders.
  - Can restart Chromium on the same profile.
  - Switches **Allow access to file URLs** on `chrome://extensions`.
  - Serves a fake image-search page whose results are distinct 4×4 PNGs.
- `tests/e2e/analyze.spec.mjs`: 8 tests in order:
  - empty report;
  - popup switch label (S2);
  - right-click downloads into `golden_retriever/`, `cat/`, `zebra/` (S3, S4);
  - the file-access message when it is off (S18);
  - exact counts, shares and statistics when it is on (S18);
  - prompt content, **Copy prompt** and the suggestions checkbox (S28, S29);
  - **Refresh** after disk changes: own image, identical copy, non-image, image in two classes, deleted file, unrelated folder (S18);
  - a new download as a new class (S18).
- Found while writing it, none a product bug:
  - Playwright renames downloads unless they are handed back to Chrome.
  - 1×1 test images are rightly skipped as placeholders (D-029).
  - For command-line extensions, Chromium applies the file-access switch only after a restart.
- Checked: `npm test` 8 / 8 on three runs in a row (≈4 s each); `test_analyze_dataset` OK; `test_train_prompt` 11 / 11.
- Ported from an earlier, unpushed Playwright test for a separate Class Distribution page. That page was dropped because Analyze Dataset already does its job.
- Decision D-042.

### #24 · 2026-12-16 · `8a1cfb1` · Added
**Improvement suggestions in the training prompt.**
- Asked for: a toggle "Include improvement suggestions" that adds "a suggestion section at the end of the prompt to make the dataset more fit for the task. It could be data extension techniques, padding, adding noise etc."
- `train_prompt.js`: `TRAIN_TOGGLES` (checkbox options, off in `TRAIN_DEFAULTS`) and `suggestionLines()`, added after the Code section when `suggestions` is on: augmentation arguments per task, padding (grey square for classification on every split and at prediction; letterbox for detection and segmentation), noise / blur / JPEG copies, balance for classes at two thirds or less of the largest, `other` class or background images, and a closing **Dataset suggestions** list naming classes under 100 images. Steps 1, 3 and 4 are train split only.
- `analyze.html` / `analyze.js`: checkbox with a one-line description under the selects; stored with the other options and restored on reload.
- Found while writing it: padding cannot be train-only like the rest, or train and test images would be prepared differently; the prompt says to pad every split and new images alike.
- Checked: `test_train_prompt.js` 11 / 11 (every option combination with the toggle on and off). In Chromium with real downloads in two classes: off by default, the section appears at the end when ticked and follows the task, gone when unticked, kept after a reload, no console errors. Screenshot reviewed.
- Decision D-041.

### #23 · 2026-12-15 · `b271b75` · Docs
**README rewritten in plainer language.**
- Asked for: "Rewrite readme with humanizer skill".
- Removed AI-style patterns: bold labels and dashes in the feature list, staged phrases ("straight away", "at a glance", "no save dialog required"), long instruction steps. Instructions are short steps in Simplified Technical English.
- Fixed "How it works": the search comes from the URL's `q` first, then the search box (D-028); the README said the opposite.
- Dropped the line about generation and clustering not being YOLO tasks.
- Same features, steps, commands, links and example output.

### #22 · 2026-12-15 · `e206274` · Docs
**Renamed the project to NanoImageDataset.**
- Asked for: "Make it NanoImageDataset, update repo name and readme files", after asking for a name with flash or lite (speed), nano (size) and image dataset (task).
- GitHub repository renamed `FastImgDataset` → `NanoImageDataset` (GitHub redirects the old address).
- `README.md`: title and the demo video and image links. `Decisions.md` and this file: project name in the header and summary. Older entries keep the old name.
- Not changed: the extension's name in `manifest.json` and the popup header (One-Click Image Downloader).
- Decision D-040.

### #21 · 2026-12-15 · `cfde7cc` · Added
**Training prompt for a coding agent on the analysis page.**
- Asked for: "Users should be able to copy an agent prompt that instructs to write a python script that downloads a yolo model, loads the downloaded dataset and trains the yolo model with it", customizable by model (latest by default), train-test split (with or without validation), platform (Kaggle, local etc.) and task (classification, generation, clustering etc.).
- `train_prompt.js`: option lists and `buildTrainPrompt(options, data)`. Sections: dataset (folder, classes with counts, imbalance, problems found), model (weights such as `yolo26n-cls.pt`; **Latest** tells the agent to check for a newer release), clean-up (content check, SHA-256 duplicates, images in two classes left out), labels with YOLOE for detection and segmentation, stratified split with seed 42, training settings, test evaluation, platform steps (Kaggle, Colab, NVIDIA, Apple Silicon, CPU), code rules.
- `analyze.html` / `analyze.js`: **Train a YOLO model** section under the report, shown when there is at least one class; five selects, read-only prompt box, **Copy prompt** (selects the text if the clipboard is blocked). `render()` now returns the report data. Options kept as `trainOptions`.
- Left out: generation and clustering (YOLO does neither); pose, OBB, semantic segmentation and depth (class names cannot label them).
- Checked: `test_train_prompt.js` (9 tests, all 1,200 option combinations). In Chrome for Testing with the unpacked extension and a real download folder: 7 right-click downloads in 3 classes; the section shows with the defaults, every option changes the prompt, the copied text equals the box, options survive a reload, Refresh keeps the section, no console errors. Screenshots at 1100 px and 480 px reviewed.
- Decisions.md index: added the missing rows for D-036 to D-038, and D-039.
- Decision D-039.

### #20 · 2026-12-11 · `00e6258` · Added / Changed / Removed
**Duplicate warning; the browser names files; new icon and UI.**
- Asked for: "When downloading an image, it should check for duplicate images, and warn the user." Mid-way: "remove counter logic, make it save all images with the same name, if given … If not, use whatever browser gives." Then: "update the icon and the UI, make it nice."
- `background.js`: before each download, searches Chrome's download list for an earlier save of the same address by this extension; if found, answers the page with the file's path instead of downloading. `force` (Save anyway) skips the check. Requests run one at a time and wait until Chrome has named the file, so a fast double-click is caught and the notice can name the file. Naming moved to `downloads.onDeterminingFilename`: the browser's name (or the custom one plus the real file type) inside the class folder, `uniquify` on conflicts. Removed counters, number release, `extensionFor`; old `counters` removed on install/update. Error-page downloads are still deleted. Badge colours match the new palette.
- `content.js`: amber notice at the bottom right in a shadow root (`role="alert"`), with **Save anyway** and ×, closes after 8 s.
- `popup.html` / `popup.js`: header with the icon, large switch with a state line, fields renamed **Class folder** / **File name**, "Saves to Downloads/…" preview; **Reset All Counters** removed.
- `analyze.html`: same palette; amber notes for duplicates, broken files and shared images; Refresh in the header. Wording unchanged (shared with the script).
- `manifest.json` + `icons/`: new icon at 16/32/48/128 px.
- Found in testing: Chrome keeps `exists: true` for a file deleted by hand, even across repeated searches, so the notice still shows for it (D-036, tests.md E9).
- Checked in Chromium with a real download folder: browser suite rebuilt to check files on disk, **28 / 28 pass** (new: S25–S27, E9 path); end-to-end download + analysis test (with Save anyway for its deliberate repeats) and first-install test pass. Screenshots of popup, notice and report reviewed.
- Decisions D-036, D-037, D-038; D-012, D-013, D-014, D-022, D-023, D-027 superseded.

### #19 · 2026-12-11 · `c1f3cd2` · Changed
**Off on first install; refresh reminder in the popup.**
- Asked for: downloader off by default on first install, and a note to refresh the page (the user had thought the downloader stopped working; the page just needed a refresh).
- Checked first: a fresh install was already off in practice (box unticked, badge `OFF`, right-click not taken over) but no value was stored.
- `background.js`: `onInstalled` stores `isActive: false` when nothing is stored, then sets the badge. A first try keyed on `reason === 'install'` switched the downloader off after every browser restart in testing, because Chrome reports `install` on each launch for `--load-extension`.
- `popup.html`: grey hint under the checkbox.
- Checked in Chromium: fresh install stores off, badge `OFF`, box unticked, right-click left alone; after turning it on and restarting, still on with badge `ON`; hint shown. The previous commit lacks the hint and the stored value. The 27-case suite and the end-to-end download/analysis test still pass.
- Decisions D-034, D-035.

### #18 · 2026-12-11 · `382d1e1` · Changed / Fixed
**Analysis without a folder picker; popup without a Save button.**
- Reported: "Couldn't open the folder: window.showDirectoryPicker is not a function"; the user asked to use the browser's download path instead, and for the Enable Downloader checkbox not to need Save Settings.
- `analyze.js` / `analyze.html`: no picker. The download folder and class folders come from the extension's own downloads (`chrome.downloads.search`, `byExtensionId`); folders are listed and files read through `file://` with `XMLHttpRequest`, then counted with the D-030 rules. **Refresh** replaces Choose/Rescan. If file access is off, the page explains how to turn it on.
- Tried first and dropped: counting from the download list's `exists` flag. In Chromium it stayed `true` for a deleted file, even after a restart.
- `background.js`: a completed download that is empty or `text/*` (an error page, which Chrome saves as `.html`) is deleted, erased from the list and its number reused (D-033).
- `popup.html` / `popup.js`: Save Settings removed; each change shows "Downloader ON · saved", "Downloader OFF · saved" or "Saved". Added `<meta charset="utf-8">`: without it the `·` showed as `Â·`.
- Checked end to end with Chromium started on a real download folder: the extension downloaded into `cat/` and `dog/` (with a repeat, an image in both classes, a data: image and an error page). Then a file was deleted, an own image and a broken file added. The page's rows, stats and problem lines equal `analyze_dataset.py` on that folder; Refresh counts a new download and ignores an unrelated folder; the error page was removed with its number reused; the file-access message shows when reading fails. The 27-case suite still passes.
- Decisions D-031 to D-033; D-025 superseded.

### #17 · 2026-12-10 · `358e66b` · Fixed / Changed
**Accuracy pass against the product goal.**
- Goal recorded at the top of `Decisions.md`: fast downloads from Google Images, quick multi-class datasets, accurate files and counts.
- `background.js`: `safeName()` / `label()` replace characters Chrome rejects (D-026); `extensionFor()` uses the data type or the path's extension, known image types only (D-027).
- `content.js`: class from the URL's `q` first, then `[name="q"]` (D-028); only loaded images wider than 1 px are downloaded (D-029).
- `analyze_dataset.py` / `analyze.js` / `analyze.html`: count by content signature, identical files once; report duplicates, broken files and images shared between classes; drop the Chrome `(1)` line (D-030). The two produce the same lines on the same files.
- Tests: `test_analyze_dataset.py` rewritten around a shared fixture (3 tests). `tests.md`: new S19–S21, E10; E4, E6, E7 now expect fixed behaviour; S18 compares every line with the script.
- Checked: 16 helper cases for names and extensions; Python unit tests; the Chromium suite; the analysis page against `analyze_dataset.py` on the shared fixture.
- Decisions D-026 to D-030; D-014 superseded; Q-004, Q-005 answered.

### #16 · 2026-12-10 · `83a79b1` · Added
**Added the Analyze Dataset button.**
- Asked for: the user expected an Analyze Dataset button in the popup; the analysis only existed as `analyze_dataset.py`.
- `popup.html` / `popup.js`: grey **Analyze Dataset** button between Save and Reset; opens `analyze.html` with `chrome.tabs.create`.
- `analyze.html` / `analyze.js`: **Choose dataset folder** (`showDirectoryPicker`), then a table of class, count, share and bar (largest first), min / max / mean / imbalance, and Chrome `(1)` duplicates. **Rescan** re-reads the folder. Cancelling the picker shows nothing; other errors show in red. Same counting rules as the Python script.
- Checked with Playwright in Chromium: the button opens the page; a cancelled picker shows no error; the Python test's fixture (in the browser's private file system, passed in as the picked folder) gives the same rows, stats and duplicates; Rescan picks up a new file. The full 21-case suite still passes.
- README "Analyze your dataset" now starts with the button; `tests.md` S18; Decisions D-025.

### #15 · 2026-12-10 · `83a79b1` · Fixed
**Fixed two bugs found by an automated run of tests.md.**
- Ran S1–S16 and E1, E2, E5, E6, E8, E9 against the unpacked extension in Playwright's Chromium, using a local test page with a `q` search box, plain images, an overlaid image and a download that stalls (for cancels).
- E5 failed: five fast right-clicks all requested `fast_001`. `background.js` now runs counter updates through one promise queue (`serial()`), including `releaseNumber()`.
- S12 failed: right-clicking text downloaded an image, because `findImageUrl` took the first `<img>` in the parent. `content.js` now uses the `<img>` under the cursor (`document.elementsFromPoint`), which still covers overlays.
- After the fix: 21/21 pass. The previous code fails S12, E5 and the overlay case.
- `tests.md`: E5 is no longer a known issue; S12 includes text next to images; new S17 for overlays.
- Decisions: D-023 (answers Q-003), D-024 (replaces D-009's parent lookup).

### #14 · 2026-12-10 · `8355710` · Fixed
**Cancelled downloads no longer skip a number.**
- Reported: right-click image (becomes 2) → cancel the download → right-click another → it became 3 instead of 2.
- Cause: the counter was raised when the download started and never lowered.
- `background.js`: each download's `{baseName, count}` is kept in `chrome.storage.session`; `downloads.onChanged` gives the number back via `releaseNumber()` when the download ends `interrupted`, if it is still the newest for that class. A download that cannot start at all gives it back at once.
- `tests.md`: new S16 (cancel → number reused) and E9 (cancelling an older download leaves a gap).
- Checked with a Playwright script in Chromium: download → cancel a stalled download → download gives `cat_001`, `cat_002`, `cat_002`; counter ends at 2. The old code gives `cat_003`. The toggle test from #12 still passes.
- Decision: D-022.

### #13 · 2026-12-10 · `fcd4843` · Added
**Added dataset analysis script.**
- Asked for: code showing each class's item count and the distribution. It had never been written; the user chose a script that scans the folder over a popup panel.
- `analyze_dataset.py <folder>`: one class per subfolder with images; counts image files only (`.jpg .jpeg .png .gif .webp .bmp .avif .tif .tiff .jfif .svg`, any case), skips hidden folders. Prints count, share and a 30-wide bar per class (largest first), then min, max, mean and the max/min imbalance ratio, and Chrome `name (1).ext` duplicates per class.
- `test_analyze_dataset.py`: 2 `unittest` cases on a temp folder. Added to `tests.md` §1.
- README: "Analyze your dataset" section with an example. `.gitignore`: `__pycache__/`.
- Decision: D-021.

### #12 · 2026-12-10 · `5c9b304` · Fixed
**Fixed the Enable Downloader toggle and settings being lost when the popup closes.**
- Reported: the toggle "doesn't work" after loading the unpacked extension in developer mode, and is not saved when the popup closes.
- `popup.html`: the "Enable Downloader" label now has `for="isActive"`; before, clicking the text did nothing.
- `popup.js`: the checkbox saves on `change`, the text fields on `input`. **Save Settings** still saves and shows "Saved successfully!". Badge code moved out.
- `background.js`: new `updateBadge()`; set on `onInstalled`, `onStartup`, and on `isActive` changes in storage.
- `content.js`: the right-click is ignored when `chrome.runtime.id` is missing (script from before an extension reload), so the menu is no longer swallowed with no download.
- README: refresh open tabs after loading or reloading; Save is no longer required.
- `tests.md`: S1/S2 no longer need Save; new S13–S15; E8 now expects the badge after restart.
- `tests.md` and `related tests.md`: added the rule "Every fix you make becomes a test in this file".
- Checked with a Playwright script that loads the unpacked extension in Chromium: label click, save on close, badge on install and on toggle, download path `golden_retriever/golden_retriever_001.png`, no download when off. The old code fails it.
- Decisions: D-018, D-019, D-020 (answer Q-001, Q-002).

### #11 · 2026-12-10 · `6fd3c98` · Docs
**Renamed `related-tests.md` → `related tests.md`.**
- Renamed at the user's request.
- Updated the link in `tests.md` (now `related%20tests.md`) and the mentions in Decisions D-017.
- Entry #10 keeps the old name, since it records what happened then.
- No code changed. Decision: D-017.

### #10 · 2026-12-10 · `ed18212` · Docs
**Added `related-tests.md`.**
- Lists the tests from `tests.md` that cover the change being worked on; all of them must pass before each push.
- Rewritten at the start of every change. The first entry covers this docs-only change (§1, §4).
- `tests.md` intro and Decisions D-017 now point to it.
- No code changed. Decision: D-017.

### #9 · 2026-12-08 · `730b8d0` · Docs
**Added project docs.**
- `Decisions.md`: 17 decisions rebuilt from the commit history and code, plus 7 open questions (badge state, counter race, name sanitization, extension detection, etc.).
- `changelog.md`: rolling list of the last 30 changes.
- `archive.md`: this file, the full history.
- `tests.md`: static checks and a manual smoke test to run before every push.
- No code changed. Decision: D-017.

### #8 · 2026-10-27 22:21 +0100 · `8120918` · Docs
**Add demo video and link it from README.**
- Added `assets/demo.mp4` (≈3.8 MB, 22 s) and `assets/demo.jpg` (poster, ≈240 KB).
- The README top shows the poster image, which links to the video on GitHub.
- Co-authored with Claude Sonnet 5.5.

### #7 · 2026-09-20 14:00 +0200 · `db11e3b` · Docs
**Update README to clarify download path and settings for Chrome.**
- The extension cannot pick an arbitrary path, only a subfolder under Chrome's download location.
- Users should turn off "Ask where to save each file" in `chrome://settings/downloads`.

### #6 · 2026-09-20 13:57 +0200 · `6fe6fe2` · Docs
**Add LICENSE and README.**
- MIT license, © 2026 Atilla Ersezen.
- README: badges, purpose, features, installation (Load unpacked), usage, how it works, permissions.

### #5 · 2026-03-24 13:50 +0100 · `38eb0f6` · Added / Changed
**Added reset counter button.**
- Replaced timestamp naming with a per-base-name counter stored in `chrome.storage.local.counters`, padded to 3 digits: `folder/base_001.jpg`.
- Popup: added a red **Reset All Counters** button; it asks for confirmation, then sets `counters: {}`. The status line shows "Counters reset to 001!".
- Fallback folder `Unsorted` → `unsorted`.
- Popup styles reworked (shared button style, save/reset colors).
- Decisions: D-012, D-013; D-011 superseded.

### #4 · 2026-03-24 13:42 +0100 · `c57d2fe` · Added
**Added manual image name setting with name_timestamp.**
- Popup: added a **Custom Filename** field ("If blank, uses Search Query + Counter").
- Background: base name = manual filename, else the sanitized query, else `image`.
- Filename = `<base>_<unix seconds><ext>`; the code comment says timestamps are "Crucial for CV datasets" for uniqueness.
- Extension parsed from the URL (≤ 4 chars after the last `.`), else `.jpg`. The old "keep the original filename from the URL" logic was dropped.
- Decisions: D-010, D-011, D-014.

### #3 · 2026-03-24 13:36 +0100 · `03cc821` · Added / Removed
**Automatic subfolder from the search query; folder name sanitization.**
- Content script: new `getGoogleSearchQuery()` reads `input[name="q"]`, falling back to the URL's `?q=`, and sends it with the download message.
- Background: folder = manual folder, else the query lowercased with whitespace → `_`, else `Unsorted`. Filename = original name from the URL path; `data:` thumbnails get `img_<ms>.jpg`.
- Removed: the `onInstalled` handler (defaults `isActive: false`, `folderName: 'QuickSaves'`, OFF badge).
- Removed: CSS `background-image` detection in `findImageUrl`.
- Popup placeholder updated for auto-folder.
- Commit message rationale: the class label is assumed to equal the search query; sanitizing makes names friendly to classification tools.
- Decisions: D-006, D-007, D-008, D-009.

### #2 · 2026-03-24 13:27 +0100 · `cb1e375` · Added / Changed
**Added custom subdirectory feature.**
- New `popup.html` / `popup.js`: **Enable Downloader** checkbox, **Download Subfolder** field, **Save Settings** button. Saving updates the ON/OFF badge.
- `manifest.json`: the action now opens the popup (`default_popup`); title changed to "Downloader Settings".
- Removed the toggle-on-icon-click handler.
- Background: files saved to `<folder>/<original filename>` (fallback `quick_save_image.jpg`). Default folder `QuickSaves` set on install.
- Decision: D-005.

### #1 · 2026-03-21 01:14 +0100 · `427279e` · Added
**Init commit.**
- `manifest.json`: MV3, name "One-Click Image Downloader", version 1.0, permissions `downloads` + `storage`, content script on `<all_urls>`, action title "Toggle Quick Downloader".
- `background.js`: on install sets `isActive: false` and the OFF badge. Clicking the icon toggles `isActive` and the badge (green ON / grey OFF). Downloads with `saveAs: false`.
- `content.js`: capture-phase `contextmenu` listener. When active, finds the image (direct `<img>`, then `<img>` in the parent for overlays, then CSS `background-image`), blocks the menu and page handlers, and messages the background.
- Decisions: D-001, D-002, D-003, D-004, D-015.
