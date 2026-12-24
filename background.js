function updateBadge(on) {
    chrome.action.setBadgeText({ text: on ? 'ON' : 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: on ? '#C24400' : '#FFFFFF' });
    chrome.action.setBadgeTextColor({ color: on ? '#FFFFFF' : '#C24400' });
}
const restoreBadge = () => chrome.storage.local.get('isActive', (res) => updateBadge(!!res.isActive));
// Off on first install. Only when no choice is stored yet: Chrome reports "install" again for
// extensions loaded with --load-extension on every launch, and that must not switch the user's choice off
chrome.runtime.onInstalled.addListener(async () => {
    const { isActive } = await chrome.storage.local.get('isActive');
    if (isActive === undefined) await chrome.storage.local.set({ isActive: false });
    await chrome.storage.local.remove(['counters', 'resetAt']); // left over from the old numbering
    restoreBadge();
});
chrome.runtime.onStartup.addListener(restoreBadge);
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isActive) updateBadge(!!changes.isActive.newValue);
});

// Chrome rejects these characters in file names, and "/" would nest folders inside a class
const safeName = (s) => s.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^[._\s]+|[._\s]+$/g, '');
// Class labels from the search query: lowercase, whitespace runs become "_"
const label = (q) => safeName(q.toLowerCase().replace(/\s+/g, '_'));

// Downloads start one at a time, so each duplicate check sees every download started before it
let queue = Promise.resolve();
const serial = (fn) => (queue = queue.then(fn).catch(console.error));

// Class folder and custom name of each of our downloads, by address, until Chrome asks where to save it
// shortcut: lost if the service worker restarts in between (the file then lands in the download folder itself)
const pending = new Map();
// Where each started download is going ("class/file"): Chrome lists no file name until it finishes
const planned = new Map();

// Chrome proposes a name (from the address or the server, with the extension of the real type);
// it goes into the class folder, renamed to the custom name if one is set
chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
    const target = item.byExtensionId === chrome.runtime.id && pending.get(item.url);
    if (!target) return; // not ours: Chrome's own choice
    pending.delete(item.url);
    target.named();
    const proposed = item.filename.split(/[\\/]/).pop();
    const dot = proposed.lastIndexOf('.');
    const name = target.fileName ? target.fileName + (dot > 0 ? proposed.slice(dot) : '') : proposed;
    planned.set(item.url, `${target.folder}/${name}`);
    // uniquify: Chrome adds " (1)", " (2)" … when the name is already taken
    suggest({ filename: `${target.folder}/${name}`, conflictAction: 'uniquify' });
});

// A server can answer with an error page instead of the image: delete it so the dataset holds only images
chrome.downloads.onChanged.addListener(async ({ id, state }) => {
    if (state?.current !== 'complete') return;
    const [item] = await chrome.downloads.search({ id });
    if (item && item.byExtensionId === chrome.runtime.id && (!item.fileSize || /^text\//.test(item.mime || ''))) {
        try {
            await chrome.downloads.removeFile(id);
            await chrome.downloads.erase({ id });
        } catch (e) { console.error(e); }
    }
});

// Path ("class/file") of an earlier save of the same image address that is still listed, or null.
// data: thumbnails carry the image itself in the address, so for them this compares content.
// shortcut: Chrome keeps exists: true after the user deletes a file by hand, so that still warns (Save anyway
// saves it); check the disk from an offscreen page if this gets in the way
async function earlierCopy(url) {
    const [copy] = (await chrome.downloads.search({ url, orderBy: ['-startTime'] }))
        .filter(d => d.byExtensionId === chrome.runtime.id && d.state !== 'interrupted' && d.exists !== false);
    if (!copy) return null;
    return copy.filename ? copy.filename.split(/[\\/]/).slice(-2).join('/') : planned.get(url) || 'a download in progress';
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action !== 'downloadImage') return;
    serial(async () => {
        const res = await chrome.storage.local.get(['folderName', 'fileName']);
        // Class folder: the manual one, else the search query
        const folder = safeName(res.folderName || '') || label(request.query || '') || 'unsorted';

        // Already saved? Tell the page instead of downloading, unless the user chose "Save anyway"
        if (!request.force) {
            const copy = await earlierCopy(request.url);
            if (copy) return sendResponse({ duplicate: copy, sameClass: !copy.includes('/') || copy.startsWith(folder + '/') });
        }

        const named = new Promise(r => pending.set(request.url, { folder, fileName: safeName(res.fileName || ''), named: r }));
        const id = await new Promise(r => chrome.downloads.download({ url: request.url, saveAs: false }, r));
        if (id === undefined) {
            pending.delete(request.url);
            return sendResponse({ failed: true });
        }
        // Wait until Chrome has named it, so the next click's duplicate check can say where it went
        await Promise.race([named, new Promise(r => setTimeout(r, 2000))]);
        sendResponse({ started: true });
    });
    return true; // the answer comes after the duplicate check
});
