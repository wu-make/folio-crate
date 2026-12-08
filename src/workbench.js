import { isCalc, isFileTool, isPdfInput, singleFile, textExample, revisionExample } from './options.js';
import { enableFigureSettings } from './figure-settings.js';

const $ = (selector) => document.querySelector(selector);
const element = (name, text, cls) => {
  const node = document.createElement(name);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const mime = {
  json: 'application/json',
  csv: 'text/csv',
  tsv: 'text/tab-separated-values',
  html: 'text/html',
  md: 'text/markdown',
  bib: 'text/plain',
  txt: 'text/plain',
};
const size = (bytes) =>
  bytes >= 1024 * 1024 ? (bytes / 1048576).toFixed(1) + ' MiB' : (bytes / 1024).toFixed(1) + ' KiB';

export function start({ process, exampleFiles, units, renderReport }) {
  const slug = document.body.dataset.tool;
  const locale = document.documentElement.lang === 'en' ? 'en' : 'zh';
  const t = (zh, en) => (locale === 'zh' ? zh : en);
  const fileMode = isFileTool(slug);
  const editor = $('#editor'),
    status = $('#status'),
    source = $('#source');
  for (const control of editor.querySelectorAll('textarea,input,select'))
    control.setAttribute('autocomplete', 'off');
  let files = [],
    outputUrl = '',
    outputText = null,
    busy = false;

  function say(message, error = false) {
    status.textContent = message;
    status.classList.toggle('error', error);
  }
  let revision = 0;
  function invalidate() {
    revision++;
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    outputUrl = '';
    outputText = null;
    $('#download').removeAttribute('href');
    $('#result').hidden = true;
    $('#empty-result').hidden = false;
    $('#preview').replaceChildren();
    say('');
  }
  function opts() {
    const result = Object.fromEntries(
      [...editor.querySelectorAll('[name]')].map((el) => [el.name, el.value]),
    );
    if ($('#revision')) result.revision = $('#revision').value;
    return result;
  }
  function updateUnits(preset = false) {
    if (!units) return;
    const quantity = $('#quantity').value;
    const keys = Object.keys(units[quantity]);
    for (const [id, index] of [
      ['from', 0],
      ['to', 1],
    ]) {
      const select = $('#' + id);
      select.replaceChildren(...keys.map((k) => new Option(k, k)));
      select.value = preset && quantity === 'volume' ? (id === 'from' ? 'µL' : 'mL') : keys[index];
    }
  }
  function enableOptions() {
    if (slug === 'image-converter') $('#quality').disabled = $('#format').value === 'png';
    if (slug === 'figure-size') {
      const px = $('#direction').value === 'px-mm';
      $('#value').previousElementSibling.textContent =
        t('输入宽度', 'Input width') + (px ? ' (px)' : ' (mm)');
      $('#value').step = px ? '1' : 'any';
    }
  }

  function rows() {
    if (!fileMode) return;
    const list = $('#file-list');
    list.replaceChildren();
    files.forEach((file, index) => {
      const li = element('li'),
        desc = element('span', index + 1 + '. ' + file.name);
      desc.append(document.createTextNode(' '), element('small', size(file.size)));
      li.append(desc);
      const actions = singleFile(slug)
        ? []
        : [
            [
              '↑',
              t('上移', 'Move up'),
              index === 0,
              () => ([files[index - 1], files[index]] = [files[index], files[index - 1]]),
            ],
            [
              '↓',
              t('下移', 'Move down'),
              index === files.length - 1,
              () => ([files[index + 1], files[index]] = [files[index], files[index + 1]]),
            ],
          ];
      actions.push(['×', t('移除', 'Remove'), false, () => files.splice(index, 1)]);
      for (const [symbol, label, disabled, act] of actions) {
        const button = element('button', symbol);
        button.type = 'button';
        button.disabled = disabled;
        button.title = label;
        button.setAttribute('aria-label', label + ' ' + file.name);
        button.addEventListener('click', () => {
          act();
          invalidate();
          rows();
        });
        li.append(button);
      }
      list.append(li);
    });
  }
  async function guarded(work) {
    if (busy) return;
    busy = true;
    editor.inert = true;
    editor.setAttribute('aria-busy', 'true');
    $('#example').disabled = true;
    try {
      await work();
    } catch (e) {
      say(e.message || String(e), true);
    } finally {
      editor.inert = false;
      editor.removeAttribute('aria-busy');
      $('#example').disabled = false;
      busy = false;
    }
  }
  async function addFiles(picked) {
    if (!picked.length) return;
    if (singleFile(slug) && picked.length > 1)
      throw Error(t('此工具每次读取一个文件。', 'Choose one file at a time for this tool.'));
    const next = singleFile(slug) ? picked : [...files, ...picked];
    if (next.length > 26 || next.reduce((sum, f) => sum + f.size, 0) > 64 * 1024 * 1024)
      throw Error(t('每次最多 26 个文件，合计 64 MiB。', 'Choose up to 26 files totalling at most 64 MiB.'));
    // The preflight report describes each unreadable file alongside its valid peers.
    for (const file of slug === 'figure-dpi-checker' ? [] : picked) {
      const bytes = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
      const sig = String.fromCharCode(...bytes);
      const ok = isPdfInput(slug)
        ? sig.includes('%PDF-')
        : sig.startsWith('\x89PNG\r\n\x1a\n') ||
          (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
          (sig.startsWith('RIFF') && sig.slice(8, 12) === 'WEBP');
      if (!ok) throw Error(file.name + ' · ' + t('文件格式不匹配。', 'Unrecognized file format.'));
    }
    files = next;
    invalidate();
    rows();
  }
  function render(out) {
    invalidate();
    const preview = $('#preview');
    if (out.text !== undefined) {
      outputText = out.text;
      if (renderReport) {
        renderReport(preview, out, t);
      } else if (out.stats) {
        const stats = element('div', undefined, 'metric-grid');
        for (const [label, value] of out.stats) {
          const box = element('div');
          box.append(element('small', label), element('strong', value));
          stats.append(box);
        }
        preview.append(stats);
        if (out.issues) {
          if (out.issues.length) {
            const table = element('table', undefined, 'id-check-table');
            const labels = table.createTHead().insertRow();
            for (const title of [
              t('待核编号', 'Flagged ID'),
              t('预期次数', 'Expected count'),
              t('实际次数', 'Observed count'),
            ])
              labels.append(element('th', title));
            const body = table.createTBody();
            for (const { id, left, right } of out.issues) {
              const row = body.insertRow();
              for (const value of [id, left, right]) row.insertCell().textContent = value;
            }
            preview.append(table);
            if (out.issueCount > out.issues.length)
              preview.append(
                element(
                  'p',
                  t(
                    '显示前 50 个待核编号，完整结果见 CSV。',
                    'Showing the first 50 flagged IDs. The CSV includes every ID.',
                  ),
                ),
              );
          } else
            preview.append(
              element('p', t('所有编号一一对应。', 'Every ID appears exactly once in both lists.')),
            );
        }
      } else if (out.diff) {
        const pre = element('pre');
        for (const line of out.text.slice(0, 24000).split('\n'))
          pre.append(
            element(
              'span',
              line || ' ',
              line[0] === '+' ? 'diff-add' : line[0] === '-' ? 'diff-remove' : 'diff-same',
            ),
          );
        preview.append(pre);
      } else preview.append(element('pre', out.text.slice(0, 24000)));
      if (!renderReport && !out.stats && out.text.length > 24000)
        preview.append(
          element(
            'p',
            t(
              '预览截取前 24000 字符。下载或复制可获取完整结果。',
              'Showing the first 24,000 characters. Download or copy for the full result.',
            ),
          ),
        );
      const ext = out.ext || 'txt';
      out.blob = new Blob([out.text], { type: (mime[ext] || 'text/plain') + ';charset=utf-8' });
      out.name = slug + '.' + ext;
    }
    outputUrl = URL.createObjectURL(out.blob);
    if (out.canvas) {
      out.canvas.setAttribute('role', 'img');
      out.canvas.setAttribute('aria-label', t('导出的 TIFF 图版预览', 'Preview of the exported TIFF plate'));
      preview.append(out.canvas);
    } else if (out.image) {
      const img = element('img');
      img.src = outputUrl;
      img.alt = t('导出图像预览', 'Preview of the exported image');
      preview.append(img);
    } else if (out.text === undefined) preview.append(element('div', out.name, 'file-result'));
    if (out.notes?.length) {
      const list = element('ul', undefined, 'plate-notes');
      for (const note of out.notes) list.append(element('li', note));
      preview.prepend(list);
    }
    const bytes = out.originalBytes
      ? size(out.originalBytes) + ' → ' + size(out.blob.size)
      : size(out.blob.size);
    $('#detail').textContent = [out.detail, bytes].filter(Boolean).join(' · ');
    $('#download').href = outputUrl;
    $('#download').download = out.name;
    $('#copy').hidden = outputText === null;
    $('#result').hidden = false;
    $('#empty-result').hidden = true;
    say(t('已生成，可以保存。', 'Ready to save.'));
  }
  async function run() {
    invalidate();
    const requested = revision;
    for (const field of editor.querySelectorAll('input[type=number]')) {
      if (!field.disabled && !field.checkValidity())
        throw Error(t('请检查数值范围：', 'Check the value for ') + field.previousElementSibling.textContent);
    }
    say(t('正在处理…', 'Processing…'));
    // Yield once so the status is painted before a CPU-bound conversion.
    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = await process(slug, fileMode ? files : source?.value || '', opts(), locale, t);
    if (requested === revision) render(result);
  }
  function restoreControls() {
    for (const el of editor.querySelectorAll('select,input[name]')) {
      if (el instanceof HTMLSelectElement)
        el.value = [...el.options].find((o) => o.defaultSelected)?.value ?? el.options[0]?.value;
      else el.value = el.defaultValue;
    }
    if (slug === 'unit-converter') updateUnits(true);
    enableOptions();
  }
  async function example() {
    invalidate();
    if (fileMode) {
      files = await exampleFiles(slug);
      rows();
      if (slug === 'split-pdf') $('#pages').value = '3,1-2';
    } else if (isCalc(slug)) restoreControls();
    else {
      source.value = textExample(slug, t, opts());
      if ($('#revision'))
        $('#revision').value = slug === 'sample-id-checker' ? '001\n002\n002\n004\n005' : revisionExample(t);
    }
    await run();
  }

  $('#run').addEventListener('click', () => guarded(run));
  $('#example').addEventListener('click', () => guarded(example));
  $('#clear').addEventListener('click', () => {
    files = [];
    if (source) source.value = '';
    if ($('#revision')) $('#revision').value = '';
    restoreControls();
    invalidate();
    rows();
    say(t('已清空。', 'Cleared.'));
    (source || $('#file-picker') || $('#value'))?.focus();
  });
  editor.addEventListener('input', (e) => {
    if (e.target.type !== 'file') invalidate();
  });
  editor.addEventListener('change', (e) => {
    if (e.target.type === 'file') return;
    invalidate();
    if (e.target.id === 'quantity') updateUnits();
    enableOptions();
  });
  if (fileMode) {
    const input = $('#file-picker'),
      drop = $('#drop');
    input.addEventListener('change', () => {
      const picked = [...input.files];
      input.value = '';
      guarded(() => addFiles(picked));
    });
    for (const name of ['dragenter', 'dragover', 'dragleave', 'drop'])
      drop.addEventListener(name, (e) => {
        e.preventDefault();
        drop.classList.toggle('drag', name === 'dragover' || name === 'dragenter');
        if (name === 'drop') guarded(() => addFiles([...e.dataTransfer.files]));
      });
  } else if (source) {
    $('#text-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      guarded(async () => {
        if (file.size > 8 * 1024 * 1024)
          throw Error(t('文本文件上限为 8 MiB。', 'Text files may be up to 8 MiB.'));
        const bytes = new Uint8Array(await file.arrayBuffer());
        const encoding =
          bytes[0] === 0xff && bytes[1] === 0xfe
            ? 'utf-16le'
            : bytes[0] === 0xfe && bytes[1] === 0xff
              ? 'utf-16be'
              : 'utf-8';
        let value;
        try {
          value = new TextDecoder(encoding, { fatal: true }).decode(bytes);
        } catch {
          throw Error(
            t('请将文本另存为 UTF-8 或带 BOM 的 UTF-16。', 'Save the text as UTF-8 or UTF-16 with a BOM.'),
          );
        }
        if (value.length > 2_000_000)
          throw Error(t('单次最多处理 200 万字符。', 'The limit is 2 million characters.'));
        source.value = value;
        invalidate();
        say(file.name);
      });
    });
  }
  $('#copy').addEventListener('click', async () => {
    if (outputText === null) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(outputText);
      else {
        const tmp = element('textarea');
        tmp.value = outputText;
        document.body.append(tmp);
        tmp.select();
        const ok = document.execCommand('copy');
        tmp.remove();
        if (!ok) throw Error();
      }
      say(t('已复制到剪贴板。', 'Copied to clipboard.'));
    } catch {
      say(
        t('剪贴板不可用，可下载完整文本。', 'Clipboard unavailable. Download the full text instead.'),
        true,
      );
    }
  });
  if (slug === 'unit-converter') updateUnits(true);
  enableFigureSettings(editor, t, say, invalidate);
  enableOptions();
  document.body.dataset.ready = 'true';
  if (new URLSearchParams(location.search).get('example') === '1') guarded(example);
}
