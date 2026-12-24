# Decisions

Product and technical decisions for **NanoImageDataset** (formerly FastImgDataset; the extension was named One-Click Image Downloader until D-043), the Chrome extension for building image-classification datasets from Google Images.

## Product goal

*Set by the project owner, 2026-12-10. Every decision below should serve it.*

1. **Fast:** users download images from Google Images quickly, one right-click per image.
2. **Multi-class datasets:** users quickly build an image dataset with several classes, one folder per class.
3. **Accurate:** the dataset and its analysis are correct. Every saved file is a real image, under the right class and name, and the instance count per class is exact.

## How to use this file

- Add a new entry when a product or design choice is made, or when an earlier one changes.
- Never delete an entry. If a decision is reversed, set its status to **Superseded by D-xxx** and add a new entry.
- Each entry has: date, status, the decision, why, and what it led to.
- **Source** says where the reasoning comes from: `commit` (written in a commit message or code comment) or `inferred` (rebuilt from the code when this file was created on 2026-12-08; confirm or correct it).

Statuses: **Accepted** · **Superseded** · **Proposed** · **Rejected**

---

## Index

| ID | Decision | Status | Date |
|---|---|---|---|
| D-001 | Plain Manifest V3 Chrome extension, vanilla JS, no build step | Accepted | 2026-03-21 |
| D-002 | Download on right-click, intercepted in the capture phase | Accepted | 2026-03-21 |
| D-003 | Skip the Save As dialog; save under Chrome's download folder | Accepted | 2026-03-21 |
| D-004 | Off by default, explicit on/off toggle with ON/OFF badge | Accepted | 2026-03-21 |
| D-005 | Settings popup replaces toggle-on-icon-click | Accepted | 2026-03-24 |
| D-006 | Google search query is the class label (auto folder) | Accepted | 2026-03-24 |
| D-007 | Sanitize auto names: lowercase, whitespace → `_` | Accepted | 2026-03-24 |
| D-008 | Drop the `QuickSaves` default folder; fall back to `unsorted` | Accepted | 2026-03-24 |
| D-009 | Drop CSS `background-image` detection | Accepted | 2026-03-24 |
| D-010 | Manual folder / filename settings win over auto names | Accepted | 2026-03-24 |
| D-011 | Name files with a Unix timestamp | Superseded by D-012 | 2026-03-24 |
| D-012 | Name files with a zero-padded per-class counter | Accepted | 2026-03-24 |
| D-013 | Counters can be reset from the popup, with a confirm | Accepted | 2026-03-24 |
| D-014 | File extension taken from the URL, default `.jpg` | Superseded by D-027 | 2026-03-24 |
| D-015 | Content script runs on all URLs | Accepted | 2026-03-21 |
| D-016 | MIT license, README, demo video | Accepted | 2026-09-20 |
| D-017 | Keep project docs: Decisions, changelog, archive, tests, related tests | Accepted | 2026-12-08 |
| D-018 | Popup settings save as they change | Accepted | 2026-12-10 |
| D-019 | Background script owns the ON/OFF badge | Accepted | 2026-12-10 |
| D-020 | Tabs open before a (re)load keep the normal right-click | Accepted | 2026-12-10 |
| D-021 | Dataset analysis is a stdlib Python script that scans the folder | Accepted | 2026-12-10 |
| D-022 | Cancelled or failed downloads give their number back | Accepted | 2026-12-10 |
| D-023 | Counter updates run one at a time | Accepted | 2026-12-10 |
| D-024 | Download the image under the cursor, not any image in the parent | Accepted | 2026-12-10 |
| D-025 | Analyze Dataset button opens an in-browser analysis page | Superseded by D-032 | 2026-12-10 |
| D-026 | Replace characters Chrome rejects in every name | Accepted | 2026-12-10 |
| D-027 | Extension from the URL path or data type; known image types only | Accepted | 2026-12-10 |
| D-028 | Class label from the URL's `q` first, then the search box | Accepted | 2026-12-10 |
| D-029 | Skip images that haven't loaded | Accepted | 2026-12-10 |
| D-030 | Analysis counts real, distinct images and reports problems | Accepted | 2026-12-10 |
| D-031 | No Save button; every popup change confirms it saved | Accepted | 2026-12-11 |
| D-032 | Analysis page reads the download folder itself, no picker | Accepted | 2026-12-11 |
| D-033 | Delete downloads that turn out to be error pages | Accepted | 2026-12-11 |
| D-034 | Store "off" on first install, never over a stored choice | Accepted | 2026-12-11 |
| D-035 | Popup reminds users to refresh the page | Accepted | 2026-12-11 |
| D-036 | Warn before saving an image that is already saved | Accepted | 2026-12-11 |
| D-037 | The browser names the files; no counters | Accepted | 2026-12-11 |
| D-038 | New icon and popup, notice and report look | Accepted | 2026-12-11 |
| D-039 | Analysis page gives a YOLO training prompt for a coding agent | Accepted | 2026-12-15 |
| D-040 | Rename the project to NanoImageDataset | Accepted | 2026-12-15 |
| D-041 | Training prompt can include dataset improvement suggestions | Accepted | 2026-12-16 |
| D-042 | End-to-end tests with Playwright and its bundled Chromium | Accepted | 2026-12-19 |

