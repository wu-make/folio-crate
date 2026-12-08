import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { unzipSync } from 'fflate';
import { runText, extractDois, pixelWidth, unitValue, wordCounts } from '../src/core/text.js';
import { formatBibtex } from '../src/core/bibtex.js';
import { pageOrder, pdfPages } from '../src/core/pdf.js';
import { withDensity } from '../src/core/png.js';

const t = (_zh, en) => en;
const run = (id, s, opt = {}) => runText(id, s, opt, 'en');

test('CSV round trips quoted delimiters, line breaks, literal quotes, Unicode and leading zeros', () => {
  const csv = 'sample,code,note\r\n岸线,001,"a,b"\r\nS2,002,"first\r\n""second"""';
  const json = run('csv-json', csv).text;
  assert.deepEqual(JSON.parse(json), [
    { sample: '岸线', code: '001', note: 'a,b' },
    { sample: 'S2', code: '002', note: 'first\r\n"second"' },
  ]);
  assert.equal(run('csv-json', json, { direction: 'from-json' }).text, csv);
});
test('one-column empty cells survive a JSON ↔ CSV round trip', () => {
  const json = '[{"id":""},{"id":"001"},{"id":""}]';
  const csv = run('csv-json', json, { direction: 'from-json' }).text;
  assert.deepEqual(JSON.parse(run('csv-json', csv).text), JSON.parse(json));
});
test('TSV, BOM, sparse record fields and verbatim large numeric tokens', () => {
  const json = run('csv-json', '\ufeffA\tB\n001\t0', { delimiter: 'tab' }).text;
  assert.deepEqual(JSON.parse(json), [{ A: '001', B: '0' }]);
  assert.equal(
    run('csv-json', '[{"i":9007199254740993123},{"s":false}]', { direction: 'from-json' }).text,
    'i,s\r\n9007199254740993123,""\r\n"",false',
  );
});
test('bad tables report duplicate headers, width mismatch and nested records', () => {
  for (const csv of ['a,a\n1,2', 'a,b\n1', 'a,\n1,2', 'a,b\n"bad,2'])
    assert.throws(() => run('csv-json', csv));
  assert.throws(() => run('csv-json', '[{"a":[1]}]', { direction: 'from-json' }), /nested/);
});
test('formatter preserves number notation, JSON strings, and literal special property names', () => {
  const s =
    '{"__proto__":{"station":"S1"},"scale":1.230e-12,"id":99999999999999999999,"braces":"{\\"x\\":1}"}';
  assert.equal(run('json-formatter', s, { indent: '0' }).text, s);
  for (const bad of ['{"x":1,}', '[1,]', '{"a":1,"a":1}', '{"a":1,"\\u0061":2}'])
    assert.throws(() => run('json-formatter', bad));
});
test('Markdown and HTML tables escape cell content and preserve embedded newlines', () => {
  assert.match(
    run('markdown-table', 'x,y\n"<a>|x","a\nb"', { style: 'md' }).text,
    /&lt;a&gt;\\\|x \| a<br>b/,
  );
  assert.match(
    run('markdown-table', 'x,y\n<script>&,z', { style: 'html' }).text,
    /<td>&lt;script&gt;&amp;<\/td>/,
  );
});
test('BibTeX keeps TeX braces, quoted commas, macro definitions, ordering and duplicate keys', () => {
  const s =
    '% keep this @article{ignored,}\n@string{j = "J"}\n@article{k, TITLE={{DNA}, a study},journal=j # " Series",note="A, B" }\n@misc{k,year=2026}';
  const out = formatBibtex(s, t);
  assert.match(out.text, /TITLE = \{\{DNA\}, a study\},\n  journal = j # " Series",\n  note = "A, B"/);
  assert.ok(out.text.startsWith('% keep this @article{ignored,}\n@string{j = "J"}'));
  assert.match(out.detail, /Repeated keys: k/);
  assert.equal(formatBibtex(out.text, t).text, out.text);
  assert.throws(() => formatBibtex('@article{k, title={unterminated}', t));
});
test('DOI cleaning keeps a balanced suffix, trims citation punctuation and deduplicates by case', () => {
  assert.deepEqual(extractDois('(doi:10.1000/ABC(12)). Also 10.1000/abc(12) and 10.5555/A.4;'), [
    '10.1000/ABC(12)',
    '10.5555/A.4',
  ]);
});
test('mixed-language count handles combining marks, astral Han and blank paragraphs', () => {
  assert.deepEqual(wordCounts('岸𠀀 A–B co-op 42.\n\nCafe\u0301'), [2, 5, 18, 2]);
});
test('diff keeps lines, reports deletion and insertion, and allows an empty original', () => {
  const out = run('text-diff', 'one\ntwo\n', { revision: 'one\nthree\n' });
  assert.equal(out.text, '  one\n- two\n+ three');
  assert.equal(out.detail, '+1 / −1 lines');
  assert.equal(run('text-diff', '', { revision: 'first' }).text, '+ first');
});
test('exact inches, fractional widths and temperature offsets', () => {
  assert.equal(pixelWidth(25.4, 300), 300);
  assert.equal(pixelWidth(85, 300), 1004);
  assert.equal(pixelWidth(180, 300), 2126);
  assert.equal(run('figure-size', '', { direction: 'px-mm', value: '1200', dpi: '300' }).text, '101.6 mm');
  assert.equal(unitValue(32, 'temperature', '°F', '°C'), 0);
  assert.equal(unitValue(0, 'temperature', '°C', 'K'), 273.15);
  assert.equal(
    run('unit-converter', '', { quantity: 'volume', from: 'µL', to: 'mL', value: '250' }).text,
    '0.25 mL',
  );
  assert.throws(() => run('figure-size', '', { direction: 'px-mm', value: '3.5', dpi: '300' }));
});
test('range parser preserves order and repeated pages, including non-ASCII separators', () => {
  assert.deepEqual(pageOrder('3， 1–2,2', 3, t), [2, 0, 1, 1]);
  for (const range of ['0', '4', '2-1', '1-NaN', '1,', '1-999999999'])
    assert.throws(() => pageOrder(range, 3, t));
  assert.throws(() => pageOrder('', 1001, t));
});
async function filePdf(name, widths, withForm = false) {
  const d = await PDFDocument.create();
  for (const w of widths) d.addPage([w, 400]);
  if (withForm) d.getForm().createTextField('example').addToPage(d.getPage(0));
  return new File([await d.save()], name, { type: 'application/pdf' });
}
async function widths(bytes) {
  return (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth());
}
test('merged and extracted PDFs reopen with original page sizes and requested order', async () => {
  const a = await filePdf('a.pdf', [201, 202]),
    b = await filePdf('b.pdf', [303]);
  const merged = await pdfPages('merge-pdf', [b, a], {}, t);
  assert.deepEqual(await widths(await merged.blob.arrayBuffer()), [303, 201, 202]);
  const split = await pdfPages('split-pdf', [new File([merged.blob], 'merged.pdf')], { pages: '3,1-2,1' }, t);
  assert.deepEqual(await widths(await split.blob.arrayBuffer()), [202, 303, 201, 303]);
});
test('split ZIP preserves repeated pages as distinct PDFs and refuses interactive forms', async () => {
  const src = await filePdf('src.pdf', [201, 205]);
  const result = await pdfPages('split-pdf', [src], { pages: '2,1,2', mode: 'zip' }, t);
  const parts = unzipSync(new Uint8Array(await result.blob.arrayBuffer()));
  assert.deepEqual(Object.keys(parts), ['0001-page-2.pdf', '0002-page-1.pdf', '0003-page-2.pdf']);
  assert.deepEqual(await Promise.all(Object.values(parts).map(widths)), [[205], [201], [205]]);
  const form = await filePdf('form.pdf', [300], true);
  await assert.rejects(pdfPages('split-pdf', [form], {}, t), /form or signature/);
});
test('PNG density metadata replaces the old pHYs chunk and writes the expected pixels per metre', async () => {
  const bytes = await readFile(new URL('../examples/transect-map.png', import.meta.url));
  const out = Buffer.from(await withDensity(bytes, 300).arrayBuffer());
  assert.equal(out.readUInt32BE(16), 1080);
  assert.equal(out.readUInt32BE(20), 702);
  let count = 0;
  for (let i = 8; i < out.length;) {
    const len = out.readUInt32BE(i);
    if (out.toString('ascii', i + 4, i + 8) === 'pHYs') {
      count++;
      assert.equal(out.readUInt32BE(i + 8), 11811);
      assert.equal(out.readUInt32BE(i + 12), 11811);
      assert.equal(out[i + 16], 1);
    }
    i += len + 12;
  }
  assert.equal(count, 1);
});
