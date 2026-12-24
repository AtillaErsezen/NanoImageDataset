# Privacy policy: NanoImageDataset

Last updated: 24 December 2026

NanoImageDataset is a Chrome extension that saves the images you right-click into class folders on your computer. **It does not send your data to the developer or to any third party.** It has no accounts, analytics, ads or tracking, and the developer runs no server for it.

## What the extension handles

All of this is processed in your browser, on your computer.

| Data | When | Why |
|---|---|---|
| Address of the image you right-click | Only while the extension is on | To download the image and check whether you already saved it |
| Search text, from the page address (`q`) or the page's search box | Only when you right-click an image while the extension is on | To name the class folder |
| Chrome's download list | When you save an image or open **Analyze Dataset** | To find duplicates and the images this extension saved. Entries from other downloads are ignored |
| Files in your class folders | Only when you open or refresh **Analyze Dataset**, and only if you allow access to file URLs | To count images and find duplicates and broken files |
| Your settings: on/off, class folder, file name and training options | When you change them | To remember your choices |

From version 1.4, the extension's script loads only on Google search pages (`www.google.com/search` and the same page on Google's country domains) and does not run on any other website. In version 1.3 and earlier, it loads on every page you open, so that right-click saving can work there. In every version, while the extension is off, it does not read the search text or image addresses. It does not record the pages you visit.

## What is stored, and where

- **Settings** are kept in Chrome's local extension storage on your computer. They are not synced. Chrome deletes them when you remove the extension.
- **Images** are saved in your Chrome download folder. The folder names come from your searches. Chrome also lists the downloads in its own download history. Both stay until you delete them, even if you remove the extension.

If a download turns out to be empty or an error page instead of an image, the extension deletes that file and its entry in the download list.

## Network requests

When you save an image, Chrome requests it from the website that hosts it, as with any download. That website can see the request, under its own privacy policy. The extension makes no other network requests.

## The training prompt

The analysis page can build a text prompt with your class names, image counts, the number of duplicate, broken and shared files, and your download folder path. It leaves your browser only if you copy it and paste it somewhere yourself.

## Permissions

- **`downloads`**: save images, find duplicates and find the images this extension saved.
- **`storage`**: remember your settings.
- **Access to websites** (from version 1.4, only Google search pages): detect the image you right-click and read the search text.
- **Access to files** (`file:///*`; works only if you turn on **Allow access to file URLs** in Chrome): read your class folders for **Analyze Dataset**.

## Limited use

The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements. Your data is not sold, not used for advertising or credit decisions, and not read by the developer.

## Changes and contact

Changes to this policy are published on this page with a new date. For questions, [open an issue on GitHub](https://github.com/AtillaErsezen/NanoImageDataset/issues). Issues are public, so don't include private information.
