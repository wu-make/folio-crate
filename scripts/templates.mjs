import fs from 'node:fs';
import { groups, tools } from '../src/catalog.js';
import { controls, isCalc, isFileTool, isPdfInput, singleFile } from '../src/options.js';

const icons = JSON.parse(fs.readFileSync('node_modules/lucide-static/icon-nodes.json', 'utf8'));
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
export function icon(name, size = 20) {
  const contents = icons[name];
  if (!contents) throw Error('Unknown icon: ' + name);
  return `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${contents
    .map(
      ([tag, attrs]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + esc(v) + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`;
}

export const gh = 'https://github.com/wu-make/folio-crate';
export const route = (lang, slug = '') =>
  (lang === 'en' ? 'en/' : '') + (slug === 'privacy' ? 'privacy/' : slug ? 'tools/' + slug + '/' : '');
const brand = `<span class="crate" aria-hidden="true"><i></i><i></i><i></i></span><span class="wordmark">FolioCrate</span>`;

function header({ lang, slug, root, t }) {
  const home = root + route(lang);
  return `<a class="skip" href="#main">${t('跳到正文', 'Skip to content')}</a><header class="top"><div class="wrap top-inner">
  <a class="brand" href="${home}" aria-label="FolioCrate · 稿件匣">${brand}</a>
  <nav aria-label="${t('主导航', 'Main navigation')}"><a class="nav-index" href="${home}#directory">${t('工具目录', 'Tools')}</a><a class="nav-privacy" href="${root + route(lang, 'privacy')}">${t('隐私说明', 'Privacy')}</a>
  <a class="lang" hreflang="${lang === 'en' ? 'zh-CN' : 'en'}" href="${root + route(lang === 'en' ? 'zh' : 'en', slug)}">${t('English', '中文')}</a>
  <a class="repo" href="${gh}">GitHub ${icon('arrow-up-right', 15)}</a></nav></div></header>`;
}

function footer({ lang, root, t }) {
  return `<footer><div class="wrap foot"><a class="brand" href="${root + route(lang)}">${brand}</a><span>${t('稿件匣 · 开源科研交稿工具', 'Open-source tools for manuscript preparation')}</span><div><a href="${root + route(lang, 'privacy')}">${t('隐私说明', 'Privacy')}</a><a href="${gh}/blob/main/LICENSE">MIT</a><a href="${gh}/issues">${t('反馈', 'Issues')} ↗</a></div></div></footer>`;
}

function card(item, ctx) {
  const { lang, root } = ctx,
    [name, summary] = item[lang],
    group = groups[item.group];
  return `<a class="tool-card g-${item.group}" data-card data-group="${item.group}" data-search="${esc([item.slug, item.tags, ...item.zh.slice(0, 1), ...item.en.slice(0, 1), group.zh, group.en].join(' '))}" href="${root + route(lang, item.slug)}">
    <div class="card-top"><span class="tool-icon">${icon(item.icon, 23)}</span><span>${group[lang]}</span><span class="corner">${icon('arrow-up-right', 17)}</span></div>
    <h3>${esc(name)}</h3><p>${esc(summary)}</p></a>`;
}

