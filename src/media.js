import { PDFDocument } from 'pdf-lib';
import { pdfPages, pdfResult, samplePdf } from './core/pdf.js';
import { withDensity } from './core/png.js';
import { pixelWidth } from './core/print.js';
import { encodeRgbTiff } from './core/tiff.js';
import { exampleImage } from './sample-image.js';
import mapImage from '../examples/transect-map.png';
import profileImage from '../examples/transect-profile.png';

const formats = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const maxArea = 24_000_000;
function checkSize(w, h, t) {
  if (!Number.isFinite(w * h) || w < 1 || h < 1 || w > 16384 || h > 16384 || w * h > maxArea)
    throw Error(
      t(
        '单幅图上限为 2400 万像素、单边 16384 px。请缩小图幅或分辨率。',
        'Limit: 24 megapixels and 16,384 px per side. Reduce the size or resolution.',
      ),
    );
}

async function withImage(file, t, action) {
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    try {
      await image.decode();
    } catch {
      throw Error(t('无法读取图像：', 'Could not decode image: ') + file.name);
    }
    checkSize(image.naturalWidth, image.naturalHeight, t);
    return await action(image);
  } finally {
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}

function canvas(w, h, t) {
  checkSize(w, h, t);
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const ctx = el.getContext('2d');
  if (!ctx) throw Error(t('浏览器无法分配画布。', 'The browser could not allocate the canvas.'));
  ctx.imageSmoothingQuality = 'high';
  return [el, ctx];
}

function encode(el, mime, quality, t) {
  return new Promise((resolve, reject) =>
    el.toBlob(
      (blob) => {
        if (blob?.type === mime) resolve(blob);
        else
          reject(
            Error(
              t('浏览器无法编码所选格式或尺寸。', 'The browser could not encode this format or image size.'),
            ),
          );
      },
      mime,
      quality,
    ),
  );
}

async function plate(files, opt, t) {
  const dpi = Number(opt.dpi),
    mm = Number(opt.width);
  if (!(mm >= 20 && mm <= 500 && dpi >= 72 && dpi <= 1200))
    throw Error(
      t('宽度须为 20–500 mm，分辨率为 72–1200 DPI。', 'Use a width of 20–500 mm and 72–1,200 DPI.'),
    );
  const w = pixelWidth(mm, dpi);
  const gap = Math.max(4, Math.round(w * 0.018));
  const labelHeight = opt.labels === 'yes' ? Math.max(12, Math.round(w * 0.03)) : 0;
  const columns = Math.min(Number(opt.columns), files.length);
  const cell = Math.floor((w - (columns + 1) * gap) / columns);
  const heights = [],
    notes = [];
  for (const file of files) {
    await withImage(file, t, (im) => {
      heights.push(Math.max(1, Math.round((cell * im.naturalHeight) / im.naturalWidth)));
      if (im.naturalWidth < cell)
        notes.push(
          file.name +
            t(' 会被放大。原图宽 ', ' will be enlarged. Source width ') +
            im.naturalWidth +
            t(' px，此面板需要 ', ' px, panel needs ') +
            cell +
            ' px.',
        );
    });
  }
  const rows = [];
  let h = gap;
  for (let i = 0; i < files.length; i += columns) {
    rows.push(h);
    h += labelHeight + Math.max(...heights.slice(i, i + columns)) + gap;
  }
  const [el, ctx] = canvas(w, h, t);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1c332e';
  ctx.textBaseline = 'top';
  ctx.font = 'bold ' + Math.floor(labelHeight * 0.76) + 'px sans-serif';
  for (const [i, file] of files.entries()) {
    const x = gap + (i % columns) * (cell + gap),
      y = rows[Math.floor(i / columns)];
    if (labelHeight) ctx.fillText(String.fromCharCode(65 + i), x, y);
    await withImage(file, t, (im) => ctx.drawImage(im, x, y + labelHeight, cell, heights[i]));
  }
  const detail = w + ' × ' + h + ' px · ' + dpi + ' DPI';
  if (opt.format === 'tiff') {
    const blob = encodeRgbTiff(w, h, dpi, (y, rows) => ctx.getImageData(0, y, w, rows).data);
    return { blob, name: 'figure-plate.tif', canvas: el, detail, notes };
  }
  const png = await encode(el, 'image/png', 1, t);
  return {
    blob: withDensity(new Uint8Array(await png.arrayBuffer()), dpi),
    name: 'figure-plate.png',
    image: true,
    detail,
    notes,
  };
}

