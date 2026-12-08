import { test, expect } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { unzipSync } from 'fflate';
import { readFile } from 'node:fs/promises';
import { tools } from '../../src/catalog.js';

async function open(page, path) {
  await page.goto(path, { waitUntil: 'load' });
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => document.fonts.ready);
}
async function download(page) {
  const event = page.waitForEvent('download');
  await page.locator('#download').click();
  const d = await event;
  return { name: d.suggestedFilename(), bytes: await readFile(await d.path()) };
}
async function fixturePdf(name, labeledPages) {
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const [label, w] of labeledPages) {
    const page = pdf.addPage([w, 400]);
    page.drawText(label, { x: 20, y: 350, font, size: 18 });
  }
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) };
}
async function widths(bytes) {
  return (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth());
}

for (const item of tools) {
  test(
    item.slug + ' runs and downloads an example in both languages without data requests',
    async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      for (const lang of ['', 'en/']) {
        await open(page, lang + 'tools/' + item.slug + '/');
        const traffic = [];
        const listener = (r) => {
          if (
            /^https?:/i.test(r.url()) &&
            (r.method() !== 'GET' ||
              ['fetch', 'xhr', 'websocket', 'eventsource', 'ping'].includes(r.resourceType()))
          )
            traffic.push(r.url());
        };
        page.on('request', listener);
        await page.locator('#example').click();
        await expect(page.locator('#result')).toBeVisible();
        expect((await download(page)).bytes.length).toBeGreaterThan(0);
        await page.locator('#clear').click();
        await expect(page.locator('#download')).toBeHidden();
        await expect(page.locator('#empty-result')).toBeVisible();
        page.removeListener('request', listener);
        expect(traffic).toEqual([]);
      }
      expect(errors).toEqual([]);
    },
  );
}

