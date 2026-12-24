// End-to-end test of Analyze Dataset with the real extension loaded in Chromium:
// images are downloaded by right-clicking on a fake search page, then counted on
// analyze.html, which reads the class folders from disk. Run with `npm test`
// (or `npm run test:headed` to watch). Covers tests.md S2, S3, S4, S18, S28, S29, S30.

import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { launchExtension, filesIn, makePng } from './extension.mjs';

test.describe.configure({ mode: 'serial' });

let env;
let report; // the analyze.html tab, shared by the tests below

test.beforeAll(async () => {
    env = await launchExtension();
});

test.afterAll(async () => {
    await env?.close();
});

const dl = (...parts) => path.join(env.downloadsDir, ...parts);

async function openPopup() {
    const popup = await env.context.newPage();
    await popup.goto(env.extUrl('popup.html'));
    return popup;
}

// Popup → Analyze Dataset, which opens the report in a new tab.
async function openReport() {
    const popup = await openPopup();
    const [page] = await Promise.all([env.context.waitForEvent('page'), popup.locator('#analyzeBtn').click()]);
    await popup.close();
    await page.waitForLoadState();
    expect(page.url()).toBe(env.extUrl('analyze.html'));
    return page;
}

// Right-click `count` results on the search page for `query`, waiting for each file.
async function downloadFromSearch(query, count, folder = query.trim().toLowerCase().replace(/\s+/g, '_')) {
    const page = await env.context.newPage();
    await page.goto(`${env.siteUrl}/search?q=${encodeURIComponent(query)}&n=${count}`);
    const before = filesIn(dl(folder)).length;
    for (let i = 0; i < count; i++) {
        await page.locator(`#img${i}`).click({ button: 'right' });
        await expect.poll(() => filesIn(dl(folder)).length, { message: `file ${i + 1} of "${query}" saved` }).toBe(before + i + 1);
    }
    await page.close();
}

function readTable(page) {
    return page.$$eval('#rows tr', (rows) => rows.map((tr) => [tr.cells[0].textContent, Number(tr.cells[1].textContent), tr.cells[2].textContent]));
}

test('report shows "No images yet" before anything is downloaded', async () => {
    const page = await env.context.newPage();
    await page.goto(env.extUrl('analyze.html'));
    await expect(page.locator('#summary')).toHaveText('No images yet');
    await expect(page.locator('#stats')).toContainText('Turn the downloader on');
    await expect(page.locator('#table')).toBeHidden();
    await expect(page.locator('#train')).toBeHidden();
    await page.close();
});

test('S2: clicking the switch label turns the downloader on and saves it', async () => {
    const popup = await openPopup();
    await expect(popup.locator('#isActive')).not.toBeChecked();
    await popup.getByText('Download on right-click').click();
    await expect(popup.locator('#isActive')).toBeChecked();
    await expect(popup.locator('#status')).toHaveText('Downloader ON · saved');
    await expect(popup.locator('#stateText')).toHaveText('On: right-click an image to save it');
    await popup.close();
});

test('S3, S4: right-click saves into one folder per search, with the browser\'s file names', async () => {
    await downloadFromSearch('golden retriever', 5);
    await downloadFromSearch('cat', 3);
    await downloadFromSearch('Zebra', 1); // folder is lowercased

    expect(filesIn(dl('golden_retriever'))).toEqual([0, 1, 2, 3, 4].map((i) => `golden-retriever-${i}.png`));
    expect(filesIn(dl('cat'))).toEqual(['cat-0.png', 'cat-1.png', 'cat-2.png']);
    expect(filesIn(dl('zebra'))).toEqual(['zebra-0.png']);
});

test('S18: without file access the report says how to turn it on', async () => {
    await env.setFileAccess(false);
    const page = await openReport();
    await expect(page.locator('#error')).toContainText('Allow access to file URLs');
    await expect(page.locator('#error')).toContainText('Chrome Web Store');
    await expect(page.locator('#summary')).toBeHidden();
    await expect(page.locator('#folder')).toHaveText(`Download folder: ${env.downloadsDir}`);
    await page.close();
});

test('S18: with file access the report counts every class from disk', async () => {
    await env.setFileAccess(true); // reloads the extension
    report = await openReport();

    await expect(report.locator('#folder')).toHaveText(`Download folder: ${env.downloadsDir}`);
    await expect(report.locator('#summary')).toHaveText('3 classes, 9 images');
    expect(await readTable(report)).toEqual([
        ['golden_retriever', 5, '55.6%'],
        ['cat', 3, '33.3%'],
        ['zebra', 1, '11.1%'],
    ]);
    await expect(report.locator('#stats')).toHaveText('min 1 · max 5 · mean 3.0 · imbalance (max/min) 5.0x');
    for (const id of ['#error', '#dups', '#broken', '#shared']) await expect(report.locator(id)).toBeHidden();
});

