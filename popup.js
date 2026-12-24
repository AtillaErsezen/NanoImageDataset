document.addEventListener('DOMContentLoaded', () => {
    const folderInput = document.getElementById('folderName');
    const fileInput = document.getElementById('fileName');
    const activeCheckbox = document.getElementById('isActive');
    const statusDiv = document.getElementById('status');

    // 1. Load existing settings
    chrome.storage.local.get(['folderName', 'fileName', 'isActive'], (res) => {
        folderInput.value = res.folderName || '';
        fileInput.value = res.fileName || '';
        activeCheckbox.checked = !!res.isActive;
        showState();
    });

    // Where the next image goes, and what right-click does now
    const preview = document.getElementById('pathPreview');
    const showState = () => {
        document.getElementById('stateText').textContent = activeCheckbox.checked
            ? 'On: right-click an image to save it' : 'Off: right-click works as usual';
        preview.replaceChildren('Downloads/');
        const part = (value, fallback) => preview.append(value || Object.assign(document.createElement('i'), { textContent: fallback }));
        part(folderInput.value.trim(), 'search words');
        preview.append('/');
        part(fileInput.value.trim(), "image's own name"); // the browser adds the real file type
    };

    let statusTimer;
    const flash = (text, color) => {
        statusDiv.textContent = text;
        statusDiv.style.color = color;
        statusDiv.style.display = 'block';
        clearTimeout(statusTimer);
        statusTimer = setTimeout(() => statusDiv.style.display = 'none', 2000);
    };

    // 2. Every change saves itself, so there is no Save button (badge is set by background.js)
    const save = () => chrome.storage.local.set({
        folderName: folderInput.value.trim(),
        fileName: fileInput.value.trim(),
        isActive: activeCheckbox.checked
    });
    activeCheckbox.addEventListener('change', () => save().then(() => activeCheckbox.checked
        ? flash('Downloader ON · saved', '#C24400')
        : flash('Downloader OFF · saved', '#6B5E55')));
    for (const input of [activeCheckbox, folderInput, fileInput]) input.addEventListener('input', showState);
    folderInput.addEventListener('input', () => save().then(() => flash('Saved', '#C24400')));
    fileInput.addEventListener('input', () => save().then(() => flash('Saved', '#C24400')));

    // The report gets a full tab: it doesn't fit the popup
    document.getElementById('analyzeBtn').addEventListener('click', () => chrome.tabs.create({ url: 'analyze.html' }));
});