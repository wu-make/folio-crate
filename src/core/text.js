import Papa from 'papaparse';
import { compareSampleIds } from './sample-ids.js';
import { parse, stringify, isLosslessNumber } from 'lossless-json';
import { diffLines } from 'diff';
import { formatBibtex } from './bibtex.js';
import { pixelWidth } from './print.js';
export { pixelWidth } from './print.js';

const html = (value) =>
  value.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
const printNumber = (n) => Number(n.toPrecision(12)).toString();
const lang = (locale) => (zh, en) => (locale === 'en' ? en : zh);

function parseJson(source, t) {
  const value = parse(source);
  // The parser accepts identical duplicate values. Reject those too, before
  // exporting a representation that could silently drop the repeated field.
  const objects = [];
  for (const token of source.matchAll(/[{}]|"(?:\\[\s\S]|[^"\\])*"(?:\s*:)?/g)) {
    const raw = token[0];
    if (raw === '{') objects.push(new Set());
    else if (raw === '}') objects.pop();
    else if (raw.endsWith(':')) {
      const key = JSON.parse(raw.slice(0, -1));
      const keys = objects.at(-1);
      if (keys.has(key)) throw Error(t('重复的 JSON 键：', 'Duplicate JSON key: ') + key);
      keys.add(key);
    }
  }
  return value;
}

export function tableRows(source, delimiter, t) {
  const raw = source.replace(/^\uFEFF/, '').replace(/(?:\r\n|\r|\n)$/, '');
  const parsed = Papa.parse(raw, { delimiter, skipEmptyLines: false });
  if (parsed.errors.length)
    throw Error(t('表格解析失败：', 'Table parse error: ') + parsed.errors[0].message);
  const rows = parsed.data;
  const heads = rows[0] || [];
  if (!heads.length || heads.some((cell) => !cell.trim()) || new Set(heads).size !== heads.length)
    throw Error(t('首行须为非空且不重复的列名。', 'Use unique, non-empty column names in the first row.'));
  const bad = rows.findIndex((row) => row.length !== heads.length);
  if (bad !== -1)
    throw Error(t('列数与表头不一致，记录 ', 'Column count differs from the header in record ') + (bad + 1));
  return rows;
}

export function extractDois(text) {
  const found = new Map();
  for (const match of text.matchAll(/\b10\.\d{4,9}\/[-._;()/:A-Z0-9+]+/gi)) {
    let doi = match[0];
    while (doi) {
      const clean = doi.replace(/[.,;:]+$/, '');
      if (clean !== doi) {
        doi = clean;
        continue;
      }
      if (doi.endsWith(')') && (doi.match(/\)/g) || []).length > (doi.match(/\(/g) || []).length) {
        doi = doi.slice(0, -1);
        continue;
      }
      break;
    }
    if (doi.endsWith('/')) continue;
    if (!found.has(doi.toLowerCase())) found.set(doi.toLowerCase(), doi);
  }
  return [...found.values()];
}

