import { mkdir, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright-core';

const out = resolve(process.argv[2] || 'screenshots');
const dist = resolve(process.argv[3] || 'dist');

const viewports = {
    desktop: { width: 1440, height: 900 },
    mobile: { width: 390, height: 844 },
};

const pages = (await readdir(dist)).filter((file) => file.endsWith('.html')).sort();

await mkdir(out, { recursive: true });

const server = await preview({ build: { outDir: dist }, preview: { port: 4173 } });
const base = server.resolvedUrls.local[0];

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });

try {
    for (const [device, viewport] of Object.entries(viewports)) {
        const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
        const page = await context.newPage();

        for (const file of pages) {
            await page.goto(new URL(file, base).href, { waitUntil: 'networkidle' });

            await page.evaluate(async () => {
                for (const img of document.images) img.loading = 'eager';
                await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => {})));
                for (const video of document.querySelectorAll('video')) {
                    video.pause();
                    video.removeAttribute('autoplay');
                    video.style.visibility = 'hidden';
                }
                await document.fonts.ready;
            });

            const shot = resolve(out, `${file.replace(/\.html$/, '')}-${device}.png`);
            await page.screenshot({ path: shot, fullPage: true });
            console.log(shot);
        }

        await context.close();
    }
} finally {
    await browser.close();
    await server.close();
}