---

## D-001 — Plain Manifest V3 Chrome extension, vanilla JS, no build step

- **Date:** 2026-03-21 (`427279e`)
- **Status:** Accepted
- **Decision:** Ship as an unpacked Manifest V3 extension: `manifest.json`, a background service worker, one content script, and a popup. No bundler, no dependencies, no `package.json`.
- **Why:** The tool is small, and "Load unpacked" from a cloned folder is the whole install. MV3 is the only manifest version Chrome still accepts. *(inferred)*
- **Consequences:** No automated test harness exists yet; see [tests.md](tests.md). Permissions are limited to `downloads` and `storage`.

## D-002 — Download on right-click, intercepted in the capture phase

- **Date:** 2026-03-21 (`427279e`)
- **Status:** Accepted
- **Decision:** While active, a right-click on an image downloads it straight away. The `contextmenu` listener is registered with `capture: true` and calls `preventDefault()` + `stopPropagation()`.
- **Why:** One action per image is the point of the product. Capture phase runs before Google's own scripts, which otherwise override the click. *(commit: code comment "intercepts the click BEFORE the website's JS does")*
- **Consequences:** While the extension is on, the browser's normal right-click menu is gone on images on every site (see D-015). Users must turn it off to use the menu.

## D-003 — Skip the Save As dialog; save under Chrome's download folder

- **Date:** 2026-03-21 (`427279e`), clarified in README 2026-09-20 (`db11e3b`)
- **Status:** Accepted
- **Decision:** Call `chrome.downloads.download` with `saveAs: false` and a relative `filename` (`<folder>/<name>`).
- **Why:** The dialog is the slow part of building a dataset by hand. *(commit)* The downloads API cannot write outside Chrome's download root, so only a subfolder can be chosen. *(README)*
- **Consequences:** Users must turn off **Ask where to save each file** in `chrome://settings/downloads`, or Chrome still prompts. Documented in the README.

## D-004 — Off by default, explicit on/off toggle with ON/OFF badge

- **Date:** 2026-03-21 (`427279e`)
- **Status:** Accepted
- **Decision:** The downloader starts off. The user turns it on; the toolbar badge shows `ON` (green) or `OFF` (grey).
- **Why:** Hijacking right-click everywhere would be surprising when the user is not collecting data. *(inferred)*
- **Consequences:** The install-time `onInstalled` handler that set `isActive: false` and the `OFF` badge was removed in `03cc821`. The badge then only appeared after the first **Save Settings** and was blank after a browser restart, until D-019. Off was only implied by a missing setting until D-034 stored it.

## D-005 — Settings popup replaces toggle-on-icon-click

- **Date:** 2026-03-24 (`cb1e375`)
- **Status:** Accepted
- **Decision:** Clicking the toolbar icon opens a popup (`popup.html`) instead of flipping the on/off state. The toggle, folder and filename fields, and counter reset all live there.
- **Why:** The new subfolder setting needed a place to be typed in; a popup holds all settings together. *(inferred from commit "Added custom subdirectory feature")*
- **Consequences:** Turning the downloader on or off took two steps: tick the box, then **Save Settings**. Changed by D-018.

## D-006 — Google search query is the class label (auto folder)

- **Date:** 2026-03-24 (`03cc821`)
- **Status:** Accepted
- **Decision:** When no manual folder is set, the subfolder is the current Google search query, read from `input[name="q"]` or the URL's `?q=`.
- **Why:** "Assuming the class label would be the same as the user search query" — one search per class gives one folder per class, which is the layout classification tools expect. *(commit)*
- **Consequences:** Datasets come out as `<class>/<class>_001.jpg`, ready for folder-per-class loaders (e.g. `ImageFolder`).

## D-007 — Sanitize auto names: lowercase, whitespace → `_`

- **Date:** 2026-03-24 (`03cc821`)
- **Status:** Accepted
- **Decision:** Auto-derived folder and file names are lowercased and runs of whitespace become `_` (`Golden Retriever` → `golden_retriever`).
- **Why:** "for classification tool friendliness". *(commit)*
- **Consequences:** Only whitespace was replaced, so `/ : * ? " < > |` passed through (Q-004) until D-026.

## D-008 — Drop the `QuickSaves` default folder; fall back to `unsorted`

- **Date:** 2026-03-24 (`cb1e375` added it, `03cc821` removed it; casing changed in `38eb0f6`)
- **Status:** Accepted
- **Decision:** No preset folder. If there is no manual folder and no search query, files go to `unsorted/` (was `Unsorted/` until `38eb0f6`). With no query the base filename is `image`.
- **Why:** A preset folder name would always win over the auto folder from D-006. Lowercase matches the D-007 naming style. *(inferred)*

## D-009 — Drop CSS `background-image` detection

- **Date:** 2026-03-24 (`03cc821`)
- **Status:** Accepted
- **Decision:** Image lookup only checks the clicked `<img>`, then the first `<img>` inside the clicked element's parent. The original third check (computed `background-image`) was removed. *(The parent lookup was replaced by D-024.)*
- **Why:** Google Images results are `<img>` elements, sometimes under an overlay; the parent lookup covers that. *(inferred)*
- **Consequences:** Images drawn only as CSS backgrounds are not downloaded; the normal context menu shows instead.

