// Scan only top-level separators. Keep field values verbatim, including TeX
// groups and string macros. Entry order matters to @string and crossref.
export function formatBibtex(source, t) {
  const fail = (at) => {
    throw Error(t('BibTeX 语法错误，位置 ', 'Invalid BibTeX at character ') + (at + 1));
  };
  function scan(start, closer, kind) {
    let depth = 0,
      quoted = false;
    const separators = [];
    for (let i = start; i < source.length; i++) {
      const c = source[i];
      if (c === '\\') {
        i++;
        continue;
      }
      if (!depth && c === '"' && kind !== 'comment') {
        quoted = !quoted;
        continue;
      }
      if (!depth && !quoted) {
        if (c === closer) return { end: i, separators };
        if (c === ',') separators.push(i);
        if (c === '}' && closer !== '}') fail(i);
      }
      if (c === '{') depth++;
      if (c === '}' && depth) depth--;
    }
    fail(start - 1);
  }
  let cursor = 0,
    output = '',
    count = 0;
  const keys = new Set(),
    duplicates = new Set();
  const entries = /@([a-zA-Z]+)\s*([{(])/g;
  let m;
  while ((m = entries.exec(source))) {
    const beginning = m.index;
    const line = source.slice(source.lastIndexOf('\n', beginning - 1) + 1, beginning);
    if (line.trimStart().startsWith('%')) continue;
    output += source.slice(cursor, beginning);
    const kind = m[1].toLowerCase(),
      open = m[2];
    const start = entries.lastIndex;
    const closer = open === '{' ? '}' : ')';
    const { end, separators } = scan(start, closer, kind);
    if (['comment', 'preamble', 'string'].includes(kind)) {
      output += source.slice(beginning, end + 1);
    } else {
      const parts = [];
      let p = start;
      for (const mark of [...separators, end]) {
        parts.push(source.slice(p, mark).trim());
        p = mark + 1;
      }
      const key = parts.shift();
      if (!key || /[\s{}=,]/.test(key)) fail(start);
      if (keys.has(key)) duplicates.add(key);
      keys.add(key);
      if (parts.at(-1) === '') parts.pop();
      const fields = parts.map((field) => {
        const pair = /^([^\s,={}()]+)\s*=\s*([\s\S]+)$/.exec(field);
        if (!pair) fail(start);
        return '  ' + pair[1] + ' = ' + pair[2];
      });
      output += '@' + kind + open + key + (fields.length ? ',\n' + fields.join(',\n') + '\n' : '') + closer;
      count++;
    }
    cursor = entries.lastIndex = end + 1;
  }
  if (!count)
    throw Error(t('没有找到带引用键的 BibTeX 条目。', 'No BibTeX entries with citation keys were found.'));
  return {
    text: (output + source.slice(cursor)).trim(),
    detail:
      count +
      t(' 条文献', ' entries') +
      (duplicates.size ? t(' · 重复键：', ' · Repeated keys: ') + [...duplicates].join(', ') : ''),
  };
}
