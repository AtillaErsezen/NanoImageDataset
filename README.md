# NanoImageDataset

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

<p align="center">
  <a href="https://github.com/AtillaErsezen/NanoImageDataset/blob/main/assets/demo.mp4"><img src="https://raw.githubusercontent.com/AtillaErsezen/NanoImageDataset/main/assets/demo.jpg" alt="Watch the demo video" width="720"></a>
  <br><sub>▶ Click to watch the 20s demo</sub>
</p>

NanoImageDataset is a Chrome extension for building image classification datasets from Google Images. Turn it on and right-click an image. The image downloads at once into a folder named after your search, and Chrome shows no save dialog.

## Why

Saving images by hand means right-click, "Save image as", pick a folder, rename, for every image. That gets slow when you need hundreds of labeled examples. With this extension, one right-click on Google Images puts the image in its class folder, and the folders are ready for a classifier.

## Features

- One right-click saves an image. You get no context menu and no save dialog.
- The class folder is named after your Google search: lowercase, with underscores for spaces and for characters that file names can't hold. The extension reads the search from the address bar, or from the search box if the address has none, so the name matches the results on screen.
- Each image keeps the name and file type the browser gives it. If the name is taken, the browser adds ` (1)`, ` (2)` and so on, so nothing gets overwritten.
- If you right-click an image you already saved, nothing downloads. A notice at the bottom of the page tells you where the image is (this class or another one) and has a **Save anyway** button.
- Thumbnails that haven't loaded yet are skipped and the normal menu shows, so empty images stay out of the dataset.
- In the popup you can set your own class folder, file name or both. The popup shows where the next image will go.
- The analysis page gives you a prompt for a coding agent. The agent writes a Python script that downloads a YOLO model and trains it on your dataset. You choose the model, the task, the split and where the script runs.
- The extension is off after you install it. Turn it on when you need it. The badge shows ON or OFF, and Chrome keeps your choice after a restart or reload.

## Installation

1. Clone or download this repository.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this project folder.
5. Refresh the tabs that were open before. Chrome adds the extension only to pages that load after it. Do this again each time you reload the extension.

## Usage

