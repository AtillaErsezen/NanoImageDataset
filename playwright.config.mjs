import { defineConfig } from '@playwright/test';

// The tests launch their own Chromium with the unpacked extension loaded
// (see tests/e2e/extension.mjs), so no browser projects are configured here.
export default defineConfig({
    testDir: 'tests/e2e',
    timeout: 60_000,
    expect: { timeout: 10_000 },
    fullyParallel: false,
    workers: 1,
    retries: 0,
    reporter: [['list']],
});