function home(ctx) {
  const { lang, root, t } = ctx;
  const example = root + route(lang, 'figure-plate') + '?example=1';
  return `<main id="main"><section class="hero wrap"><div class="hero-copy">
    <span class="local"><i></i>${t('浏览器本地处理', 'Runs in your browser')}</span>
    <h1>${t('交稿前的<br><em>研究工具箱</em>', 'The submission<br><em>workbench.</em>')}</h1>
    <p>${t(`按投稿宽度查图片分辨率，拼图版、整理 PDF、核对引文与数据表。${tools.length} 个工具都在本机运行。`, `Check figure resolution at print size, assemble panels, arrange PDFs and tidy references and tables. All ${tools.length} tools run on your device.`)}</p>
    <div class="hero-actions"><a class="btn primary" href="${root + route(lang, 'figure-dpi-checker')}">${t('检查投稿图片', 'Check figure DPI')} ${icon('arrow-right', 17)}</a><a class="text-link" href="#directory">${t('浏览全部工具', 'Browse all tools')} ${icon('arrow-down', 16)}</a></div></div>
    <a class="sample-stage" href="${example}" aria-label="${t('打开岸线样带拼版示例', 'Open the coastal transect figure example')}">
      <span class="stage-docket"><b></b>${t('图版样张', 'FIGURE PROOF')}</span>
      <div class="sheet-stack"><div class="under-sheet"></div><div class="proof"><div class="proof-kicker"><span>FIELD NOTES</span><span>FIG. 01</span></div>
      <div class="proof-title">Coastal transect</div><div class="proof-pair"><div><b>A</b><img width="1080" height="702" src="${root}assets/transect-map.webp" alt="${t('带七个站点的模拟岸线地形图', 'Synthetic relief map with seven stations')}"></div><div><b>B</b><img width="1080" height="702" src="${root}assets/transect-profile.webp" alt="${t('同一样带的高程曲线', 'Elevation along the same transect')}"></div></div>
      <div class="proof-foot"><span>180 mm</span><i></i><span>300 DPI</span></div></div></div>
      <span class="stage-caption">${t('试拼岸线样图 · 模拟数据', 'Try the coastal plate · synthetic data')}</span><span class="stage-arrow">${icon('arrow-up-right', 19)}</span>
    </a></section>
    <section id="examples" class="wrap example-strip"><div class="example-head"><h2>${t('交稿前，先试三件事', 'Three checks before submission')}</h2><a class="text-link" href="${root}assets/sample-ids-${lang}.jpg" download>${icon('download', 16)} ${t('下载组会演示图', 'Download demo card')}</a></div><div class="example-links">
    ${[
      [
        'sample-id-checker',
        t('核对样本编号', 'Reconcile sample IDs'),
        t('哪份结果少了？', 'Which sample is missing?'),
        t('缺 003，多 005，002 出现两次。', '003 is missing, 005 is extra and 002 appears twice.'),
      ],
      [
        'figure-dpi-checker',
        t('检查投稿图片', 'Check figure DPI'),
        t('能排进 85 mm 单栏吗？', 'Will it fit an 85 mm column?'),
        t(
          '同样按 300 PPI 排版，较小的图还差 304 px。',
          'At 300 PPI the smaller image falls short by 304 px.',
        ),
      ],
      [
        'split-pdf',
        t('重排 PDF 附件', 'Reorder a PDF'),
        t('能让附录排在最前吗？', 'Can the appendix go first?'),
        t(
          '按 3,1-2 提取，打开下载件先看到 Appendix。',
          'Extract 3,1-2 and the download opens on the appendix.',
        ),
      ],
    ]
      .map(
        ([slug, label, question, answer]) =>
          `<a href="${root + route(lang, slug)}?example=1"><small>${label}</small><h3>${question}</h3><p>${answer}</p><span>${t('运行示例', 'Run example')} ↗</span></a>`,
      )
      .join('')}
    </div></section>
    <section id="directory" class="directory"><div class="wrap"><div class="dir-head"><div><h2>${t('工具目录', 'Tool directory')}</h2><p>${t('按手里的材料，找要做的事。', 'Find a tool for the material on your desk.')}</p></div>
    <label class="search">${icon('search', 19)}<input id="search" type="search" autocomplete="off" placeholder="${t('搜索工具、格式或用途', 'Search tools, formats or tasks')}" aria-label="${t('搜索工具', 'Search tools')}"><kbd>/</kbd></label></div>
    <div class="filters" aria-label="${t('按工具类别筛选', 'Filter tools by category')}"><button type="button" data-filter="all" aria-pressed="true">${t('全部工具', 'All tools')} <span>${tools.length}</span></button>
    ${Object.entries(groups)
      .map(
        ([key, g]) => `<button type="button" data-filter="${key}" aria-pressed="false">${g[lang]}</button>`,
      )
      .join('')}</div>
    <div class="cards" id="cards">${tools.map((item) => card(item, ctx)).join('')}</div><p id="no-tools" hidden>${t('没有匹配的工具。试试 PDF、DPI 或 BibTeX。', 'No tools matched. Try PDF, DPI or BibTeX.')}</p><span class="sr" id="match-count" aria-live="polite"></span>
    </div></section></main>`;
}

