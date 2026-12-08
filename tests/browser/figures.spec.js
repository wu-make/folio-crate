import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import Papa from 'papaparse';
import { readFigureInfo } from '../../src/core/preflight.js';

async function bytes(page) {
  const pending = page.waitForEvent('download');
  await page.locator('#download').click();
  const file = await pending;
  return { name: file.suggestedFilename(), data: await readFile(await file.path()) };
}

test('the offline preflight demo reports a pixel deficit and downloads the same numbers', async ({
  page,
  context,
}) => {
  await page.goto('en/tools/figure-dpi-checker/');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await context.setOffline(true);
  await page.locator('#example').click();
  await expect(page.locator('[data-fit=pass]')).toContainText('322.7 PPI');
  await expect(page.locator('[data-fit=short]')).toContainText('Short by 304 px');
  const csv = await bytes(page);
  const records = Papa.parse(csv.data.toString(), { header: true }).data;
  expect(records.map((r) => [r.width_px, r.required_width_px, r.status])).toEqual([
    ['1080', '1004', 'pass'],
    ['700', '1004', 'short'],
  ]);
  await page.locator('#width').fill('59');
  await expect(page.locator('#download')).toBeHidden();
  await page.locator('#run').click();
  await expect(page.locator('[data-fit=pass]')).toHaveCount(2);
});

test('a settings link opens an empty tool and contains only the chosen numeric and layout options', async ({
  page,
  context,
}) => {
  await page.goto('en/tools/figure-plate/?private_query=unused#unexpected=discard');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page
    .locator('#file-picker')
    .setInputFiles({
      name: 'project-secret.png',
      mimeType: 'image/png',
      buffer: await readFile(new URL('../../examples/transect-map.png', import.meta.url)),
    });
  await page.locator('#width').fill('89.5');
  await page.locator('#dpi').fill('600');
  await page.locator('#columns').selectOption('1');
  await page.locator('#format').selectOption('tiff');
  await page.locator('#share-settings').click();
  const link = new URL(await page.locator('#share-url').inputValue());
  expect(link.search).toBe('');
  expect(link.hash).toBe('#width=89.5&dpi=600&columns=1&labels=yes&format=tiff');
  const other = await context.newPage();
  await other.goto(link.href);
  await expect(other.locator('#width')).toHaveValue('89.5');
  await expect(other.locator('#dpi')).toHaveValue('600');
  await expect(other.locator('#format')).toHaveValue('tiff');
  await expect(other.locator('#file-list li')).toHaveCount(0);
  await expect(other.locator('#result')).toBeHidden();
  await other.locator('nav .lang').click();
  await expect(other.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(other.locator('#width')).toHaveValue('89.5');
  await expect(other.locator('#format')).toHaveValue('tiff');
  await expect(other.locator('#file-list li')).toHaveCount(0);
  await other.goto(other.url().split('#')[0] + '#width=9000&dpi=0&format=unsafe&extra=abc');
  await expect(other.locator('#width')).toHaveValue('180');
  await expect(other.locator('#format')).toHaveValue('png');
  await expect(other.locator('nav .lang')).not.toHaveAttribute('href', /unsafe|extra|private_query/);
});

test('a downloaded TIFF round-trips through the checker, and the layout warns about source upscaling', async ({
  page,
}) => {
  await page.goto('en/tools/figure-plate/?example=1#format=tiff');
  await expect(page.locator('#preview canvas')).toBeVisible();
  const out = await bytes(page);
  expect(out.name).toBe('figure-plate.tif');
  const info = await readFigureInfo(out.data);
  expect([info.width, info.height, info.stored.x, info.stored.y]).toEqual([2126, 794, 300, 300]);
  await page.locator('#columns').selectOption('1');
  await page.locator('#run').click();
  await expect(page.locator('.plate-notes')).toContainText('will be enlarged');
  await page.goto('en/tools/figure-dpi-checker/#width=180&dpi=300');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.locator('#file-picker').setInputFiles([
    { name: 'reviewed.tif', mimeType: 'image/tiff', buffer: out.data },
    { name: 'broken.tiff', mimeType: 'image/tiff', buffer: Buffer.from('truncated') },
  ]);
  await page.locator('#run').click();
  await expect(page.locator('[data-fit=pass]')).toContainText('2126 × 794');
  await expect(page.locator('[data-fit=unreadable]')).toContainText('broken.tiff');
  await expect(page.locator('#result .result-star')).toHaveAttribute(
    'href',
    'https://github.com/wu-make/folio-crate',
  );
});
