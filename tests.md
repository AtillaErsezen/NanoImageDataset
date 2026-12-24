# Tests

Checks to run **before every push**: static checks and unit tests, an automated end-to-end test in Chromium (§1, see [Decisions.md](Decisions.md) D-042), and a manual smoke test in Chrome for what the automated test doesn't cover yet.

List the tests that cover your current change in [related tests.md](related%20tests.md), and run them before each push.

**Every fix you make becomes a test in this file.** When you fix a bug, add a case to §2 or §3 that fails before the fix and passes after it, so the bug can't come back unnoticed.

| When you changed… | Run |
|---|---|
| Only docs (`*.md`, `assets/`) | §1 and §4 |
| Any `.js`, `.html` or `manifest.json` | §1, §2 and §4 (≈5 min) |
| Naming, duplicate check or download logic (`background.js`) | §1, §2, §3 and §4 |
| `analyze_dataset.py` | §1 and §4 |
| `analyze.html` / `analyze.js` | §1 (including `npm test`), §2 S28 clipboard in your Chrome, and §4 |
| `train_prompt.js` | §1 (including `npm test`), §2 S28 clipboard in your Chrome, and §4 |
| `tests/e2e/`, `package.json`, `playwright.config.mjs` | §1 and §4 |

---

## 1. Static checks (≈10 s)

Run from the repo root. Every command must finish without errors.

```bash
for f in background.js content.js popup.js analyze.js train_prompt.js; do node --check "$f" || exit 1; done && echo "JS syntax OK"
```

```bash
python3 -m json.tool manifest.json > /dev/null && echo "manifest.json OK"
```

```bash
python3 -m unittest -v test_analyze_dataset
```

```bash
node --test test_train_prompt.js
```

End-to-end test (≈5 s): Playwright's Chromium with this folder loaded as an extension, real right-click downloads from a local test page, and **Analyze Dataset** checked against the files on disk. First time only: `npm install`, then `npx playwright install chromium`. Use `npm run test:headed` to watch it.

```bash
npm test
```

`node_modules/` check: the test dependencies must be installed and match `package-lock.json`, and the folder must never be committed (it is in `.gitignore`).

```bash
npm ls --depth=0 && test -z "$(git ls-files node_modules)" && git check-ignore -q node_modules && echo "node_modules OK"
```

```bash
git status --short
```

- [ ] JS syntax OK
- [ ] `manifest.json` is valid JSON, its `name` matches the popup header, and its `description` has at most 132 characters
- [ ] `test_analyze_dataset` passes: counts only real images (by content), identical files once; reports duplicates, broken files and images shared between classes; shares and imbalance; skips hidden and empty folders
- [ ] `test_train_prompt` passes: the default prompt (latest model, classification, 70/15/15, Kaggle) holds the classes, counts, folder and problems; every option combination builds without `undefined` or `NaN`; weight names per model, size and task; labels only for detection and segmentation; a split without val says the test score is not independent; the suggestions section only when the toggle is on, last, train-split-only, with the task's augmentation and the dataset's small and imbalanced classes named
- [ ] `npm test` passes (`10 passed`), covering:
  - **S2:** clicking the switch label turns it on and saves it.
  - **S3, S4:** right-click saves into one lowercased folder per search, with the browser's file names.
  - **S18:**
    - "No images yet" before any download;
    - the "Allow access to file URLs" message when it is off, saying it is off for Chrome Web Store installs;
    - exact counts, shares and min/max/mean/imbalance once it is on, with the download folder shown;
    - after **Refresh**, your own image is counted, an identical copy counted once, a non-image listed, an image in two classes listed, a deleted file no longer counted and an unrelated folder ignored;
    - a new download appears as a new class.
  - **S28:** the prompt lists every class with its count and the folder; **Copy prompt** copies it.
  - **S29:** the suggestions section appears and goes away with the checkbox.
  - **S30:** saving works on a Google country domain; on another site, right-click stays normal and nothing is saved.
- [ ] `node_modules OK`: `npm ls` lists `@playwright/test` with no `missing`, `invalid` or `extraneous` packages (if not, run `npm ci`), no file under `node_modules/` is tracked by git, and `.gitignore` covers it
- [ ] `git status` shows only the files you meant to change. No `.DS_Store`, downloaded test images or secrets.
- [ ] No leftover `console.log` / `debugger` you didn't mean to ship: `grep -n "console.log\|debugger" *.js`

## 2. Smoke test in Chrome (≈5 min)

### Setup

