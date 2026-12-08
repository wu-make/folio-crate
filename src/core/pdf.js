import { PDFDocument, PDFName, PDFDict, PDFArray, StandardFonts, rgb } from 'pdf-lib';
import { zipSync } from 'fflate';

export const maxPages = 1000;

export function pageOrder(value, total, t) {
  const limit = () => {
    throw Error(t('每次最多导出 1000 页。', 'Export at most 1,000 pages at a time.'));
  };
  if (!value.trim()) {
    if (total > maxPages) limit();
    return Array.from({ length: total }, (_, i) => i);
  }
  const pages = [];
  for (const token of value.split(/[,，]/)) {
    const m = /^\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*$/.exec(token);
    if (!m) throw Error(t('页码写法示例：3,1-2。', 'Use a range such as 3,1-2.'));
    const first = Number(m[1]),
      last = Number(m[2] || m[1]);
    if (first < 1 || last < first || last > total)
      throw Error(
        t('页码超出范围或区间倒置。总页数 ', 'Out-of-range or reversed interval. Total pages: ') + total,
      );
    if (last - first + 1 + pages.length > maxPages) limit();
    for (let i = first; i <= last; i++) pages.push(i - 1);
  }
  return pages;
}

async function readPdf(file, t) {
  let doc;
  try {
    doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  } catch (e) {
    const message = /encrypt/i.test(String(e))
      ? t('请先解锁此 PDF。', 'Unlock this PDF first.')
      : t('无法读取此 PDF。', 'Could not read this PDF.');
    throw Error(file.name + ' · ' + message);
  }
  const form = doc.catalog.lookupMaybe(PDFName.of('AcroForm'), PDFDict);
  if (form && (form.has(PDFName.of('XFA')) || form.lookupMaybe(PDFName.of('Fields'), PDFArray)?.size())) {
    throw Error(
      file.name +
        ' · ' +
        t(
          '含交互表单或签名。请先导出普通页面副本。',
          'Contains a form or signature. Export a plain-page copy first.',
        ),
    );
  }
  if (!doc.getPageCount()) throw Error(t('PDF 中没有页面。', 'The PDF has no pages.'));
  return doc;
}

export async function pdfPages(slug, files, opt, t) {
  const out = await PDFDocument.create();
  if (slug === 'merge-pdf') {
    if (files.length < 2) throw Error(t('请加入至少两份 PDF。', 'Add at least two PDFs.'));
    let count = 0;
    for (const file of files) {
      const src = await readPdf(file, t);
      count += src.getPageCount();
      if (count > maxPages)
        throw Error(t('合并上限为 1000 页。', 'The merged PDF may contain up to 1,000 pages.'));
      for (const page of await out.copyPages(src, src.getPageIndices())) out.addPage(page);
    }
    return pdfResult(await out.save(), 'merged.pdf', count, t);
  }
  const src = await readPdf(files[0], t);
  const order = pageOrder(opt.pages || '', src.getPageCount(), t);
  if (opt.mode === 'zip') {
    const entries = Object.create(null);
    let total = 0;
    for (const [i, idx] of order.entries()) {
      const single = await PDFDocument.create();
      const [page] = await single.copyPages(src, [idx]);
      single.addPage(page);
      const bytes = await single.save();
      total += bytes.length;
      if (total > 96 * 1024 * 1024)
        throw Error(
          t(
            '拆分后的文件合计超过 96 MiB，请缩小页码范围。',
            'The split files exceed 96 MiB. Select a smaller range.',
          ),
        );
      entries[String(i + 1).padStart(4, '0') + '-page-' + (idx + 1) + '.pdf'] = bytes;
    }
    return {
      blob: new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }),
      name: 'pages.zip',
      detail: order.length + t(' 个单页 PDF', ' single-page PDFs'),
    };
  }
  for (const page of await out.copyPages(src, order)) out.addPage(page);
  return pdfResult(await out.save(), 'extracted.pdf', order.length, t);
}

export function pdfResult(bytes, name, count, t) {
  return { blob: new Blob([bytes], { type: 'application/pdf' }), name, detail: count + t(' 页', ' pages') };
}

export async function samplePdf(labels, filename) {
  const pdf = await PDFDocument.create();
  const type = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  for (const [i, title] of labels.entries()) {
    const page = pdf.addPage([420, 595]);
    const ink = rgb(0.09, 0.23, 0.2),
      faint = rgb(0.81, 0.85, 0.81);
    page.drawText('FolioCrate  /  Field notes', { x: 40, y: 543, font: type, size: 11, color: ink });
    page.drawLine({ start: { x: 40, y: 526 }, end: { x: 380, y: 526 }, color: faint, thickness: 1 });
    page.drawText(title, { x: 40, y: 469, font: bold, size: 24, color: ink });
    page.drawText('Coastal transect / Synthetic example', {
      x: 40,
      y: 444,
      font: type,
      size: 12,
      color: ink,
    });
    page.drawText('Page ' + (i + 1) + ' of ' + labels.length, {
      x: 40,
      y: 45,
      font: type,
      size: 10,
      color: ink,
    });
  }
  return new File([await pdf.save()], filename, { type: 'application/pdf' });
}