## D-010 — Manual folder / filename settings win over auto names

- **Date:** 2026-03-24 (`cb1e375` folder, `c57d2fe` filename)
- **Status:** Accepted
- **Decision:** A non-empty **Download Subfolder** or **Custom Filename** in the popup is used as-is; each blank field falls back to the search query independently.
- **Why:** Lets users override the label when the search query is not the class name they want. *(commit / README)*

## D-011 — Name files with a Unix timestamp

- **Date:** 2026-03-24 (`c57d2fe`)
- **Status:** Superseded by D-012 (`38eb0f6`, same day)
- **Decision:** `<base>_<unix seconds><ext>`.
- **Why:** "Add a timestamp for uniqueness (Crucial for CV datasets)". *(commit: code comment)*
- **Why it was replaced:** Second-resolution timestamps collide on fast clicks and are hard to read or count. *(inferred)*

## D-012 — Name files with a zero-padded per-class counter

- **Date:** 2026-03-24 (`38eb0f6`)
- **Status:** Superseded by D-037
- **Decision:** `<folder>/<base>_<NNN><ext>`, where `NNN` is a counter padded to 3 digits and stored per **base name** in `chrome.storage.local` (`counters` map).
- **Why:** "We track counts per baseName so different classes have their own numbering". *(commit: code comment)* Sorted, readable names that show how many examples a class has. *(inferred)*
- **Consequences:**
  - The counter is keyed by base filename, not folder, so the same manual filename shared across folders shares one count.
  - Past 999 the number is 4 digits (`_1000`), so plain alphabetical sort breaks there.
  - Read-then-write on storage was not atomic (Q-003); fixed by D-023.
  - A cancelled or failed download gives its number back (D-022).

## D-013 — Counters can be reset from the popup, with a confirm

- **Date:** 2026-03-24 (`38eb0f6`)
- **Status:** Superseded by D-037
- **Decision:** **Reset All Counters** clears every class's counter after a `confirm()` prompt. There is no per-class reset.
- **Why:** "so the user can reset the counter whenever they see fit". *(commit)*
- **Consequences:** After a reset, new downloads reuse `_001`; Chrome renames rather than overwrites (`_001 (1).jpg`) if the old file is still there.

## D-014 — File extension taken from the URL, default `.jpg`

- **Date:** 2026-03-24 (`c57d2fe`)
- **Status:** Superseded by D-037
- **Decision:** Take the text after the URL's last `.` (minus query/hash) if it is 4 characters or fewer; otherwise use `.jpg`. `data:` URLs always get `.jpg`.
- **Why:** Google thumbnails often have no extension and most are JPEG. *(inferred)*
- **Consequences:** A `data:image/png` thumbnail was saved as `.jpg`, and short hosts gave a bad extension (`https://x.co/a` → `.co/a`) (Q-005), until D-027.

## D-015 — Content script runs on all URLs

- **Date:** 2026-03-21 (`427279e`)
- **Status:** Accepted
- **Decision:** `content.js` matches `<all_urls>`, not just Google.
- **Why:** Works on any site with images; the query lookup falls back to `unsorted` elsewhere. *(inferred)*
- **Consequences:** When on, right-click on images is taken over on every site. Sites with their own `q` search box (e.g. Bing) also feed the auto folder.

## D-016 — MIT license, README, demo video

- **Date:** 2026-09-20 (`6fe6fe2`, `db11e3b`), 2026-10-27 (`8120918`); video replaced 2026-12-19
- **Status:** Accepted
- **Decision:** Publish under MIT. README covers install, usage, download-path limits and permissions. A 22 s demo video and poster image live in `assets/`. On 2026-12-19 the video was remade to show the current product (on/off switch, browser file names, Analyze Dataset) in 20 s, reusing the extension's own pages, with real CC0 / public-domain photos from Wikimedia Commons as the search results; the poster is also the video's first frame so it shows as the thumbnail everywhere.
- **Why:** Make the project usable and understandable by others. *(inferred)*

## D-017 — Keep project docs: Decisions, changelog, archive, tests, related tests

- **Date:** 2026-12-08; `related tests.md` added 2026-12-10
- **Status:** Accepted
- **Decision:** Keep four maintained docs at the repo root:
  - `Decisions.md` (this file)
  - `changelog.md`: the last 30 changes, newest first
  - `archive.md`: the full history, never trimmed
  - `tests.md`: every test the project needs to pass
  - `related tests.md`: the tests from `tests.md` that cover the current change; run them before each push
- **Why:** Record why things were built this way, and give a repeatable pre-push check while there is no automated test suite.

## D-018 — Popup settings save as they change

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** The **Enable Downloader** checkbox is saved on `change`, and the two text fields on every keystroke. **Save Settings** stayed as a manual save with a confirmation, until D-031 removed it. The "Enable Downloader" text is a `<label for>` the checkbox, so clicking the words toggles it.
- **Why:** Users ticked the box and closed the popup, and the setting was lost. Clicking the label text did nothing, so the toggle looked broken. Answers Q-002.

## D-019 — Background script owns the ON/OFF badge

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** `background.js` sets the badge from `isActive` on install, on browser start, and on every `isActive` change in storage. The popup no longer sets it.
- **Why:** The badge was blank until the first Save and after every restart, so the extension looked off even when on. Answers Q-001.

