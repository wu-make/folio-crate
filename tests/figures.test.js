import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { unzlibSync } from 'fflate';
import Papa from 'papaparse';
import { readFigureInfo, inspectFigures } from '../src/core/preflight.js';
import { assessWidth } from '../src/core/print.js';
import { encodeRgbTiff } from '../src/core/tiff.js';

const t = (_zh, en) => en;
const bytes = (path) => readFile(new URL(path, import.meta.url));
const info = async (path) => readFigureInfo(await bytes(path));

test('PNG pHYs and both simple WebP encodings keep on-disk dimensions and unknown physical density', async () => {
  const map = await info('../examples/transect-map.png');
  assert.deepEqual([map.format, map.width, map.height], ['PNG', 1080, 702]);
  assert.ok(Math.abs(map.stored.x - 180) < 0.02);
  for (const [name, w, h] of [
    ['../public/transect-profile.webp', 700, 455],
    ['fixtures/lossless.webp', 21, 10],
  ]) {
    const image = await info(name);
    assert.deepEqual(image, { format: 'WEBP', width: w, height: h, stored: null });
  }
});

test('JPEG and extended WebP apply EXIF display orientation, swapping density axes too', async () => {
  for (const name of ['fixtures/oriented.jpg', 'fixtures/meta.webp']) {
    const result = await info(name);
    assert.deepEqual([result.width, result.height], [18, 32]);
    assert.deepEqual(result.stored, { x: 240, y: 120, source: 'EXIF' });
  }
  const jpeg = await bytes('fixtures/oriented.jpg');
  // This independently written sample has JFIF 72 DPI and a first Exif IFD.
  // Remove the Exif segment to also exercise the JFIF-only interpretation.
  const start = jpeg.indexOf(Buffer.from('Exif\0\0')) - 4;
  const end = start + 2 + jpeg.readUInt16BE(start + 2);
  const jfif = await readFigureInfo(Buffer.concat([jpeg.subarray(0, start), jpeg.subarray(end)]));
  assert.deepEqual([jfif.width, jfif.height, jfif.stored], [32, 18, { x: 72, y: 72, source: 'JFIF' }]);
});

test('TIFF uses its first image, handles both byte orders and converts pixels per cm', async () => {
  const multi = await info('fixtures/tagged.tif');
  assert.deepEqual([multi.width, multi.height, multi.stored], [32, 18, { x: 300, y: 600, source: 'TIFF' }]);
  const be = await info('fixtures/big-endian.tif');
  assert.deepEqual([be.width, be.height, be.stored.x, be.stored.y], [9, 15, 203.2, 254]);
});

test('width verdict uses unrounded pixels and exposes the exact shortfall', () => {
  assert.equal(assessWidth(1003, 85, 300).missing, 1);
  assert.equal(assessWidth(1004, 85, 300).missing, 0);
  const check = assessWidth(700, 85, 300);
  assert.equal(check.required, 1004);
  assert.equal(check.missing, 304);
  assert.ok(Math.abs(check.effective - 209.176470588) < 1e-8);
  assert.ok(Math.abs(check.maxMm - 59.266666667) < 1e-8);
});

test('batch exports one CSV row per input, including unreadable and BigTIFF files', async () => {
  const files = [
    new File([await bytes('../examples/transect-map.png')], '=private,figure.png'),
    new File([await bytes('../public/transect-profile.webp')], 'preview.webp'),
    new File([Uint8Array.of(73, 73, 43, 0, 8, 0, 0, 0)], 'big.tif'),
    new File(['truncated'], 'bad.jpg'),
  ];
  const out = await inspectFigures(files, { width: 85, dpi: 300 }, t);
  const rows = Papa.parse(out.text, { header: true }).data;
  assert.deepEqual(
    rows.map((r) => r.status),
    ['pass', 'short', 'unreadable', 'unreadable'],
  );
  assert.deepEqual(
    rows.map((r) => r.error),
    ['', '', 'bigtiff', 'header'],
  );
  assert.equal(rows[0].filename, "'=private,figure.png");
  assert.equal(rows[1].missing_px, '304');
  assert.equal(rows[1].embedded_x_ppi, '');
  await assert.rejects(inspectFigures(files, { width: 0, dpi: 300 }, t));
});

test('single and multi-strip RGB TIFFs carry exact pixels and rational print density', async () => {
  for (const [width, height] of [
    [3, 2],
    [800, 275],
  ]) {
    const rgba = Uint8Array.from({ length: width * height * 4 }, (_, i) => (i * 37 + 13) % 251);
    const blob = encodeRgbTiff(width, height, 600, (y, n) =>
      rgba.subarray(y * width * 4, (y + n) * width * 4),
    );
    const data = Buffer.from(await blob.arrayBuffer());
    const d = await readFigureInfo(data);
    assert.deepEqual([d.format, d.width, d.height, d.stored.x], ['TIFF', width, height, 600]);
    const tags = new Map();
    for (let i = 0; i < data.readUInt16LE(8); i++) {
      const p = 10 + i * 12,
        id = data.readUInt16LE(p),
        n = data.readUInt32LE(p + 4);
      if (id === 273 || id === 279) {
        const pos = n === 1 ? p + 8 : data.readUInt32LE(p + 8);
        tags.set(
          id,
          Array.from({ length: n }, (_, j) => data.readUInt32LE(pos + j * 4)),
        );
      }
    }
    const offsets = tags.get(273),
      counts = tags.get(279);
    assert.equal(offsets.length === 1, width === 3);
    const rgb = Buffer.concat(offsets.map((at, i) => unzlibSync(data.subarray(at, at + counts[i]))));
    assert.deepEqual(rgb, Buffer.from(rgba.filter((_, i) => i % 4 !== 3)));
  }
});
