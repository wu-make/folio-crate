import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tools } from '../src/catalog.js';
import { renderPage, route, gh, esc } from './templates.mjs';

const output = path.resolve('dist');
const rawBase =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  process.env.CF_PAGES_URL ||
  'https://wu-make.github.io/folio-crate/';
const canonical = new URL(rawBase);
if (!['http:', 'https:'].includes(canonical.protocol) || canonical.search || canonical.hash)
  throw Error('SITE_URL must be an HTTP(S) site root.');
const base = canonical.href.replace(/\/?$/, '/');
await rm(output, { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
await cp('public', 'dist/assets', { recursive: true });
await cp('src/site.css', 'dist/assets/site.css');
const fonts = [
  ['baskervville', '400', 'baskervville'],
  ['dm-sans', '400', 'dm-sans'],
  ['dm-sans', '700', 'dm-sans-bold'],
];
for (const [family, weight, name] of fonts) {
  await cp(
    'node_modules/@fontsource/' + family + '/files/' + family + '-latin-' + weight + '-normal.woff2',
    'dist/assets/' + name + '.woff2',
  );
}
const bundles = await build({
  entryPoints: {
    home: 'src/home.js',
    media: 'src/media-page.js',
    text: 'src/text-page.js',
    preflight: 'src/preflight-page.js',
  },
  outdir: 'dist/assets',
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  entryNames: '[name]-[hash]',
  chunkNames: 'shared-[hash]',
  loader: { '.png': 'dataurl', '.webp': 'dataurl' },
  target: ['es2022'],
  charset: 'utf8',
  metafile: true,
  legalComments: 'eof',
});
const asset = {};
for (const [file, meta] of Object.entries(bundles.metafile.outputs)) {
  if (meta.entryPoint)
    asset[path.basename(file).split('-')[0]] = path.relative('dist', file).split(path.sep).join('/');
}
const slugs = ['', ...tools.map((i) => i.slug), 'privacy'];
for (const lang of ['zh', 'en']) {
  const t = (zh, en) => (lang === 'en' ? en : zh);
  for (const slug of slugs) {
    const item = tools.find((i) => i.slug === slug);
    const directory = route(lang, slug);
    const root = '../'.repeat(directory.split('/').filter(Boolean).length) || './';
    await mkdir(path.join('dist', directory), { recursive: true });
    await writeFile(
      path.join('dist', directory, 'index.html'),
      renderPage({ lang, slug, item, root, base, asset, t }),
    );
  }
}
const urls = ['zh', 'en'].flatMap((lang) => slugs.map((slug) => base + route(lang, slug)));
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => '  <url><loc>' + esc(url) + '</loc></url>').join('\n') +
    '\n</urlset>\n',
);
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + base + 'sitemap.xml\n');
await writeFile(
  'dist/llms.txt',
  '# FolioCrate · 稿件匣\n\n> An open-source, browser-local manuscript workbench. Files stay on the device. MIT licensed.\n\n- [Source and documentation](' +
    gh +
    ')\n- [中文目录](' +
    base +
    ')\n- [English directory](' +
    base +
    'en/)\n- [Data handling](' +
    base +
    'en/privacy/)\n\n## Tools\n\n' +
    tools
      .map(
        (i) =>
          '- [' +
          i.en[0] +
          '](' +
          base +
          route('en', i.slug) +
          ') · [' +
          i.zh[0] +
          '](' +
          base +
          route('zh', i.slug) +
          ') — ' +
          i.en[1],
      )
      .join('\n') +
    '\n',
);
await writeFile('dist/.nojekyll', '');
await cp('LICENSE', 'dist/LICENSE.txt');
const packages = [
  'pdf-lib',
  '@pdf-lib/standard-fonts',
  '@pdf-lib/upng',
  'pako',
  'tslib',
  'fflate',
  'diff',
  'lossless-json',
  'papaparse',
  'exifreader',
  'lucide-static',
  '@fontsource/dm-sans',
  '@fontsource/baskervville',
];
const notices = [];
for (const pkg of packages) {
  const directory = 'node_modules/' + pkg;
  const files = await readdir(directory);
  const license =
    files.find((x) => /^(license|licence|copying)(\.md|\.txt)?$/i.test(x)) ||
    files.find((x) => /^license/i.test(x));
  if (!license) throw Error('Missing license for ' + pkg);
  notices.push(pkg + '\n\n' + (await readFile(path.join(directory, license), 'utf8')));
  if (pkg === 'exifreader') {
    const { version } = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'));
    notices.push(
      'Source for the bundled ExifReader version: https://registry.npmjs.org/exifreader/-/exifreader-' +
        version +
        '.tgz',
    );
  }
}
await writeFile('dist/THIRD-PARTY.txt', notices.join('\n\n——————————————————————————\n\n'));
console.log('Built ' + urls.length + ' static pages for ' + base);