## D-020 — Tabs open before a (re)load keep the normal right-click

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** If the content script has lost its connection to the extension (`chrome.runtime.id` is gone), the right-click is left alone. Users refresh the tab, as the README now says.
- **Why:** After **Load unpacked** or a reload, tabs that were already open have no content script or a disconnected one. The old one still blocked the menu but could not send the download, so right-click did nothing. Injecting scripts into open tabs would need the extra `scripting` permission.

## D-021 — Dataset analysis is a stdlib Python script that scans the folder

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** `analyze_dataset.py <folder>` counts image files per class subfolder and prints count, share, a bar, min/max/mean, the imbalance ratio and Chrome `(1)` duplicates. Standard library only; tested by `test_analyze_dataset.py` (`unittest`).
- **Why:** Chosen by the user over a popup panel. Files on disk are the real dataset; the extension's counters drift once images are deleted or counters reset. Python is what the training side of an image-classification project already uses.
- **Consequences:** The same report is also in the popup since D-025. The repo now has Python next to the extension; `.gitignore` ignores `__pycache__/`. Any subfolder with images counts as a class, so the folder must hold only the dataset.

## D-022 — Cancelled or failed downloads give their number back

- **Date:** 2026-12-10
- **Status:** Superseded by D-037
- **Decision:** `background.js` still takes the next number when a download starts, and stores `{baseName, count}` per download id in `chrome.storage.session`. When the download ends `interrupted` (cancelled by the user or failed), the counter goes back by one, but only if that number is still the newest for its class.
- **Why:** Reported: download image 2, cancel it, and the next image became 3, leaving a gap. Taking the number at the start (instead of on completion) keeps fast clicks getting different numbers. Session storage survives the service worker sleeping while a Save As dialog is open.
- **Consequences:** If an older download is cancelled after a newer one has started, its number stays unused (tests.md E9); reusing it would need renaming saved files. A download that fails before Chrome returns its id keeps its number (marked `shortcut:` in the code).

## D-023 — Counter updates run one at a time

- **Date:** 2026-12-10
- **Status:** Superseded by D-037 (the queue now serves the duplicate check, D-036)
- **Decision:** `background.js` runs every counter read-and-write (new download, number given back) through one promise queue (`serial()`), awaiting `storage.set` before the next starts.
- **Why:** An automated run of tests.md E5 showed five fast right-clicks all requesting `_001`, because each read the counter before the previous write landed. Answers Q-003.
- **Consequences:** The queue lives in the service worker's memory, which is fine because one worker handles all messages; storage stays the source of truth if it restarts.

## D-024 — Download the image under the cursor, not any image in the parent

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** If the right-clicked element is not an `<img>`, `content.js` takes the first `<img>` from `document.elementsFromPoint()` at the cursor. If there is none, the normal menu shows.
- **Why:** The old parent lookup (D-009) took the first image anywhere in the parent, so right-clicking text next to images downloaded one of them (tests.md S12 failed). The cursor lookup still handles Google's overlays, at any depth.

## D-025 — Analyze Dataset button opens an in-browser analysis page

- **Date:** 2026-12-10
- **Status:** Superseded by D-032 (the folder picker is gone; the button and page stay)
- **Decision:** The popup has an **Analyze Dataset** button that opens `analyze.html` in a new tab. The user picks the dataset folder with `showDirectoryPicker()`; `analyze.js` counts it with the same rules and output as `analyze_dataset.py`. **Rescan** re-reads the same folder. No new permissions.
- **Why:** The user expected the analysis in the popup, not as a script. Extensions can't read the download folder on their own, so the user grants it by picking the folder. It opens in a tab because the picker dialog would close the popup.
- **Consequences:** The counting rules now live in two places (`analyze.js`, `analyze_dataset.py`); change both together. The folder is asked for on every visit; remembering it in IndexedDB would still need Chrome's re-permission prompt.

## D-026 — Replace characters Chrome rejects in every name

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** In the folder and base file name, `/ \ : * ? " < > |` and control characters become `_`, and leading/trailing dots, underscores and spaces are dropped. This applies to search-query labels and manual fields alike; manual names keep their case. A name that ends up empty falls back to `unsorted` / `image`.
- **Why:** Product goal "accurate": a `/` split one class across nested folders and `?` made downloads fail. Answers Q-004.
- **Consequences:** A manual folder like `pets/cats` is now one folder `pets_cats`; nested manual folders are no longer possible.

## D-027 — Extension from the URL path or data type; known image types only

- **Date:** 2026-12-10
- **Status:** Superseded by D-037
- **Decision:** `data:image/<type>` URLs use their type (`svg+xml` → `svg`). Other URLs use the last path segment's extension, ignoring host, query and hash. Only `jpg jpeg png gif webp bmp avif svg tif tiff jfif` are kept; anything else saves as `.jpg`. Supersedes D-014.
- **Why:** `https://x.co/a` gave `.co/a` (a stray folder) and PNG/WebP data thumbnails were saved as `.jpg`. Answers Q-005.
- **Consequences:** A URL without an extension (most Google thumbnails) is still saved as `.jpg` whatever its real type. Image loaders read the content, and the analysis checks content, so counts stay right.