1. Click the extension icon. Turn on **Download on right-click** (it is off at the start). If right-click does not download, refresh the page. The popup also tells you this.
2. If you want, set a **Class folder** or a **File name**. Leave the folder empty to use your search as the name. Leave the file name empty to keep the name of each image. Each change saves itself and the popup shows "saved". There is no Save button. Close the popup when you are done.
3. Go to [Google Images](https://images.google.com) and search for a class, for example `golden retriever`. Right-click a result to download it.
4. If you right-click an image that you saved before, a notice tells you and the image does not download again. Click **Save anyway** to get a second copy. Chrome keeps a file in its list after you delete it by hand, so the notice can show for that file too. **Save anyway** saves it.
5. Click **Analyze Dataset** to see the image count for each class (see below).

Images go to `<folder>/<file name>` inside Chrome's download location (`chrome://settings/downloads`). The extension can only choose a subfolder there, not any path. To use a different download folder, change it in the browser settings. In the same place, turn off **Ask where to save each file**. If you do not, Chrome asks on every download.

## Analyze your dataset

Click **Analyze Dataset** in the popup. A new tab opens and counts your dataset. It finds your download folder from the images this extension saved, then reads the class folders from disk, including images you added yourself.

For each class you get the image count and its share, with a bar, plus the min, max, mean and imbalance ratio. A file counts as an image only if its content is an image, and identical files count once. The page also lists duplicates, broken downloads (files with an image name that are not images) and images that are in more than one class. Click **Refresh** after you download more. The counting happens in your browser and nothing is uploaded.

To read the folder, the extension needs **Allow access to file URLs**. Chrome turns this on for extensions loaded with **Load unpacked**, but leaves it **off** for extensions installed from the Chrome Web Store. To turn it on, open `chrome://extensions`, click **Details** on NanoImageDataset and switch on **Allow access to file URLs**. Then click **Refresh** on the analysis page, or open it again if it closed. Downloading images works without this. The page ignores other folders in your download folder. If a download turns out to be an error page and not an image, the extension deletes it at once, so it never gets into the dataset.

`analyze_dataset.py` gives the same report from the command line. It needs only Python 3.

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

Give it the folder that holds your class folders. Each subfolder with at least one image counts as a class, so unrelated downloads in the same folder show up too. To keep them apart, set Chrome's download location to a folder for your dataset only. The script counts the files on disk, so images you deleted are not counted. Delete the broken files it lists, and decide which class each shared image belongs to.

## Train a YOLO model

The **Train a YOLO model** section is under the report on the analysis page. It shows when the dataset has at least one class.

1. Select the options:
   - **Model**: **Latest** (the default) tells the agent to use the newest Ultralytics YOLO with pretrained weights, which was YOLO26 in December 2026. You can also select YOLO26, YOLO11 or YOLOv8.
   - **Model size**: nano (the default) up to extra large. A larger model is more accurate but slower.
   - **Task**: classification (the default), object detection or instance segmentation. Classification uses the class folders as they are. For detection and segmentation, the script makes the boxes or masks itself with the open-vocabulary YOLOE model. Check these labels in the `label_check` folder before you trust the results.
   - **Split**: train / validation / test (70 / 15 / 15 or 80 / 10 / 10), or train / test only (80 / 20 or 70 / 30). With no validation split, the script validates on the test split, so the test score is not independent.
   - **Runs on**: a Kaggle notebook, Google Colab, or your computer with an NVIDIA GPU, an Apple Silicon Mac or only a CPU.
   - **Include improvement suggestions** (off by default): adds a section at the end of the prompt on making the dataset fit the task better. It covers augmentation, padding images to a square, extra copies with noise or blur, and balancing small classes. These only change the training images, so the test score stays honest. The agent also ends its answer with what you should still do yourself, such as collecting more images for the classes it names.
2. Click **Copy prompt**.
3. Paste the prompt into a coding agent, for example Claude, ChatGPT or Copilot.

The prompt includes your class names, the image count for each class and your download folder. It tells the script to skip broken files and duplicates and to split each class separately. The page remembers your options.

## How it works

- `content.js` runs only on Google search pages (`https://www.google.com/search` and Google's country domains) and listens for right-clicks on images there. On every other site, right-click works as usual. When the extension is on, it stops the normal context menu and finds the URL of the image you clicked.
- It reads the Google search from the URL's `q` parameter, or from the search box if the URL has none, and sends it to the background script.
- `background.js` looks in Chrome's download list for an earlier save of the same image address. For inline `data:` thumbnails, the address is the image itself. If it finds one, it sends back a duplicate notice. If not, it downloads the image with the `chrome.downloads` API and puts the browser's suggested name in the class folder. Your own folder and file name come first, then the search.
- `popup.js` and `popup.html` are the settings: the on/off switch, the folder and file name fields with the "Saves to" preview, and the **Analyze Dataset** button.
- `analyze.html` and `analyze.js` find the download folder from the extension's downloads and read the class folders through `file://` URLs.
- `train_prompt.js` builds the training prompt from the options and the report. `test_train_prompt.js` tests it with `node --test`.
- `tests/e2e/` holds the end-to-end test. It starts Chromium with the extension loaded, right-clicks images on a local test page, and checks **Analyze Dataset** against the files on disk.

## Privacy

The extension sends nothing to the developer or to third parties. See the [privacy policy](PRIVACY.md).

## Run the tests

You don't need any of this to use the extension. To run the end-to-end test, install the test tools once, then run it:

```bash
npm install
npx playwright install chromium
npm test
```

`npm run test:headed` shows the browser while it runs. [tests.md](tests.md) has the full list of checks to run before a push.

## Permissions

- `downloads`: saves images without a save dialog.
- `storage`: keeps your settings.
- Google search pages (`www.google.com/search` and Google's country domains): finds the image you right-click and reads your search. The extension does not run on other sites.
- `file:///*`: lets **Analyze Dataset** read your class folders. It works only if you turn on **Allow access to file URLs**.

## License

[MIT](LICENSE)
