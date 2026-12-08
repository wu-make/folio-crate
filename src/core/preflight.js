import { createReader, tagFilter } from 'exifreader/core';
import { jpeg, png, tiff, webp } from 'exifreader/formats';
import {
  ImageWidth,
  ImageLength,
  Orientation,
  ResolutionUnit,
  XResolution,
  YResolution,
} from 'exifreader/tags/exif';
import Papa from 'papaparse';
import { assessWidth } from './print.js';

const reader = createReader({
  formats: [jpeg, png, tiff, webp],
  tags: [ImageWidth, ImageLength, Orientation, ResolutionUnit, XResolution, YResolution],
  tagFilter,
});
const includeTags = {
  file: ['FileType', 'Image Width', 'Image Height'],
  exif: true,
  png: ['Image Width', 'Image Height', 'Pixels Per Unit X', 'Pixels Per Unit Y', 'Pixel Units'],
  jfif: ['XResolution', 'YResolution', 'Resolution Unit'],
  riff: ['ImageWidth', 'ImageHeight'],
};
const tag = (group, key) => group?.[key]?.value;
const rational = (v) => (Array.isArray(v) && v.length === 2 ? v[0] / v[1] : v);

// Simple WebP omits the extended VP8X canvas header. Its *first* chunk then
// carries the frame dimensions, as specified in the WebP container format.
function simpleWebp(bytes) {
  if (bytes.length < 25) return [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const code = String.fromCharCode(...bytes.subarray(12, 16));
  const end = 20 + view.getUint32(16, true);
  if (end > bytes.length || end + (end % 2) > 8 + view.getUint32(4, true)) return [];
  if (code === 'VP8L' && end >= 25 && bytes[20] === 0x2f) {
    const bits = view.getUint32(21, true);
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
  }
  if (code === 'VP8 ' && end >= 30 && bytes[23] === 0x9d && bytes[24] === 1 && bytes[25] === 0x2a) {
    return [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff];
  }
  return [];
}

function density(x, y, factor, source) {
  if (!factor || ![x, y].every((n) => Number.isFinite(n) && n > 0)) return null;
  return { x: x * factor, y: y * factor, source };
}

export async function readFigureInfo(bytes) {
  const signature = String.fromCharCode(...bytes.subarray(0, 4));
  if (signature === 'II+\0' || signature === 'MM\0+') throw Error('bigtiff');
  const { file, exif, png: pngTags, jfif, riff } = await reader.load(bytes, { includeTags });
  const format = tag(file, 'FileType');
  if (!['tiff', 'jpeg', 'png', 'webp'].includes(format)) throw Error('unreadable');

  let width, height;
  if (format === 'tiff') {
    width = tag(exif, 'ImageWidth');
    height = tag(exif, 'ImageLength');
  } else if (format === 'webp') {
    width = tag(riff, 'ImageWidth');
    height = tag(riff, 'ImageHeight');
    if (!width || !height) [width, height] = simpleWebp(bytes);
  } else {
    const group = format === 'png' ? pngTags : file;
    width = tag(group, 'Image Width');
    height = tag(group, 'Image Height');
  }
  if (![width, height].every((n) => Number.isSafeInteger(n) && n > 0)) throw Error('unreadable');

  const exifUnit = tag(exif, 'ResolutionUnit') ?? 2; // TIFF defaults to inches.
  const jfifUnit = tag(jfif, 'Resolution Unit');
  const stored =
    density(
      tag(pngTags, 'Pixels Per Unit X'),
      tag(pngTags, 'Pixels Per Unit Y'),
      tag(pngTags, 'Pixel Units') === 1 && 0.0254,
      'PNG pHYs',
    ) ??
    density(
      rational(tag(exif, 'XResolution')),
      rational(tag(exif, 'YResolution')),
      { 2: 1, 3: 2.54 }[exifUnit],
      format === 'tiff' ? 'TIFF' : 'EXIF',
    ) ??
    density(tag(jfif, 'XResolution'), tag(jfif, 'YResolution'), { 1: 1, 2: 2.54 }[jfifUnit], 'JFIF');
  const turned = [5, 6, 7, 8].includes(tag(exif, 'Orientation'));
  if (turned) {
    [width, height] = [height, width];
    if (stored) [stored.x, stored.y] = [stored.y, stored.x];
  }
  return { format: format.toUpperCase(), width, height, stored };
}

const rounded = (value) => (value == null ? '' : Number(value.toFixed(6)));
const columns = [
  'filename',
  'format',
  'width_px',
  'height_px',
  'embedded_x_ppi',
  'embedded_y_ppi',
  'density_source',
  'target_width_mm',
  'target_ppi',
  'required_width_px',
  'effective_ppi',
  'max_width_mm',
  'missing_px',
  'status',
  'error',
];

export async function inspectFigures(files, options, t) {
  if (!files.length) throw Error(t('请选择图片或载入示例。', 'Choose an image or load the example.'));
  const mm = Number(options.width),
    ppi = Number(options.dpi);
  if (!Number.isFinite(mm) || mm < 1 || mm > 1000 || !Number.isInteger(ppi) || ppi < 1 || ppi > 2400)
    throw Error(
      t(
        '请输入 1–1000 mm 的宽度和 1–2400 的整数 PPI。',
        'Use 1–1,000 mm and a whole-number target from 1 to 2,400 PPI.',
      ),
    );
  const checks = [];
  for (const file of files) {
    try {
      const info = await readFigureInfo(new Uint8Array(await file.arrayBuffer()));
      const fit = assessWidth(info.width, mm, ppi);
      checks.push({ name: file.name, ...info, ...fit, status: fit.missing ? 'short' : 'pass' });
    } catch (error) {
      checks.push({
        name: file.name,
        status: 'unreadable',
        error: error.message === 'bigtiff' ? 'bigtiff' : 'header',
      });
    }
  }
  const passed = checks.filter((r) => r.status === 'pass').length;
  const rows = checks.map((r) => [
    r.name,
    r.format,
    r.width,
    r.height,
    rounded(r.stored?.x),
    rounded(r.stored?.y),
    r.stored?.source,
    mm,
    ppi,
    r.required,
    rounded(r.effective),
    rounded(r.maxMm),
    r.missing,
    r.status,
    r.error,
  ]);
  const text = Papa.unparse([columns, ...rows], { newline: '\r\n', escapeFormulae: true });
  return {
    text,
    ext: 'csv',
    checks,
    mm,
    ppi,
    detail:
      passed +
      ' / ' +
      checks.length +
      t(' 幅达到像素要求', ' meet the pixel target') +
      ' · ' +
      mm +
      ' mm · ' +
      ppi +
      ' PPI',
  };
}
