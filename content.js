let isActive = false;

chrome.storage.local.get(['isActive'], (res) => { isActive = !!res.isActive; });
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isActive) isActive = changes.isActive.newValue;
});

function getGoogleSearchQuery() {
    // 1. The URL's q is the search the visible results came from; the box may hold a new, unsubmitted search
    const fromUrl = new URLSearchParams(window.location.search).get('q');
    if (fromUrl && fromUrl.trim()) return fromUrl.trim();
    // 2. Fallback: the search box (Google uses a textarea, most other sites an input)
    const searchInput = document.querySelector('[name="q"]');
    return searchInput && searchInput.value ? searchInput.value.trim() : '';
}

function findImageUrl(event) {
    const element = event.target;
    const img = element.tagName.toLowerCase() === 'img' ? element
        // Google lays overlays on top of results: take the image under the cursor, not any image nearby
        : document.elementsFromPoint(event.clientX, event.clientY).find(el => el.tagName.toLowerCase() === 'img');
    // An image that hasn't loaded is a 1x1 placeholder on Google: saving it would add a fake instance
    return img && img.src && img.complete && img.naturalWidth > 1 ? img.src : null;
}

document.addEventListener('contextmenu', (event) => {
    // chrome.runtime.id is gone in tabs opened before the extension was (re)loaded; leave the menu alone there
    if (!isActive || !chrome.runtime?.id) return;

    const imageUrl = findImageUrl(event);
    if (imageUrl) {
        event.preventDefault();
        event.stopPropagation();

        // Get the search query (e.g., "golden retriever")
        const searchQuery = getGoogleSearchQuery();

        const send = (force) => chrome.runtime.sendMessage(
            { action: 'downloadImage', url: imageUrl, query: searchQuery, force },
            (res) => {
                if (chrome.runtime.lastError || !res) return;
                if (res.duplicate) warnDuplicate(res.duplicate, res.sameClass, () => send(true));
            });
        send(false);
    }
}, true);

// Notice in the page's corner; a shadow root keeps the page's styles out of it
function warnDuplicate(path, sameClass, saveAnyway) {
    document.getElementById('fastimg-duplicate')?.remove();
    const host = document.createElement('div');
    host.id = 'fastimg-duplicate';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
        .box { position: fixed; right: 20px; bottom: 20px; z-index: 2147483647; width: min(380px, calc(100vw - 40px));
            display: grid; grid-template-columns: 1fr auto auto; gap: 10px; align-items: center;
            padding: 12px 12px 12px 16px; border-radius: 10px; border-left: 5px solid #C77A00;
            background: #FFF5DE; color: #1D2733; box-shadow: 0 6px 24px rgba(29,39,51,.22);
            font: 13px/1.45 system-ui, "Segoe UI", sans-serif; animation: in .18s ease-out; }
        @keyframes in { from { transform: translateY(8px); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .box { animation: none; } }
        button { font: inherit; cursor: pointer; border-radius: 6px; white-space: nowrap; }
        .save { border: 1px solid #C77A00; background: #fff; color: #7A4A00; font-weight: 600; padding: 5px 10px; }
        .save:hover { background: #FFE9BD; }
        .close { border: none; background: none; color: #5B6573; font-size: 18px; line-height: 1; padding: 4px 6px; }
        button:focus-visible { outline: 2px solid #0E6B58; outline-offset: 2px; }
    </style>
    <div class="box" role="alert"><span></span><button class="save" type="button">Save anyway</button><button class="close" type="button" aria-label="Dismiss">\u00d7</button></div>`;
    root.querySelector('span').textContent = sameClass
        ? `Duplicate: already saved as ${path}. Not downloaded again.`
        : `Duplicate: already saved in another class as ${path}. Not downloaded.`;
    root.querySelector('.save').addEventListener('click', () => { host.remove(); saveAnyway(); });
    root.querySelector('.close').addEventListener('click', () => host.remove());
    document.documentElement.append(host);
    setTimeout(() => host.remove(), 8000);
}