export function wordCounts(source) {
  const han = /\p{Script=Han}/gu;
  const words = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[-'’][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;
  return [
    (source.match(han) || []).length,
    (source.replace(han, ' ').match(words) || []).length,
    [...source.replace(/\s/gu, '')].length,
    source
      .trim()
      .split(/\r?\n[^\S\n]*\r?\n/)
      .filter(Boolean).length,
  ];
}

export const quantities = {
  length: { nm: 1e-9, µm: 1e-6, mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254 },
  mass: { µg: 1e-6, mg: 0.001, g: 1, kg: 1000 },
  volume: { µL: 1e-6, mL: 0.001, L: 1, 'm³': 1000 },
  time: { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400 },
  pressure: { Pa: 1, kPa: 1000, MPa: 1e6, bar: 1e5, atm: 101325 },
  temperature: { '°C': 1, '°F': 1, K: 1 },
};

export function unitValue(value, quantity, from, to) {
  if (quantity !== 'temperature') return (value * quantities[quantity][from]) / quantities[quantity][to];
  if (from === to) return value;
  const c = from === 'K' ? value - 273.15 : from === '°F' ? ((value - 32) * 5) / 9 : value;
  return to === 'K' ? c + 273.15 : to === '°F' ? (c * 9) / 5 + 32 : c;
}

function number(value, t) {
  if (value == null || !String(value).trim() || !Number.isFinite(Number(value)))
    throw Error(t('请填写有限数值。', 'Enter a finite number.'));
  return Number(value);
}

export function runText(slug, source, opt, locale = 'zh') {
  const t = lang(locale);
  if (source.length > 2_000_000)
    throw Error(t('单次最多处理 200 万字符。', 'The limit is 2 million characters.'));
  if (slug === 'sample-id-checker') return compareSampleIds(source, opt.revision || '', t);
  const calc = ['figure-size', 'unit-converter'].includes(slug);
  if (!calc && !source.trim() && !(slug === 'text-diff' && opt.revision))
    throw Error(t('请先输入内容或载入示例。', 'Enter some text or load the example first.'));
  if (slug === 'bibtex-formatter') return { ...formatBibtex(source, t), ext: 'bib' };
  if (slug === 'doi-extractor') {
    const ids = extractDois(source);
    if (!ids.length)
      throw Error(
        t('没有找到形如 10.1234/example 的 DOI。', 'No identifiers like 10.1234/example were found.'),
      );
    return {
      text: ids.map((x) => (opt.style === 'url' ? 'https://doi.org/' + x : x)).join('\n'),
      detail: ids.length + t(' 个唯一 DOI', ' unique DOI(s)'),
    };
  }
  if (slug === 'word-count') {
    const labels = [
      t('汉字', 'Han characters'),
      t('其他词', 'Other words'),
      t('非空白字符', 'Non-space characters'),
      t('段落', 'Paragraphs'),
    ];
    const stats = wordCounts(source).map((n, i) => [labels[i], n]);
    return { text: stats.map(([k, v]) => k + '\t' + v).join('\n'), stats };
  }
  if (slug === 'text-diff') {
    const oldText = source.replace(/\r\n?/g, '\n'),
      newText = (opt.revision || '').replace(/\r\n?/g, '\n');
    if (oldText.length + newText.length > 400_000)
      throw Error(t('两稿合计上限为 40 万字符。', 'The two drafts may total up to 400,000 characters.'));
    const changes = diffLines(oldText, newText, { timeout: 1500, maxEditLength: 6000 });
    if (!changes)
      throw Error(
        t('改动范围过大，请按章节比较。', 'The revision is too large. Compare one section at a time.'),
      );
    const lines = [],
      totals = [0, 0];
    for (const change of changes) {
      const prefix = change.added ? '+' : change.removed ? '-' : ' ';
      if (change.added) totals[0] += change.count;
      if (change.removed) totals[1] += change.count;
      for (const line of change.value.replace(/\n$/, '').split('\n')) lines.push(prefix + ' ' + line);
    }
    return {
      text: lines.join('\n'),
      diff: true,
      detail: '+' + totals[0] + ' / −' + totals[1] + t(' 行', ' lines'),
    };
  }
  if (slug === 'json-formatter') {
    const value = parseJson(source, t);
    return { text: stringify(value, null, Number(opt.indent)), ext: 'json' };
  }
  const delimiter = opt.delimiter === 'tab' ? '\t' : ',';
  if (slug === 'csv-json' && opt.direction === 'from-json') {
    const data = parseJson(source, t);
    if (
      !Array.isArray(data) ||
      !data.length ||
      data.some((r) => r === null || typeof r !== 'object' || Array.isArray(r) || isLosslessNumber(r))
    )
      throw Error(t('请提供非空的 JSON 对象数组。', 'Enter a non-empty array of JSON objects.'));
    const heads = [...new Set(data.flatMap((row) => Object.keys(row)))];
    if (!heads.length || heads.some((k) => !k.trim()))
      throw Error(t('每张表至少需要一个非空列名。', 'Use at least one non-empty column name.'));
    if (heads.length * data.length > 1_000_000)
      throw Error(
        t(
          '转换后的矩形表超过 100 万个单元格，请分批处理。',
          'The rectangular output exceeds one million cells. Split the input into smaller batches.',
        ),
      );
    const rows = data.map((row) =>
      heads.map((k) => {
        const cell = Object.hasOwn(row, k) ? row[k] : null;
        if (cell == null) return '';
        if (typeof cell === 'object' && !isLosslessNumber(cell))
          throw Error(t('请先展开嵌套字段：', 'Flatten nested field: ') + k);
        return String(cell);
      }),
    );
    return {
      text: Papa.unparse([heads, ...rows], { delimiter, newline: '\r\n', quotes: (value) => value === '' }),
      ext: delimiter === '\t' ? 'tsv' : 'csv',
    };
  }
  if (slug === 'csv-json' || slug === 'markdown-table') {
    const [heads, ...rows] = tableRows(source, delimiter, t);
    const detail = rows.length + t(' 行数据 · ', ' data rows · ') + heads.length + t(' 列', ' columns');
    if (slug === 'csv-json') {
      if (!rows.length) throw Error(t('表头后至少需要一行数据。', 'Add at least one row below the header.'));
      return {
        text: JSON.stringify(
          rows.map((row) => Object.fromEntries(heads.map((k, i) => [k, row[i]]))),
          null,
          2,
        ),
        ext: 'json',
        detail,
      };
    }
    if (opt.style === 'html') {
      const row = (cells, tag) =>
        '    <tr>' +
        cells.map((v) => '<' + tag + '>' + html(v).replace(/\r\n?|\n/g, '<br>') + '</' + tag + '>').join('') +
        '</tr>';
      return {
        text: [
          '<table>',
          '  <thead>',
          row(heads, 'th'),
          '  </thead>',
          '  <tbody>',
          ...rows.map((r) => row(r, 'td')),
          '  </tbody>',
          '</table>',
        ].join('\n'),
        ext: 'html',
        detail,
      };
    }
    const line = (cells) =>
      '| ' +
      cells
        .map((v) =>
          html(v)
            .replace(/\\/g, '\\\\')
            .replace(/\|/g, '\\|')
            .replace(/\r\n?|\n/g, '<br>'),
        )
        .join(' | ') +
      ' |';
    return {
      text: [line(heads), line(heads.map(() => '---')), ...rows.map(line)].join('\n'),
      ext: 'md',
      detail,
    };
  }
  if (slug === 'figure-size') {
    const value = number(opt.value, t),
      dpi = number(opt.dpi, t);
    if (!(value > 0 && dpi > 0) || (opt.direction === 'px-mm' && !Number.isSafeInteger(value)))
      throw Error(
        t(
          '请输入正宽度和分辨率；像素须为整数。',
          'Use positive dimensions and resolution, with a whole number for pixels.',
        ),
      );
    const isPixels = opt.direction === 'mm-px';
    const result = isPixels ? pixelWidth(value, dpi) : (value / dpi) * 25.4;
    if (!Number.isFinite(result) || (isPixels && !Number.isSafeInteger(result)))
      throw Error(t('结果超出数值范围。', 'Result is out of range.'));
    const out = (isPixels ? result : printNumber(result)) + (isPixels ? ' px' : ' mm');
    return {
      text: out,
      stats: [[t('成品宽度', 'Output width'), out]],
      detail: value + (isPixels ? ' mm' : ' px') + ' · ' + dpi + ' DPI',
    };
  }
  if (slug === 'unit-converter') {
    const value = number(opt.value, t);
    const result = unitValue(value, opt.quantity, opt.from, opt.to);
    if (!Number.isFinite(result)) throw Error(t('结果超出数值范围。', 'Result is out of range.'));
    const out = printNumber(result) + ' ' + opt.to;
    return { text: out, stats: [[t('换算结果', 'Converted value'), out]], detail: value + ' ' + opt.from };
  }
  throw Error('Unknown tool');
}