1. Open `chrome://extensions`, turn on **Developer mode**, then **Load unpacked** this folder. If it is already loaded, click the reload ↻ icon on its card. Then refresh any tab you will test in.
2. The card must show **no "Errors" button**. Click **service worker** → Console; it should be empty.
3. In `chrome://settings/downloads`, turn **Ask where to save each file** off.
4. Open the popup and leave both text fields blank. For S25–S27, use searches you haven't saved images from yet (the duplicate check remembers what Chrome's download list shows).

### Cases

| # | Steps | Expected |
|---|---|---|
| S1 | Popup: switch **Download on right-click** off, close the popup. On Google Images, right-click an image. | Normal context menu shows. Nothing downloads. Badge `OFF` (grey). |
| S2 | Popup: click the words **Download on right-click** (not the switch). | Switch turns on. "Downloader ON · saved" shows; the line under it says "On: right-click an image to save it". Badge `ON` (orange) straight away. |
| S3 | Search `Golden Retriever` on Google Images. Right-click 3 different results, one at a time. | No menu, no dialog. Three files in `golden_retriever/`, each with the name the browser gives it (for Google thumbnails usually `images.jpeg`, `images (1).jpeg`, …). |
| S4 | Search `cat`. Right-click 1 result. | The file is in `cat/`. Each class has its own folder. |
| S5 | Save two different images that get the same name from the browser into one class. | The second gets ` (1)` added by the browser; nothing is overwritten. |
| S6 | Popup: **Class folder** `pets`, **File name** blank. Right-click on the `cat` search. | Saved in `pets/` with the browser's name. |
| S7 | Popup: **File name** `kitty`. Right-click two different images. | `pets/kitty.<ext>`, then `pets/kitty (1).<ext>`; `<ext>` is the real file type. |
| S8 | Clear both fields. Open a page with no `q` (e.g. `https://en.wikipedia.org/wiki/Cat`). Right-click an image. | Saved in `unsorted/`. |
| S9 | Popup, with both fields blank, then with `pets` / `kitty`. | The "Saves to" line shows `Downloads/search words/image's own name`, then `Downloads/pets/kitty`, updating as you type. |
| S10 | Look at the toolbar, `chrome://extensions` and the popup header. | The icon (white image database with a lightning bolt at its lower right, on an orange square) shows in all three; it is sharp, not blurry. |
| S11 | Close and reopen the popup. | The checkbox and both fields show the saved values. |
| S12 | Enabled. Right-click on text or a link (not an image), including text right next to images. | Normal context menu shows. Nothing downloads. |
| S13 | Popup: type `pets` in **Class folder**, close the popup, reopen it. | `pets` is still there. Clear it again. |
| S14 | Popup: switch off, on, then type a letter in **File name** (clear it after). | The only button is **Analyze Dataset** (no Save, no Reset). Each change shows "Downloader OFF · saved", "Downloader ON · saved", "Saved", with a proper `·` (not `Â·`). |
| S15 | Enabled. Open a Google Images tab, reload the extension in `chrome://extensions`, go back to the tab without refreshing and right-click an image. | Normal context menu shows; nothing downloads, no error. After refreshing the tab, right-click downloads again. |
| S16 | Search `dog`, right-click a large image and cancel it straight away (in the download bubble). Right-click another. | No partial file is left; the second image saves normally. |
| S17 | Enabled. On Google Images, right-click a result where the cursor is on the result's overlay (hover first so it shows). | The image under the cursor downloads, not a neighbouring one. |
| S18 | Popup: **Analyze Dataset**. Then add an image of your own to a class folder, put an unrelated folder with images in the download folder, download 1 more image, and click **Refresh**. | Tab opens and counts at once, no folder picker. "Download folder:" is your Chrome download location. Every line matches `python3 analyze_dataset.py <download folder>` for the class folders. After Refresh, the new download and your own image are counted; the unrelated folder is not. With **Allow access to file URLs** off, the page says to turn it on. |
| S19 | Enabled. Scroll Google Images fast and right-click a result that is still grey (not loaded). | Normal context menu shows; nothing downloads. Once it has loaded, right-click downloads it. |
| S20 | Search `tiger`. Type `lion` in the search box but don't press Enter. Right-click a result. | Saved under `tiger/`: the class comes from the search you see, not the box. |
| S21 | On a page whose address has no `q` but has a search box (e.g. a site's own search after editing the address), right-click an image. | The class comes from the search box. |
| S22 | Right-click an image whose server answers with an error page instead of the image (some sites block direct downloads; open the full-size preview first). | No `.html` file is left in the class folder. |
| S23 | Remove the extension in `chrome://extensions`, then **Load unpacked** it again (a first install). Open the popup; right-click an image on a refreshed page. | Box unticked, badge `OFF`, normal context menu. Turn it on, restart Chrome: still on, badge `ON`. |
| S24 | Open the popup. | Under the switch: "Right-click not downloading? Refresh the page. …" |
| S25 | Search `parrot`. Right-click a result, then right-click the same result again. Then click **Save anyway** in the notice. | The second right-click saves nothing; a white-and-orange notice at the bottom right says "Duplicate: already saved as parrot/<file>. Not downloaded again." with **Save anyway** and ×. **Save anyway** saves it (` (1)` added) and closes the notice. The notice also closes by itself after 8 s. |
| S26 | Right-click an image you already saved under another class (same image, different search). | Nothing saved. The notice says "Duplicate: already saved in another class as <class>/<file>. Not downloaded." |
| S27 | Right-click one image twice, very fast. | One file, and the duplicate notice. |
| S28 | **Analyze Dataset** with 2 or more classes. Change each option under **Train a YOLO model**, click **Copy prompt**, paste it somewhere, then reload the page. With no images yet, open the page again. | The section shows under the report. Defaults: Latest, Nano, Classification, Train 70 / val 15 / test 15, Kaggle notebook. The prompt changes with each option and lists every class with its count and the download folder. "Copied. Paste it into your coding agent." shows, and the pasted text equals the box. After the reload the options are still the chosen ones. With no images, the section is hidden. |
| S29 | **Analyze Dataset** with 2 or more classes, one much smaller. Tick **Include improvement suggestions**, change **Task**, untick it, then tick it and reload the page. | Off by default. When ticked, the prompt ends with "## Suggestions to improve the dataset": augmentation for the chosen task (`mosaic` for detection), padding, noise copies, balance naming the small class, and a closing **Dataset suggestions** request. Unticked, the section is gone. After the reload it is still ticked. |
| S30 | Turn the switch on. Right-click a result on Google Images, then right-click an image on another site (for example wikipedia.org). | The Google image is saved. On the other site the normal menu opens and nothing is saved. |

Check results in `chrome://downloads` (the full path is shown under each file) or in the download folder.

- [ ] S1–S29 pass
- [ ] Service worker console and page console have no new errors

## 3. Naming and download edge cases

Run these when you touch naming, the duplicate check or downloads. Rows marked **known issue** fail today on purpose and are tracked in Decisions.md. If you fix one, change its row to the new expected result and log the change.

| # | Steps | Expected today |
|---|---|---|
| E1 | Search `  red   apple  ` (extra spaces). Right-click. | Folder `red_apple/`: trimmed, spaces collapsed to one `_`. |
| E2 | Search `RED Apple`. | Same folder as E1 (lowercased). |
| E3 | A `.png` or `.webp` image with a direct URL (open the full-size preview, then right-click). | Saved with its own name and type (`.png` / `.webp`). |
| E4 | A Google thumbnail: `encrypted-tbn0.gstatic.com/images?q=…`, and a `data:image/png` or `data:image/webp` one. | The browser names them; the file type matches the image (`.jpeg`, `.png`, `.webp`), never `.html`. |
| E5 | Right-click 5 different images as fast as possible. | Five files, none lost, no duplicate notice. |
| E6 | Search `cats/dogs`. Right-click. | One folder: `cats_dogs/`. |
| E7 | Search `what is a "cat"?`. Right-click. | Folder `what_is_a__cat/` (each unsafe character → `_`, trailing ones dropped). |
| E8 | Fully quit and restart Chrome with the downloader enabled. | Badge shows `ON`. Right-click download still works. |
| E9 | **Known issue (D-036).** Save an image, delete its file by hand, then right-click the same image again. | The duplicate notice still shows (Chrome keeps listing the deleted file); **Save anyway** saves it. Removing the entry from `chrome://downloads` also clears it. |
| E10 | Popup: **Class folder** `pets/cats`. Right-click. Then clear it. | One folder `pets_cats/`, not nested folders. |

## 4. Docs check

- [ ] Added an entry at the top of [changelog.md](changelog.md); if it now has more than 30 entries, removed the oldest. Updated the "Entries: N / 30" count.
- [ ] Added the same entry at the top of [archive.md](archive.md).
- [ ] Any product or behaviour change has an entry in [Decisions.md](Decisions.md). Any open question it answers is updated.
- [ ] README still matches the behaviour (features, usage, file naming).
- [ ] If the release changes, bumped `version` in `manifest.json` and added a row to the Releases table in `archive.md`.
- [ ] After committing: replaced `—` with the commit hash in `changelog.md` and `archive.md`.