function control(o) {
  const field =
    o.type === 'select'
      ? `<select id="${o.key}" name="${o.key}">${o.choices.map(([k, v]) => `<option value="${esc(k)}"${String(o.value) === String(k) ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>`
      : `<input id="${o.key}" name="${o.key}" type="${o.type}" value="${esc(o.value)}" ${Object.entries(
          o.attrs || {},
        )
          .map(([k, v]) => k + '="' + esc(v) + '"')
          .join(' ')} ${o.type === 'number' ? 'required' : ''}>`;
  return `<label class="field"><span>${esc(o.label)}</span>${field}</label>`;
}

function workbench(item, ctx) {
  const { lang, root, t } = ctx,
    { slug } = item,
    [name, summary, how, scope] = item[lang];
  const isFile = isFileTool(slug),
    calc = isCalc(slug);
  const preflight = slug === 'figure-dpi-checker';
  const shareable = preflight || slug === 'figure-plate';
  const imageTypes = '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp';
  const accept = isPdfInput(slug)
    ? '.pdf,application/pdf'
    : imageTypes + (preflight ? ',.tif,.tiff,image/tiff' : '');
  const related = tools.filter((x) => x.slug !== slug && x.group === item.group).slice(0, 2);
  const runLabel = preflight
    ? t('检查图片', 'Check figures')
    : isFile
      ? t('生成文件', 'Generate file')
      : calc
        ? t('计算结果', 'Calculate')
        : t('处理文本', 'Process text');
  const settings = controls(slug, t);
  return `<main class="wrap tool-page" id="main"><div class="crumb"><a href="${root + route(lang)}#directory">${t('工具目录', 'Tools')}</a> ${icon('chevron-right', 14)} <span>${groups[item.group][lang]}</span></div>
    <div class="tool-intro g-${item.group}"><span class="tool-icon">${icon(item.icon, 29)}</span><div><h1>${esc(name)}</h1><p>${esc(summary)}</p></div></div>
    <noscript><p>${t('请启用 JavaScript 以在本机运行工具。', 'Enable JavaScript to run the tool locally.')}</p></noscript>
    <div class="workspace"><section class="panel input-panel"><div class="panel-head"><h2>${calc ? t('换算条件', 'Parameters') : t('输入材料', 'Input')}</h2><button class="btn secondary small" id="example" type="button">${icon('flask-conical', 15)} ${t('载入示例', 'Load example')}</button></div>
    <fieldset id="editor"><legend class="sr">${t('输入与设置', 'Input and settings')}</legend>
    ${
      isFile
        ? `<div class="dropbox" id="drop"><input id="file-picker" type="file" accept="${accept}" class="file-overlay" aria-label="${t('选择文件', 'Choose files')}" ${singleFile(slug) ? '' : 'multiple'}><span class="drop-icon">${icon('folder-open', 29)}</span>
      <strong>${t('选择文件，或拖到这里', 'Choose files or drop them here')}</strong><small>${isPdfInput(slug) ? 'PDF' : preflight ? 'PNG · JPEG · WebP · TIFF' : 'PNG · JPEG · WebP'}　/　≤ 64 MiB</small></div><ol id="file-list" class="file-list"></ol>`
        : calc
          ? ''
          : `<div class="source-label"><label for="source">${slug === 'sample-id-checker' ? t('送样清单（每行一个编号）', 'Expected IDs (one per line)') : slug === 'text-diff' ? t('旧稿', 'Earlier draft') : t('原文', 'Source text')}</label><label class="load-text">${icon('folder-open', 15)} ${t('打开文本', 'Open file')}<input id="text-file" class="file-overlay" type="file" accept=".txt,.csv,.tsv,.bib,.md,.json,.html,text/*,application/json" aria-label="${t('打开文本文件', 'Open text file')}"></label></div>
      <textarea id="source" spellcheck="false" placeholder="${t('粘贴内容，或点击「载入示例」…', 'Paste your content, or load the example…')}"></textarea>
      ${['sample-id-checker', 'text-diff'].includes(slug) ? `<label class="field"><span>${slug === 'sample-id-checker' ? t('结果清单（每行一个编号）', 'Observed IDs (one per line)') : t('修改稿', 'Revised draft')}</span><textarea id="revision" spellcheck="false"></textarea></label>` : ''}`
    }
    ${settings.length ? '<div class="controls">' + settings.map(control).join('') + '</div>' : ''}
    <div class="action-row"><button type="button" class="btn primary" id="run">${runLabel} ${icon('arrow-right', 17)}</button><button type="button" class="quiet" id="clear">${t('清空', 'Clear')}</button>${shareable ? `<button type="button" id="share-settings" class="text-link share-settings">${icon('link', 15)} ${t('分享规格', 'Share settings')}</button>` : ''}</div></fieldset>
    ${shareable ? `<label id="share-box" class="field" hidden><span>${t('复制规格链接（只包含设置）', 'Copy settings link (settings only)')}</span><input id="share-url" type="url" readonly></label>` : ''}
    <p class="status" role="status" id="status"></p></section>
    <section class="panel output-panel"><div class="panel-head"><h2>${t('处理结果', 'Output')}</h2><span class="local mini"><i></i>${t('仅本机', 'On device')}</span></div>
      <div id="empty-result" class="empty"><span>${icon(isFile ? 'file-output' : 'clipboard-list', 31)}</span><b>${t('等待输入', 'Ready for input')}</b><p>${t('处理完成后可在这里预览或保存。', 'Your result will appear here to review or save.')}</p></div>
      <div id="result" hidden><p id="detail" class="result-detail"></p><div id="preview"></div><div class="result-actions"><a class="btn primary small" id="download" download>${icon('download', 15)} ${preflight ? t('下载 CSV 报告', 'Download CSV report') : t('下载结果', 'Download')}</a><button class="btn secondary small" id="copy" type="button">${icon('copy', 15)} ${t('复制', 'Copy')}</button><a class="result-star" target="_blank" rel="noopener noreferrer" href="${gh}">${icon('star', 15)} ${t('在 GitHub 上收藏', 'Star on GitHub')}</a></div></div>
    </section></div>
    <section class="instructions"><h2>${t('使用说明', 'Using this tool')}</h2><p>${esc(how)}</p><p>${esc(scope)}</p></section>${preflight ? preflightGuide(ctx) : ''}<section class="related"><h2>${t('同类工具', 'Related tools')}</h2><div>${related.map((x) => `<a href="${root + route(lang, x.slug)}">${esc(x[lang][0])} ${icon('arrow-up-right', 15)}</a>`).join('')}</div></section></main>`;
}

function preflightGuide({ lang, root, t }) {
  return `<section class="instructions worked-example" id="print-width"><h2>${t('85 mm 宽的图，300 PPI 需要多少像素？', 'How many pixels do you need for 85 mm at 300 PPI?')}</h2>
    <p>${t('85 ÷ 25.4 × 300 ≈ 1003.94，向上取整是 1004 px。站内示例有一张 1080 px 的原图和一张 700 px 的预览图。在同一宽度下，前者约 322.7 PPI，后者约 209.2 PPI，还差 304 px。', '85 ÷ 25.4 × 300 ≈ 1003.94. Round up to 1004 px. The 1080 px source in the example delivers 322.7 PPI at that width. Its 700 px companion delivers 209.2 PPI and needs 304 more pixels.')}</p>
    <p>${t('文件里的密度标签记录默认打印比例。改变排版宽度，有效 PPI 就会改变。以期刊实际给出的版心和图件类型为准。', 'The embedded density tag describes a default print scale. Effective PPI changes with the width used in the layout. Use the final size and artwork requirements from your publisher.')} <a href="https://journals.plos.org/plosone/s/figures" target="_blank" rel="noopener noreferrer">${t('PLOS ONE 图件指南', 'PLOS ONE figure guidelines')} ↗</a></p>
    <a class="text-link" href="${root + route(lang, 'figure-dpi-checker')}?example=1">${t('载入这两张样图', 'Open these two example images')} ${icon('arrow-up-right', 15)}</a></section>`;
}

function privacy({ lang, root, t }) {
  return `<main id="main" class="wrap privacy-page"><div class="crumb"><a href="${root + route(lang)}">FolioCrate</a> ${icon('chevron-right', 14)} ${t('隐私说明', 'Privacy')}</div>
    <div class="local"><i></i>${t('文件的去向', 'Data handling')}</div>
    <h1>${t('你的文件只在本机处理。', 'Your files stay on your device.')}</h1>
    <h2>${t('打开网页时', 'When you open a page')}</h2><p>${t('托管服务会收到普通网页请求，例如访问的页面、IP 地址和浏览器信息。站内的脚本、字体和示例均由同一站点提供。页面没有广告、分析脚本或账号系统。', 'The host receives normal page requests, including the path, IP address and browser information. Scripts, fonts and examples come from the same site. The pages run without ads, analytics or accounts.')}</p>
    <h2>${t('选择文件后', 'After you select a file')}</h2><p>${t('浏览器在当前标签页内读取并处理内容。页面的内容安全策略将 connect-src 设为 none，禁用脚本发起的数据连接。文件名、文件内容和输出只保存在内存里。点击「分享规格」会生成仅含宽度、分辨率等选项的链接。关闭或刷新页面会清除当前工作。', 'Your browser reads the contents in this tab. A Content Security Policy sets connect-src to none, blocking script-initiated data connections. Filenames, file contents and results stay in memory. Share settings creates a link containing only options such as width and resolution. Reloading or closing the tab clears the workspace.')}</p>
    <h2>${t('保存与自托管', 'Saving and self-hosting')}</h2><p>${t('点击下载会通过浏览器保存副本。复制按钮会将文本写入系统剪贴板。你也可以下载构建好的站点，在自己的电脑上用静态服务器运行。', 'Download saves a copy through your browser. Copy writes text to your system clipboard. You can also serve the prebuilt site from your own computer.')}</p>
    <a class="text-link" href="${gh}#readme">${t('查看源代码与部署方法', 'Read the source and deployment guide')} ${icon('arrow-up-right', 16)}</a></main>`;
}

export function renderPage(ctx) {
  const { lang, item, slug, root, base, t, asset } = ctx;
  const title = item
    ? item[lang][0] + ' · FolioCrate'
    : slug === 'privacy'
      ? t('隐私说明', 'Privacy') + ' · FolioCrate'
      : t(
          '稿件匣 FolioCrate · 科研交稿工具箱，浏览器本地处理',
          'FolioCrate · Private manuscript preparation tools',
        );
  const desc = item
    ? item[lang][1]
    : t(
        '在浏览器本地批量预检投稿图片的有效 PPI、拼 TIFF 图版、合并 PDF 附件、整理 BibTeX 和转换数据表。16 个开源工具，无广告。',
        'Check figure DPI in batches, assemble lossless TIFF plates, merge PDF supplements, format BibTeX and convert data tables. 16 private, ad-free tools for research submissions.',
      );
  const url = base + route(lang, slug),
    alt = base + route(lang === 'en' ? 'zh' : 'en', slug);
  const ld = {
    '@context': 'https://schema.org',
    '@type': item ? 'WebApplication' : slug === 'privacy' ? 'WebPage' : 'CollectionPage',
    name: title,
    description: desc,
    url,
    inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
    ...(item
      ? {
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any with a modern browser',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }
      : {}),
  };
  const script =
    slug === 'figure-dpi-checker'
      ? asset.preflight
      : item
        ? isFileTool(slug)
          ? asset.media
          : asset.text
        : !slug
          ? asset.home
          : '';
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="no-referrer"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#f8f7f1">
<link rel="sitemap" type="application/xml" href="${root}sitemap.xml">
<link rel="canonical" href="${esc(url)}"><link rel="alternate" hreflang="zh-CN" href="${esc(lang === 'zh' ? url : alt)}"><link rel="alternate" hreflang="en" href="${esc(lang === 'en' ? url : alt)}"><link rel="alternate" hreflang="x-default" href="${esc(base + route('zh', slug))}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(base)}assets/${slug === 'sample-id-checker' ? 'sample-ids-' + lang + '.jpg' : slug === 'figure-dpi-checker' ? 'figure-check-' + lang + '.jpg' : 'social.jpg'}"><meta property="og:image:alt" content="${slug === 'sample-id-checker' ? t('样本清单核对演示', 'Sample ID comparison example') : slug === 'figure-dpi-checker' ? t('两张投稿图片按 85 mm 排印的检查结果', 'Two example images checked at an 85 mm print width') : t('稿件匣科研交稿工具箱首页', 'FolioCrate manuscript preparation workbench')}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${root}assets/favicon.png"><link rel="stylesheet" href="${root}assets/site.css"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${script ? `<script type="module" src="${root + script}"></script>` : ''}</head>
<body data-tool="${slug || ''}">${header(ctx)}${item ? workbench(item, ctx) : slug === 'privacy' ? privacy(ctx) : home(ctx)}${footer(ctx)}</body></html>`;
}