test('S28, S29: training prompt lists the dataset; Copy prompt and suggestions work', async () => {
    await expect(report.locator('#train')).toBeVisible();
    const prompt = report.locator('#promptText');
    await expect(prompt).toHaveValue(/golden_retriever \(5\), cat \(3\), zebra \(1\)/);
    await expect(prompt).toHaveValue(/3 classes, 9 images/);
    expect(await prompt.inputValue()).toContain(env.downloadsDir);
    await expect(prompt).not.toHaveValue(/## Suggestions to improve the dataset/);

    await report.evaluate(() => {
        navigator.clipboard.writeText = async (text) => { window.__copied = text; };
    });
    await report.locator('#copyBtn').click();
    await expect(report.locator('#copyStatus')).toHaveText('Copied. Paste it into your coding agent.');
    expect(await report.evaluate(() => window.__copied)).toBe(await prompt.inputValue());

    await report.locator('#opt-suggestions').check();
    await expect(prompt).toHaveValue(/## Suggestions to improve the dataset[\s\S]*zebra/);
    await report.locator('#opt-suggestions').uncheck();
    await expect(prompt).not.toHaveValue(/## Suggestions to improve the dataset/);
});

test('S18: Refresh picks up changes on disk (own, duplicate, broken, shared, deleted, unrelated)', async () => {
    fs.writeFileSync(dl('cat', 'my-own-cat.png'), makePng('my own cat')); // own image: counted
    fs.copyFileSync(dl('cat', 'cat-0.png'), dl('cat', 'cat-0 copy.png')); // same content: counted once
    fs.writeFileSync(dl('zebra', 'fake.jpg'), '<html>blocked</html>'); // not an image: listed, not counted
    fs.copyFileSync(dl('golden_retriever', 'golden-retriever-0.png'), dl('zebra', 'golden-retriever-0.png')); // in two classes
    fs.unlinkSync(dl('golden_retriever', 'golden-retriever-1.png')); // deleted: no longer counted
    fs.mkdirSync(dl('holiday'));
    fs.writeFileSync(dl('holiday', 'beach.png'), makePng('beach')); // not a class of this extension: ignored

    await report.locator('#refreshBtn').click();
    await expect(report.locator('#summary')).toHaveText('3 classes, 10 images');
    expect(await readTable(report)).toEqual([
        ['cat', 4, '40.0%'],
        ['golden_retriever', 4, '40.0%'],
        ['zebra', 2, '20.0%'],
    ]);
    await expect(report.locator('#stats')).toHaveText('min 2 · max 4 · mean 3.3 · imbalance (max/min) 2.0x');
    await expect(report.locator('#dups')).toHaveText('Duplicates (same content, counted once): 1 in cat');
    await expect(report.locator('#broken')).toHaveText('Not images (broken downloads, not counted): 1: zebra/fake.jpg');
    await expect(report.locator('#shared')).toHaveText(
        'Same image in more than one class: 1: golden_retriever/golden-retriever-0.png = zebra/golden-retriever-0.png'
    );
});

test('S18: a new download shows up after Refresh as a new class', async () => {
    await downloadFromSearch('red apple', 1);
    await report.locator('#refreshBtn').click();
    await expect(report.locator('#summary')).toHaveText('4 classes, 11 images');
    expect(await readTable(report)).toEqual([
        ['cat', 4, '36.4%'],
        ['golden_retriever', 4, '36.4%'],
        ['zebra', 2, '18.2%'],
        ['red_apple', 1, '9.1%'],
    ]);
    await expect(report.locator('#promptText')).toHaveValue(/red_apple \(1\)/);
});

// Right-click the first result on `url` and tell whether the page's own right-click was left alone.
async function rightClickOn(url) {
    const page = await env.context.newPage();
    await page.goto(url);
    // The extension stops the event before it gets here
    await page.evaluate(() => addEventListener('contextmenu', (e) => { window.normalMenu = !e.defaultPrevented; }));
    await page.locator('#img0').click({ button: 'right' });
    await page.waitForTimeout(1000); // time for a download that should not happen
    const normal = await page.evaluate(() => window.normalMenu === true);
    await page.close();
    return normal;
}

test('S30: works on a Google country domain', async () => {
    expect(await rightClickOn('https://www.google.com.tr/search?q=lale&n=1')).toBe(false);
    await expect.poll(() => filesIn(dl('lale'))).toEqual(['lale-0.png']);
});

test('S30: other sites keep their normal right-click and nothing is saved', async () => {
    const before = filesIn(env.downloadsDir);
    expect(await rightClickOn('https://www.example.com/search?q=walrus&n=1')).toBe(true);
    expect(filesIn(env.downloadsDir)).toEqual(before);
});