async function convert(file, opt, t) {
  return withImage(file, t, async (im) => {
    const edge = Number(opt.edge);
    if (!Number.isSafeInteger(edge) || edge < 1 || edge > 16384)
      throw Error(t('长边须为 1–16384 的整数。', 'Use a whole-number edge limit from 1 to 16,384.'));
    const scale = Math.min(1, edge / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.max(1, Math.round(im.naturalWidth * scale)),
      h = Math.max(1, Math.round(im.naturalHeight * scale));
    const [el, ctx] = canvas(w, h, t);
    if (opt.format === 'jpeg') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(im, 0, 0, w, h);
    const blob = await encode(el, formats[opt.format], Number(opt.quality) / 100, t);
    return {
      blob,
      name: file.name.replace(/\.[^.]+$/, '') + '-export.' + (opt.format === 'jpeg' ? 'jpg' : opt.format),
      image: true,
      detail: w + ' × ' + h + ' px',
      originalBytes: file.size,
    };
  });
}

async function imagePdf(files, opt, t) {
  const pdf = await PDFDocument.create();
  let totalPixels = 0;
  for (const file of files)
    await withImage(file, t, async (im) => {
      // Re-encode the browser's oriented pixels so PDF readers see the same
      // orientation and transparency background as the on-screen image.
      const w = im.naturalWidth,
        h = im.naturalHeight;
      totalPixels += w * h;
      if (totalPixels > 64_000_000)
        throw Error(
          t(
            '一次转 PDF 的图像合计最多 6400 万像素，请分批处理。',
            'Images in one PDF may total 64 megapixels. Split them into smaller batches.',
          ),
        );
      const [el, ctx] = canvas(w, h, t);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(im, 0, 0);
      const mime = file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name) ? 'image/jpeg' : 'image/png';
      const bytes = await (await encode(el, mime, 0.95, t)).arrayBuffer();
      const embedded = mime === 'image/jpeg' ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes);
      const natural = opt.paper === 'image';
      const page = pdf.addPage(natural ? [w * 0.75, h * 0.75] : [595.28, 841.89]);
      const margin = natural ? 0 : 24;
      const scale = Math.min((page.getWidth() - 2 * margin) / w, (page.getHeight() - 2 * margin) / h);
      const iw = w * scale,
        ih = h * scale;
      page.drawImage(embedded, {
        x: (page.getWidth() - iw) / 2,
        y: (page.getHeight() - ih) / 2,
        width: iw,
        height: ih,
      });
    });
  return pdfResult(await pdf.save(), 'images.pdf', files.length, t);
}

export async function mediaExample(slug) {
  if (slug === 'merge-pdf')
    return [
      await samplePdf(['Manuscript', 'Methods'], 'manuscript.pdf'),
      await samplePdf(['Appendix'], 'appendix.pdf'),
    ];
  if (slug === 'split-pdf')
    return [await samplePdf(['Manuscript', 'Methods', 'Appendix'], 'coastal-transect.pdf')];
  const map = exampleImage(mapImage, 'transect-map.png');
  return slug === 'image-converter' ? [map] : [map, exampleImage(profileImage, 'transect-profile.png')];
}

export async function runMedia(slug, files, opt, t) {
  if (!files.length) throw Error(t('请先选择文件或载入示例。', 'Choose a file or load the example first.'));
  if (slug === 'figure-plate') return plate(files, opt, t);
  if (slug === 'image-converter') return convert(files[0], opt, t);
  if (slug === 'images-to-pdf') return imagePdf(files, opt, t);
  return pdfPages(slug, files, opt, t);
}
