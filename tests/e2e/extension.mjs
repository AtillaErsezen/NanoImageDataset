// Shared helpers for the end-to-end tests: start a Chromium build with this
// extension loaded, a real download folder, and a local fake "image search" site.

import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const EXTENSION_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// ---------- Images ----------

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
}

// A valid 4×4 PNG filled with a color derived from `seed`, so every seed gives
// different file content (the analysis page counts identical files only once).
// Not 1×1: content.js skips 1-pixel images as Google's unloaded placeholders.
const PNG_SIZE = 4;
export function makePng(seed) {
    let h = 2166136261;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(PNG_SIZE, 0); // width
    ihdr.writeUInt32BE(PNG_SIZE, 4); // height
    ihdr[8] = 8; // bit depth
    ihdr[9] = 2; // RGB
    const rgb = [h & 0xff, (h >>> 8) & 0xff, (h >>> 16) & 0xff];
    const row = [0, ...Array.from({ length: PNG_SIZE }, () => rgb).flat()]; // filter byte + pixels
    const pixel = Buffer.from(Array.from({ length: PNG_SIZE }, () => row).flat());
    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk('IHDR', ihdr),
        chunk('IDAT', zlib.deflateSync(pixel)),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}

// ---------- Fake search site ----------

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A page shaped like a Google Images results page: the query in the address and in a
// search box named "q" (content.js reads both), and a grid of loaded <img> results.
// It is served over HTTPS because the extension only runs on https://www.google.<country>/search:
// launchExtension() points those names at this server.
function startSearchSite(dir) {
    const key = path.join(dir, 'key.pem'), cert = path.join(dir, 'cert.pem');
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost',
        '-keyout', key, '-out', cert], { stdio: 'ignore' });
    const server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (req, res) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/search') {
            const q = url.searchParams.get('q') || '';
            const n = Number(url.searchParams.get('n') || 10);
            const slug = encodeURIComponent(q.trim().toLowerCase().replace(/\s+/g, '-'));
            const imgs = Array.from({ length: n }, (_, i) =>
                `<div class="tile"><img id="img${i}" src="/img/${slug}-${i}.png" width="120" height="120" alt=""></div>`
            ).join('');
            res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
            res.end(`<!doctype html><title>${escapeHtml(q)} - Images</title>
<form><input name="q" value="${escapeHtml(q)}"></form>
<div style="display:flex;flex-wrap:wrap;gap:8px">${imgs}</div>`);
        } else if (url.pathname.startsWith('/img/')) {
            res.writeHead(200, { 'content-type': 'image/png' });
            res.end(makePng(url.pathname));
        } else {
            res.writeHead(404);
            res.end();
        }
    });
    return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ---------- Browser ----------

async function extensionWorker(context) {
    const [worker] = context.serviceWorkers();
    return worker || context.waitForEvent('serviceworker');
}

export async function launchExtension() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nanoimg-e2e-'));
    const profileDir = path.join(root, 'profile');
    const downloadsDir = path.join(root, 'downloads');
    fs.mkdirSync(path.join(profileDir, 'Default'), { recursive: true });
    fs.mkdirSync(downloadsDir);

    // Chrome's own download settings: save to downloadsDir, never ask.
    fs.writeFileSync(path.join(profileDir, 'Default', 'Preferences'), JSON.stringify({
        download: { default_directory: downloadsDir, prompt_for_download: false, directory_upgrade: true },
    }));

    const server = await startSearchSite(root);
    const site = `127.0.0.1:${server.address().port}`;

    // Branded Google Chrome ignores --load-extension, so use Playwright's Chromium build.
    // Restarts reuse the same profile, so settings and the download list are kept.
    async function start() {
        const context = await chromium.launchPersistentContext(profileDir, {
            channel: 'chromium',
            headless: !process.env.HEADED,
            args: [`--disable-extensions-except=${EXTENSION_DIR}`, `--load-extension=${EXTENSION_DIR}`,
                // No request reaches the real sites: these names lead to the local test server
                `--host-resolver-rules=MAP www.google.com:443 ${site}, MAP www.google.com.tr:443 ${site}, MAP www.example.com:443 ${site}`,
                '--ignore-certificate-errors'],
        });
        const extensionId = new URL((await extensionWorker(context)).url()).host;

        // Playwright normally captures downloads and renames them to random ids.
        // Hand downloads back to Chrome so the extension's folder/file names are kept.
        // This blank page holds that setting: tests leave it alone.
        const page = context.pages()[0] || (await context.newPage());
        const cdp = await context.newCDPSession(page);
        await cdp.send('Browser.setDownloadBehavior', { behavior: 'default' });
        return { context, page, extensionId };
    }

    const env = {
        ...(await start()),
        downloadsDir,
        siteUrl: 'https://www.google.com',
        extUrl: (file) => `chrome-extension://${env.extensionId}/${file}`,

        // Quit and start Chromium again on the same profile.
        async restart() {
            await env.context.close();
            Object.assign(env, await start());
        },

        // Set "Allow access to file URLs" for the extension, as a user would on
        // chrome://extensions. Extensions loaded with --load-extension start with it on,
        // and Chromium applies a change only after a restart, so this restarts it.
        async setFileAccess(on) {
            const settings = await env.context.newPage();
            await settings.goto(`chrome://extensions/?id=${env.extensionId}`);
            const toggle = settings.locator('#allow-on-file-urls');
            const isOn = () => toggle.evaluate((el) => el.checked === true);
            if ((await isOn()) === on) return settings.close();
            await toggle.click();
            await expect.poll(isOn).toBe(on);
            await env.restart();
        },

        async close() {
            await env.context.close();
            await new Promise((r) => server.close(r));
            fs.rmSync(root, { recursive: true, force: true });
        },
    };
    return env;
}

// Files (recursively) under a folder, finished downloads only.
export function filesIn(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { recursive: true })
        .filter((f) => fs.statSync(path.join(dir, f)).isFile() && !f.endsWith('.crdownload'))
        .sort();
}