## D-028 — Class label from the URL's `q` first, then the search box

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** The query is the URL's `q` parameter; only if there is none, the value of the page's `[name="q"]` element (Google's search box is a `<textarea>`, other sites use `<input>`).
- **Why:** The URL always matches the results on screen, while a box can hold a search the user hasn't run yet. The old code read `input[name="q"]` first: on Google it never matched (the box is a `<textarea>`), so Google already used the URL; on sites with an `<input>` an unsubmitted search could mislabel images. The new order fixes those sites and keeps a box fallback for pages without `q`.

## D-029 — Skip images that haven't loaded

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** Right-click only downloads an image that has finished loading and is wider than 1 px; otherwise the normal menu shows.
- **Why:** Google shows a 1×1 placeholder until a thumbnail loads; saving it added a fake instance to the class.

## D-030 — Analysis counts real, distinct images and reports problems

- **Date:** 2026-12-10
- **Status:** Accepted
- **Decision:** In both `analyze_dataset.py` and `analyze.js`, a file with an image extension counts only if its first bytes are an image signature (JPEG, PNG, GIF, WebP, BMP, AVIF, TIFF, SVG). Identical files (same SHA-256) in a class count once. The report lists duplicates per class, broken files (image name, other content) and images found in more than one class. The Chrome `(1)` line is gone: those files are real images, and true copies now show as duplicates.
- **Why:** Product goal: "instance count etc. should be accurate". Saved error pages, empty files and repeated downloads inflated counts; one image in two classes is label noise.
- **Consequences:** Every file is read in full to hash it, so a large dataset takes longer to analyze. Near-duplicates (resized or re-encoded copies) are not detected. The analysis page test checks that the page prints the same lines as the script on the same files.

## D-031 — No Save button; every popup change confirms it saved

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** The popup has no **Save Settings** button. Ticking the box shows "Downloader ON · saved" / "Downloader OFF · saved"; typing in a field shows "Saved". `popup.html` declares UTF-8 so the `·` shows correctly. **Analyze Dataset** became the blue main button.
- **Why:** The user read the Save button as still required to turn the downloader on, though every change already saved itself (D-018). A visible confirmation on each change removes the doubt.

## D-032 — Analysis page reads the download folder itself, no picker

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** `analyze.html` opens and counts straight away. The download folder is the one the extension's newest download went to; the classes are the folders it has saved into there. Each class folder is read from disk through `file://` URLs (folder listings and file bytes via `XMLHttpRequest`), with the same rules and wording as `analyze_dataset.py`. If the folder can't be read, the page says to turn on **Allow access to file URLs**. Supersedes D-025's folder picker.
- **Why:** The user's browser has no `showDirectoryPicker` ("is not a function"), and they asked to use the browser's download path instead of choosing. Extensions can't read Chrome's download setting, but their own downloads give the path. Counting from the download list alone was tried and rejected: in Chromium its `exists` flag stayed true for deleted files, even after a restart, so counts would be wrong.
- **Consequences:** Unpacked extensions get file access by default; if a user turns it off, the page explains how to turn it back on. No manifest change. Folders the extension never saved into are ignored (the Python script still counts every subfolder). If the download history is cleared, the page has no folder until the next download.

## D-033 — Delete downloads that turn out to be error pages

- **Date:** 2026-12-11
- **Status:** Accepted (no number to give back since D-037)
- **Decision:** When one of the extension's downloads completes empty or with a `text/*` type, `background.js` deletes the file, removes it from the download list and gives its number back.
- **Why:** Testing with a real download folder showed that a server answering with an error page leaves `name_003.html` in the class folder (Chrome renames it to `.html`) and uses up a number. Product goal: every saved file is a real image.

## D-034 — Store "off" on first install, never over a stored choice

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** On `runtime.onInstalled`, `background.js` sets `isActive: false` only if no value is stored yet, then sets the badge.
- **Why:** The user asked for the downloader to be off on first install. It already behaved as off (a missing value reads as false), but nothing stored it. Checking for a stored value instead of `reason === 'install'`: testing showed Chrome reports `install` on every launch for extensions loaded with `--load-extension`, which would have switched the user's choice off at each start.

## D-035 — Popup reminds users to refresh the page

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** Under **Enable Downloader** the popup always shows: "Right-click not downloading? Refresh the page. Pages opened before you installed or reloaded the extension need one refresh."
- **Why:** The user thought the downloader had stopped working; the page just hadn't been refreshed after a reload (see D-020). Chrome only adds the extension to pages loaded after it, and the extension can't detect from the popup which tabs are stale without the `tabs`/`scripting` permissions.

## D-036 — Warn before saving an image that is already saved

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** Before downloading, `background.js` looks for an earlier download by this extension of the same image address in Chrome's download list (not interrupted, not marked missing). If there is one, nothing is downloaded and the page shows an amber notice: "Duplicate: already saved as <class>/<file>. Not downloaded again.", or "…already saved in another class as …", with **Save anyway** (downloads it regardless) and ×. The notice closes after 8 s. Requests run one at a time and each waits until Chrome has named its file, so a fast second click on the same image is caught and the notice can name the file.
- **Why:** The user asked: "When downloading an image, it should check for duplicate images, and warn the user." Comparing the bytes before downloading would need permission to read every site; the address is what the extension has. For Google's inline `data:` thumbnails the address is the image itself, so there it compares content. The analysis (D-030) still finds duplicates by content after the fact.
- **Consequences:**
  - The same picture at two different addresses is not caught here; the analysis reports it.
  - Known issue: Chrome keeps `exists: true` for a file deleted by hand (seen in testing, even after repeated searches), so the notice still shows for it; **Save anyway** saves it, and removing the entry from `chrome://downloads` clears it. Checking the disk would need an offscreen page (marked `shortcut:` in the code). tests.md E9.
  - Clearing Chrome's download history forgets earlier saves.

## D-037 — The browser names the files; no counters

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** `background.js` no longer numbers files. Chrome proposes the name and file type (from the address or the server); `downloads.onDeterminingFilename` puts it into the class folder, renamed to the custom file name if one is set, with `conflictAction: 'uniquify'` so a taken name gets ` (1)`, ` (2)`, … The **Reset All Counters** button, the `counters` storage key (removed on install/update), number release on cancel and the extension guessing are gone.
- **Why:** The user asked: "remove counter logic, make it save all images with the same name, if given. All operating systems have counter logic that increments automatically anyway. If not, use whatever browser gives." It also removes a class of bugs (numbers skipped or reused, D-022, D-023).
- **Consequences:**
  - Google thumbnails mostly share one name (`images.jpeg`, `images (1).jpeg`, …), so file names no longer show the class; the folder does.
  - The file type comes from the server's answer, so it is right more often than the URL guess (D-027).
  - shortcut: the class folder for a download is held in the service worker's memory until Chrome asks for the name; if the worker restarts in between, that file lands in the download folder itself.

## D-038 — New icon and popup, notice and report look

- **Date:** 2026-12-11
- **Status:** Accepted
- **Decision:** (Colours and icon superseded by D-044.) One look across the extension: pine green `#0E6B58` for on and the main action, amber `#C77A00` on `#FFF5DE` for duplicates and dataset problems, slate `#1D2733` text on `#F6F8F9`. The icon is a 2×2 image grid with one amber tile (the image being picked), at 16/32/48/128 px in `icons/`. The popup has a large on/off switch (still a checkbox, `role="switch"`) with a line saying what right-click does now, fields **Class folder** and **File name**, and a "Saves to Downloads/…" preview. The report page uses the same colours, with amber notes for duplicates, broken files and shared images. The badge uses the same green and slate.
- **Why:** The user asked: "update the icon and the UI, make it nice." The preview answers "where will this go?" without opening the download folder.
- **Consequences:** Status messages, report wording (shared with `analyze_dataset.py`) and element IDs are unchanged, so tests and the script still match.

## D-039 — Analysis page gives a YOLO training prompt for a coding agent

- **Date:** 2026-12-15
- **Status:** Accepted
- **Decision:** Under the report, `analyze.html` has a **Train a YOLO model** section with five options and a **Copy prompt** button. The prompt asks a coding agent for one Python script that downloads an Ultralytics YOLO model, loads this dataset and trains it. It holds the class names, counts, download folder and the problems the report found. Options (first = default): model **Latest** / YOLO26 / YOLO11 / YOLOv8; size n–x; task classification / object detection / instance segmentation; split 70/15/15, 80/10/10, 80/20 or 70/30 (the last two without val); platform Kaggle / Colab / own computer with NVIDIA GPU, Apple Silicon or CPU. The choice is kept in `chrome.storage.local` (`trainOptions`). The prompt is built in `train_prompt.js`, which has no DOM code, so `test_train_prompt.js` can test every option combination in Node.
- **Why:** The user asked: "Users should be able to copy an agent prompt that instructs to write a python script that downloads a yolo model, loads the downloaded dataset and trains the yolo model with it", with options for the model (latest by default), the split (with or without validation), the platform and the task. It continues the product goal: from a multi-class dataset to a trained model, without wrong labels or test leakage.
- **Details:**
  - **Latest** names YOLO26 (the newest Ultralytics family with released weights on 2026-12-15; YOLO27 is a preview without weights) but tells the agent to check the docs, because a prompt can be copied months later.
  - The clean-up in the prompt follows D-030: content checks, exact duplicates removed before the split (no image in both train and test), images in more than one class left out.
  - Without a val split, the test split is given to Ultralytics as validation, and the prompt says the test score is then not independent.
  - Detection and segmentation need boxes or masks that the dataset does not have: the prompt makes them with open-vocabulary YOLOE from the class names, and asks for a `label_check` folder to review them.
  - Generation and clustering, from the request, are left out: YOLO does neither. Pose, OBB, semantic segmentation and depth are left out too: class names cannot label them.
- **Consequences:** The agent, not the extension, writes the script, and agents make mistakes, so the prompt asks for printed checks (skipped files, split table, per-class results). Weight names follow the `yolo26n-cls.pt` pattern and need an update if Ultralytics changes it.

## D-040 — Rename the project to NanoImageDataset

- **Date:** 2026-12-15
- **Status:** Accepted
- **Decision:** The GitHub repository `FastImgDataset` is renamed to `NanoImageDataset`, and the README title and links use the new name. The extension's display name in `manifest.json` and the popup stays **One-Click Image Downloader** (changed by D-043).
- **Why:** The user asked for a name with "flash" or "lite" for speed, "nano" for size and "image dataset" for the task, and chose NanoImageDataset from the suggestions.
- **Consequences:** GitHub redirects the old repository address and old clones' remotes, but a new repository named `FastImgDataset` would break the redirect. History entries in `archive.md` and `changelog.md` keep the old name.

## D-041 — Training prompt can include dataset improvement suggestions

- **Date:** 2026-12-16
- **Status:** Accepted
- **Decision:** Under the options on the analysis page, an **Include improvement suggestions** checkbox (off by default, kept in `trainOptions.suggestions`) adds a last section to the prompt, "Suggestions to improve the dataset": (1) augmentation through Ultralytics' training arguments for the chosen task; (2) padding: grey square padding for classification on every split and at prediction time, letterbox for detection and segmentation; (3) one extra noise, blur or JPEG copy of some train images; (4) balance: extra copies for classes with two thirds or less of the largest, named; (5) an `other` class (classification) or about 10% background images (detection, segmentation). Steps 1, 3 and 4 change the train split only; each is a setting the script can turn off. The agent ends its answer with a **Dataset suggestions** list, naming classes under 100 images.
- **Why:** The user asked for a toggle that adds "a suggestion section at the end of the prompt to make the dataset more fit for the task. It could be data extension techniques, padding, adding noise etc." Google Images results are clean and centred, so augmentation and noise help the model on real photos. Keeping val and test original follows the product goal: the scores must be accurate.
- **Consequences:** Off by default, so the prompt is unchanged unless ticked. 100 images per class is a rough rule of thumb, not an Ultralytics requirement. Augmentation argument names are given as examples, and the agent is told to check the docs.

## D-042 — End-to-end tests with Playwright and its bundled Chromium

- **Date:** 2026-12-19
- **Status:** Accepted
- **Decision:** Commit an automated end-to-end test, `npm test`.
  - **Files:** `package.json` (dev-only `@playwright/test`, pinned), `playwright.config.mjs`, `tests/e2e/extension.mjs` (helpers) and `tests/e2e/analyze.spec.mjs`.
  - **Setup:** it launches Playwright's Chromium with this folder loaded as an unpacked extension and a fresh profile whose download folder is a temp directory. It also runs a local page shaped like Google Images: the query in `?q=` and in a `q` box, and loaded 4×4 PNG results, each with different content.
  - **What it drives:**
    - the popup switch;
    - real right-click downloads into class folders;
    - **Analyze Dataset**, without and then with file access;
    - the training prompt;
    - disk changes followed by **Refresh**: own image, identical copy, broken file, image in two classes, deleted file, unrelated folder;
    - a new download.
  - **Commands:** `npm test` runs it headless (about 4 s); `npm run test:headed` shows the browser.
- **Why:** The manual Chrome runs in `related tests.md` were already done with Playwright by hand, but nothing was committed, so they couldn't be repeated. Analyze Dataset depends on real Chrome behavior: the download list, `file://` reads and the file-access setting. A mocked browser can't check those.
- **Details:**
  - Branded Google Chrome no longer accepts `--load-extension`, so the bundled Chromium is used (`channel: 'chromium'`, which also runs extensions headless).
  - Playwright normally captures downloads and renames them to random ids. The test hands them back to Chrome (`Browser.setDownloadBehavior: default` over CDP), so `onDeterminingFilename` and the class folders work as for a user.
  - Extensions loaded with `--load-extension` start with **Allow access to file URLs** on, and a change to it applies only after a restart ("Changes to this setting will be applied once Chromium restarts"). The test switches it on `chrome://extensions` (`#allow-on-file-urls`) and restarts Chromium on the same profile. That also shows the switch and the download list survive a restart.
  - Test images are 4×4, not 1×1: `content.js` skips 1-pixel images as Google's unloaded placeholders (D-029).
- **Consequences:**
  - Amends D-001: the extension still has no build step or runtime dependencies. `package.json` and the git-ignored `node_modules/` are for testing only and aren't needed to install the extension.
  - Covers S2, S3, S4, S18, S28 (except your own clipboard) and S29. The rest of §2 and §3 stays manual for now.
  - Every fix to these flows should add a case here as well as in `tests.md`.

---

## D-043 — Extension name and description for the Chrome Web Store

- **Date:** 2026-12-24
- **Status:** Accepted
- **Decision:** The extension's name in `manifest.json` and the popup is now **NanoImageDataset**, and the manifest description mentions Google Images and class folders. The analysis page and README say that **Allow access to file URLs** is off for Chrome Web Store installs and how to turn it on. The content script keeps `<all_urls>`. Amends D-040.
- **Why:** The store takes the name and short description (at most 132 characters) from the manifest, and the name should match the repository. Unpacked extensions start with file access on, so the need to turn it on was easy to miss.
- **Consequences:** The user chose to leave site access as it is, so installs show the broad site-access warning and the store review may take longer. Q-006 stays open (answered later by D-047).

---

## D-044 — White and orange theme, lightning bolt icon

- **Date:** 2026-12-24
- **Status:** Accepted
- **Decision:** The whole extension is white and orange: bright orange `#F26A00` for the icon, switch, bars and accents; deep orange `#C24400` for buttons, coloured text and the error box; pale orange `#FFF4EB` for highlights; warm dark text on white. The icon is a white lightning bolt on an orange square, at 16/32/48/128 px in `icons/`, plus `assets/store-icon128.png` with the 16 px margin the Chrome Web Store recommends. The badge is white on deep orange for ON and deep orange on white for OFF. `version` is now 1.1. Supersedes the colours and icon in D-038; its layout stays.
- **Why:** The user asked for a white and orange app with a white lightning bolt on orange as the logo. White text on the bright orange has a contrast of only 3.1:1, so anything with white text uses the deep orange (5.1:1).
- **Consequences:** The demo video and poster in `assets/` were remade in D-045, which also extends the icon. The version bump lets the new ZIP replace a 1.0 already uploaded to the store. Bump `version` for every later upload too (Q-007).

---

## D-045 — Logo with an image database, store screenshots, video remade

- **Date:** 2026-12-24
- **Status:** Accepted
- **Decision:** (Icon layout superseded by D-046.) The icon is the white lightning bolt with a white image database (a cylinder with a picture on it) in front of its lower right corner, on the same orange. The sources are `assets/logo.svg`, and `assets/logo-small.svg` for 16 and 32 px, where the database is larger and the picture is one mountain (left out at 16 px). `assets/store/` holds 1280×800 screenshots for the Chrome Web Store: save, popup, report and training prompt (a fifth, the duplicate notice, was removed the same day at the user's request). The demo video and poster use the new look, with the same scenes, timing and music. `version` is now 1.2. Extends the icon of D-044.
- **Why:** The user asked for an image database on top of the lightning bolt in the same colours, screenshots for the store listing, and a matching video.
- **Consequences:** Screenshots and video show the extension's real pages with sample data (245 images, `/Users/you/Downloads`) in a drawn browser and folder window, and CC0 / public-domain photos. Remake them when the UI changes.

---

## D-046 — Logo: image database in the middle, bolt at its corner

- **Date:** 2026-12-24
- **Status:** Accepted
- **Decision:** The image database is now the main shape, large and in the middle, and the lightning bolt sits in front of its lower right corner. Same white and orange. Sources: `assets/logo.svg`; `assets/logo-small.svg` for 32 px; `assets/logo-16.svg` for 16 px, with no picture and a larger bolt. Icons, store icon, screenshots and demo video are rendered again; `version` is now 1.3. Supersedes the icon layout of D-045.
- **Why:** The user compared both layouts side by side and chose this one. It shows what the extension makes, where a bolt alone could be any app.
- **Consequences:** At 16 px the picture is gone, so the toolbar icon reads as "database and bolt".

---

## D-047 — Run only on Google search pages

- **Date:** 2026-12-24
- **Status:** Accepted
- **Decision:** The content script runs on `https://www.google.<tld>/search*` for the 187 domains in Google's own list (`https://www.google.com/supported_domains`) instead of `<all_urls>`. `file:///*` is now a host permission. Version 1.4.
- **Why:** The user asked for it. The install warning drops from "all your data on all websites" to "your data on www.google.com", the store review is less likely to question it, and right-click is never taken over on other sites. Match patterns can't use a wildcard for the country, so every domain is listed.
- **Consequences:** Images can no longer be saved from other websites. Without `file:///*`, the analysis page can't read the class folders even with **Allow access to file URLs** on (tested), because `<all_urls>` used to cover it. The end-to-end tests serve their search page over HTTPS under Google's names through `--host-resolver-rules`, with a throwaway `openssl` certificate. A live check on Google Images could not be automated (Google showed its bot check), so S30 is also a manual test; the user ran it and it passed. Version 1.3 was already in store review, so `PRIVACY.md` describes both versions.

---

## Open questions

Known gaps found while writing this file. Each needs a decision; when one is made, add a D-entry and link it here.

| ID | Question | Notes |
|---|---|---|
| Q-001 | ~~Restore the badge on install / browser start?~~ Answered by D-019. | `onInstalled` was removed in `03cc821`; there is no `onStartup`. The badge is blank until the first Save, and blank again after restart even if `isActive` is true. |
| Q-002 | ~~Apply the on/off checkbox immediately?~~ Answered by D-018. | Today it only takes effect after **Save Settings**. |
| Q-003 | ~~Make counter increments safe under rapid clicks?~~ Answered by D-023. | Two right-clicks before `storage.set` finishes read the same count. Chrome then uniquifies (`_004 (1).jpg`) instead of producing `_005`. |
| Q-004 | ~~Sanitize every name fully?~~ Answered by D-026. | Strip or replace `/ \ : * ? " < > |` in the query and manual fields. A query with `/` currently creates nested folders; other characters make the download fail. |
| Q-005 | ~~Better extension detection?~~ Answered by D-027. | Use the response MIME type or the `data:` header, and only accept known image extensions. |
| Q-006 | ~~Limit the content script to Google Images?~~ Answered by D-047. | Trade-off: works anywhere vs. hijacking right-click on every site while on. |
| Q-007 | Version bumps? | `manifest.json` has been `1.0` since the first commit. |
