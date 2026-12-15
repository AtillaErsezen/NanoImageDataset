# One-Click Image Downloader

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

<p align="center">
  <a href="https://github.com/AtillaErsezen/FastImgDataset/blob/main/assets/demo.mp4"><img src="https://raw.githubusercontent.com/AtillaErsezen/FastImgDataset/main/assets/demo.jpg" alt="Watch the demo video" width="720"></a>
  <br><sub>▶ Click to watch the 22s demo</sub>
</p>

A Chrome extension for quickly building image classification datasets from Google Images. Toggle it on, right-click any image, and it downloads instantly — auto-sorted into a folder named after your search query, no save dialog required.

## Why

Building an image dataset by hand (right-click → "Save image as" → pick a folder → rename) is slow when you need hundreds of labeled examples. This extension skips the dialog entirely: right-click an image while browsing Google Images and it's saved straight into a per-class subfolder, ready to feed into a classifier.

## Features

- **One-click download** — right-click an image to save it immediately, no context menu or save dialog
- **Auto-folder naming** — subfolder defaults to your Google search query (lowercased, spaces → underscores, characters that aren't allowed in file names → underscores), so each class gets its own folder automatically. The query comes from the address bar (or the search box if the address has none), so it matches the results you see
- **Browser file naming** — each image keeps the name and file type the browser gives it; when a name is already taken, the browser adds ` (1)`, ` (2)`, … so nothing is overwritten
- **Duplicate warning** — right-click an image you already saved and nothing is downloaded; a notice at the bottom of the page says where it is (this class or another one), with a **Save anyway** button
- **No placeholders** — thumbnails that haven't loaded yet are skipped (the normal menu shows), so no empty images get into the dataset
- **Manual overrides** — set a custom class folder and/or file name from the popup; the popup shows where the next image will be saved
- **Training prompt** — the analysis page gives a prompt for a coding agent. The agent writes a Python script that downloads a YOLO model and trains it on your dataset. You choose the model, the task, the split and where the script runs
- **On/off toggle** — off when first installed; enable only when you want it. The badge shows ON/OFF at a glance, and your choice is kept across restarts and reloads

## Installation

1. Clone or download this repository
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** and select this project folder
5. Refresh any tabs that were already open. Chrome only adds the extension to pages loaded after it, so do this again after every reload of the extension

## Usage

1. Click the extension icon and switch on **Download on right-click** (it starts off). If right-click doesn't download, refresh the page: the popup reminds you too
2. Optionally set a **Class folder** or **File name**; leave the folder blank to name it after your search, and the file name blank to keep each image's own name
   Every change saves itself (the popup says "saved"), so there is no Save button; just close the popup
3. Go to [Google Images](https://images.google.com), search for a class (e.g. `golden retriever`), and right-click any result to download it instantly
4. If you right-click an image you already saved, a notice says so instead of saving it again; click **Save anyway** if you want a second copy. Chrome keeps listing a file you deleted by hand, so the notice can still show for it; **Save anyway** saves it
5. Click **Analyze Dataset** to see how many images each class has (see below)

Downloads land in `<folder>/<file name>`, relative to Chrome's configured download location (`chrome://settings/downloads`) — the extension can't choose an arbitrary path, only a subfolder under that root. You can change the default download directory from browser settings. Also make sure **Ask where to save each file** is turned off there, otherwise Chrome will still prompt on every download.

## Analyze your dataset

Click **Analyze Dataset** in the popup. A page opens in a new tab and counts your dataset straight away: it finds your download folder from the images this extension saved, and reads the class folders it created there from disk, including images you added yourself. It shows each class's image count, its share with a bar, min / max / mean and the imbalance ratio. A file counts as one image only if its content really is an image, and identical files count once. It also lists duplicates, broken downloads (files named like images that aren't), and images that appear in more than one class. **Refresh** updates it after you download more. Everything is counted in your browser; nothing is uploaded.

To read the folder, the extension needs **Allow access to file URLs**, which Chrome turns on by default for extensions loaded with **Load unpacked**. If the page says it can't read the folder, turn it on in `chrome://extensions` → **Details**. Other folders in your download folder are ignored. A download that turns out to be an error page instead of an image is deleted at once, so it never lands in the dataset.

The same report is available from the command line with `analyze_dataset.py`, which needs Python 3 and nothing else.

```bash
python3 analyze_dataset.py ~/Downloads/my_dataset
```

```
Dataset: /home/you/Downloads/my_dataset  (3 classes, 112 images)

class              count   share
golden_retriever      60   53.6%  ██████████████████████████████
cat                   40   35.7%  ████████████████████
red_apple             12   10.7%  ██████

min 12 · max 60 · mean 37.3 · imbalance (max/min) 5.0x
Duplicates (same content, counted once): 1 in cat
Not images (broken downloads, not counted): 1: red_apple/images (6).jpeg
Same image in more than one class: 1: cat/images (11).jpeg = red_apple/images (2).jpeg
```

Point it at the folder that holds your class folders. Every subfolder with at least one image counts as a class, so a folder that also holds unrelated downloads will list those too. Set Chrome's download location to a dedicated dataset folder to keep them apart. It counts the files actually on disk, so deleted images are reflected. Delete the broken files it lists, and decide which class a shared image belongs to.

## Train a YOLO model

The analysis page has a **Train a YOLO model** section under the report. It shows when the dataset has one or more classes.

1. Select the options:
   - **Model**: **Latest** (default) tells the agent to use the newest Ultralytics YOLO with pretrained weights (YOLO26 in December 2026). You can also select YOLO26, YOLO11 or YOLOv8.
   - **Model size**: nano (default) to extra large. A larger model is more accurate and slower.
   - **Task**: classification (default), object detection or instance segmentation. Classification uses the class folders as they are. For detection and segmentation, the script makes the boxes or masks automatically with the open-vocabulary YOLOE model. Check these labels in the `label_check` folder before you trust the results.
   - **Split**: train / validation / test (70 / 15 / 15 or 80 / 10 / 10), or train / test only (80 / 20 or 70 / 30). Without a validation split, the script uses the test split for validation, so the test score is not independent.
   - **Runs on**: Kaggle notebook, Google Colab, or your computer with an NVIDIA GPU, an Apple Silicon Mac or only a CPU.
2. Click **Copy prompt**.
3. Paste the prompt into a coding agent (for example Claude, ChatGPT or Copilot).

The prompt contains your class names, the image count per class and the download folder. It also tells the script to skip broken files and duplicates and to split each class separately. The page keeps your options for the next time.

YOLO does not do image generation or clustering, so these tasks are not in the list.

## How it works

- `content.js` listens for right-clicks on images on any page, and when the extension is active, intercepts the default context menu and locates the clicked image's URL
- It reads the current Google search query from the search box (or the URL's `q` parameter) and messages the background script
- `background.js` checks Chrome's download list for an earlier save of the same image address (for inline `data:` thumbnails the address is the image itself) and answers with a duplicate notice if there is one. Otherwise it downloads via the `chrome.downloads` API and puts the browser's suggested name into the class folder (manual settings take priority, otherwise the search query)
- `popup.js`/`popup.html` provide the settings UI for the on/off switch, folder/file name overrides with a "Saves to" preview, and the **Analyze Dataset** button
- `analyze.html`/`analyze.js` find the download folder from the extension's downloads and read the class folders through `file://` URLs
- `train_prompt.js` builds the training prompt from the options and the report (`test_train_prompt.js` tests it with `node --test`)

## Permissions

- `downloads` — to save images directly without a save dialog
- `storage` — to persist settings

## License

[MIT](LICENSE)