test('directory works without JS, has direct localized routes and a canonical URL', async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false }),
    page = await ctx.newPage();
  await page.goto(new URL('en/', baseURL).href);
  await expect(page.locator('[data-card]')).toHaveCount(tools.length);
  await page.locator('[data-card][href*="bibtex-formatter"]').click();
  await expect(page.locator('h1')).toHaveText('BibTeX formatter');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/en\/tools\/bibtex-formatter\/$/,
  );
  await page.locator('header .lang').click();
  await expect(page.locator('h1')).toHaveText('BibTeX 整理');
  await ctx.close();
});
test('category, multilingual search and mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  await page.locator('[data-filter=pdf]').click();
  await expect(page.locator('[data-card]:visible')).toHaveCount(3);
  await page.locator('[data-filter=all]').click();
  await page.locator('#search').fill('bibtex');
  await expect(page.locator('[data-card]:visible')).toHaveCount(1);
  await page.locator('#search').fill('absent term');
  await expect(page.locator('#no-tools')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('a real file can be reordered, removed and merged; switching input hides stale results', async ({
  page,
}, info) => {
  await open(page, 'en/tools/merge-pdf/');
  const a = await fixturePdf('Manuscript.pdf', [
    ['Manuscript', 301],
    ['Methods', 302],
  ]);
  const b = await fixturePdf('Appendix.pdf', [['Appendix', 407]]);
  await page.locator('#file-picker').setInputFiles([a, b]);
  await page.getByRole('button', { name: 'Move up Appendix.pdf' }).click();
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  const d = await download(page);
  expect(await widths(d.bytes)).toEqual([407, 301, 302]);
  await info.attach('merged.pdf', { body: d.bytes, contentType: 'application/pdf' });
  await page.getByRole('button', { name: 'Remove Manuscript.pdf' }).click();
  await expect(page.locator('#result')).toBeHidden();
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('at least two');
});
test('page ranges recover from errors and export separate ordered PDFs including a repeat', async ({
  page,
}) => {
  await open(page, 'en/tools/split-pdf/');
  await page.locator('#file-picker').setInputFiles(
    await fixturePdf('Three.pdf', [
      ['One', 201],
      ['Two', 207],
      ['Three', 212],
    ]),
  );
  await page.locator('#pages').fill('4');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('Out-of-range');
  await page.locator('#pages').fill('3,1,3');
  await page.locator('#mode').selectOption('zip');
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  const parts = unzipSync((await download(page)).bytes);
  expect(Object.keys(parts)).toEqual(['0001-page-3.pdf', '0002-page-1.pdf', '0003-page-3.pdf']);
  expect(await Promise.all(Object.values(parts).map(widths))).toEqual([[212], [201], [212]]);
});
test('image files produce a plate with embedded density, a JPEG at the requested scale and a PDF sized to the images', async ({
  page,
}, info) => {
  const map = new URL('../../examples/transect-map.png', import.meta.url),
    profile = new URL('../../examples/transect-profile.png', import.meta.url);
  const files = await Promise.all(
    [map, profile].map(async (u) => ({
      name: u.pathname.split('/').pop(),
      mimeType: 'image/png',
      buffer: await readFile(u),
    })),
  );
  await open(page, 'en/tools/figure-plate/');
  await page.locator('#file-picker').setInputFiles(files);
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  const png = (await download(page)).bytes;
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2126, 794]);
  expect(png.readUInt32BE(png.indexOf('pHYs') + 4)).toEqual(11811);
  await info.attach('plate.png', { body: png, contentType: 'image/png' });
  await page.locator('#width').fill('-1');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('Check the value');
  await open(page, 'en/tools/image-converter/');
  await page.locator('#file-picker').setInputFiles(files[0]);
  await page.locator('#edge').fill('300');
  await page.locator('#run').click();
  await expect(page.locator('#detail')).toContainText('300 × 195 px');
  const jpg = await download(page);
  expect(jpg.bytes[0]).toBe(255);
  expect(jpg.bytes[1]).toBe(216);
  await open(page, 'en/tools/images-to-pdf/');
  await page.locator('#file-picker').setInputFiles(files);
  await page.locator('#paper').selectOption('image');
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  const pdf = (await download(page)).bytes;
  expect((await PDFDocument.load(pdf)).getPages().map((p) => p.getSize())).toEqual([
    { width: 810, height: 526.5 },
    { width: 810, height: 526.5 },
  ]);
  await info.attach('images.pdf', { body: pdf, contentType: 'application/pdf' });
});
test('local text file import, malformed input recovery, output and storage while offline', async ({
  page,
  context,
}) => {
  await open(page, 'en/tools/csv-json/');
  await context.setOffline(true);
  const requests = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url());
  });
  await page
    .locator('#text-file')
    .setInputFiles({
      name: 'private-fixture.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('id,note\n001,"a,b"'),
    });
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  expect(JSON.parse((await download(page)).bytes.toString())).toEqual([{ id: '001', note: 'a,b' }]);
  await page.locator('#source').fill('id,id\n1,2');
  await expect(page.locator('#result')).toBeHidden();
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText('unique');
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, location.search])).toEqual([
    0,
    0,
    '',
  ]);
  expect(requests).toEqual([]);
});
test('an already-open media tool generates its example and accepts more images offline', async ({
  page,
  context,
}) => {
  await open(page, 'tools/figure-plate/');
  await context.setOffline(true);
  await page.locator('#example').click();
  await expect(page.locator('#result')).toBeVisible();
  await page
    .locator('#file-picker')
    .setInputFiles({
      name: 'extra.png',
      mimeType: 'image/png',
      buffer: await readFile(new URL('../../examples/transect-profile.png', import.meta.url)),
    });
  await page.locator('#columns').selectOption('1');
  await page.locator('#run').click();
  await expect(page.locator('#result')).toBeVisible();
  const png = (await download(page)).bytes;
  expect(png.readUInt32BE(20)).toBeGreaterThan(png.readUInt32BE(16));
});
test('wrong file type is explained and a subsequent valid import works', async ({ page }) => {
  await open(page, 'en/tools/image-converter/');
  await page
    .locator('#file-picker')
    .setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('plain text') });
  await expect(page.locator('#status')).toContainText('Unrecognized');
  await expect(page.locator('#file-list li')).toHaveCount(0);
  await page.locator('#example').click();
  await expect(page.locator('#preview img')).toBeVisible();
});
