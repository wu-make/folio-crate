// Keep labels, examples and defaults beside their controls. All examples are
// self-contained; opening one never needs an external lookup.
export const isFileTool = (slug) =>
  [
    'figure-dpi-checker',
    'figure-plate',
    'image-converter',
    'merge-pdf',
    'split-pdf',
    'images-to-pdf',
  ].includes(slug);
export const isCalc = (slug) => ['figure-size', 'unit-converter'].includes(slug);
export const isPdfInput = (slug) => ['merge-pdf', 'split-pdf'].includes(slug);
export const singleFile = (slug) => ['image-converter', 'split-pdf'].includes(slug);
export const unitNames = {
  length: ['长度', 'Length'],
  mass: ['质量', 'Mass'],
  volume: ['体积', 'Volume'],
  time: ['时间', 'Time'],
  pressure: ['压强', 'Pressure'],
  temperature: ['温度', 'Temperature'],
};
const num = (key, label, value, attrs = {}) => ({ key, label, value, type: 'number', attrs });
const txt = (key, label, value) => ({ key, label, value, type: 'text' });
const sel = (key, label, choices, value) => ({
  key,
  label,
  choices,
  value: value ?? choices[0][0],
  type: 'select',
});

export function controls(slug, t) {
  const delim = sel(
    'delimiter',
    t('分隔符', 'Delimiter'),
    [
      ['comma', t('逗号 CSV', 'Comma (CSV)')],
      ['tab', t('制表符 TSV', 'Tab (TSV)')],
    ],
    slug === 'markdown-table' ? 'tab' : 'comma',
  );
  switch (slug) {
    case 'figure-dpi-checker':
      return [
        num('width', t('每张成图的印刷宽度 (mm)', 'Final width per figure (mm)'), 85, {
          min: 1,
          max: 1000,
          step: 'any',
        }),
        num('dpi', t('目标分辨率 (PPI)', 'Target resolution (PPI)'), 300, { min: 1, max: 2400 }),
      ];
    case 'figure-plate':
      return [
        sel('columns', t('排版', 'Layout'), [
          ['2', t('双列图版', 'Two columns')],
          ['1', t('单列长图', 'One column')],
        ]),
        num('width', t('成品宽度 (mm)', 'Print width (mm)'), 180, { min: 20, max: 500, step: 'any' }),
        num('dpi', t('分辨率 (DPI)', 'Resolution (DPI)'), 300, { min: 72, max: 1200 }),
        sel('labels', t('面板字母', 'Panel letters'), [
          ['yes', 'A, B, C…'],
          ['no', t('关闭', 'Off')],
        ]),
        sel('format', t('导出格式', 'Output format'), [
          ['png', 'PNG'],
          ['tiff', 'TIFF (RGB · Deflate)'],
        ]),
      ];
    case 'image-converter':
      return [
        sel('format', t('导出格式', 'Format'), [
          ['jpeg', 'JPEG'],
          ['png', 'PNG'],
          ['webp', 'WebP'],
        ]),
        num('edge', t('长边上限 (px)', 'Longest edge (px)'), 1600, { min: 1, max: 16384 }),
        num('quality', t('有损质量 (%)', 'Lossy quality (%)'), 82, { min: 1, max: 100 }),
      ];
    case 'split-pdf':
      return [
        txt('pages', t('页码范围（留空为全部）', 'Page range (blank = all)'), ''),
        sel('mode', t('导出方式', 'Output'), [
          ['pdf', t('合成一份 PDF', 'One PDF')],
          ['zip', t('每页一份，打包 ZIP', 'One PDF per page, ZIP')],
        ]),
      ];
    case 'images-to-pdf':
      return [
        sel('paper', t('页面尺寸', 'Page size'), [
          ['a4', 'A4'],
          ['image', t('随图尺寸', 'Match each image')],
        ]),
      ];
    case 'figure-size':
      return [
        sel('direction', t('换算方向', 'Direction'), [
          ['mm-px', 'mm → px'],
          ['px-mm', 'px → mm'],
        ]),
        num('value', t('输入宽度', 'Input width'), 85, { min: 0.000001, step: 'any' }),
        num('dpi', t('分辨率 (DPI)', 'Resolution (DPI)'), 300, { min: 1, step: 'any' }),
      ];
    case 'doi-extractor':
      return [
        sel('style', t('清单格式', 'List format'), [
          ['id', 'DOI'],
          ['url', 'https://doi.org/…'],
        ]),
      ];
    case 'csv-json':
      return [
        sel('direction', t('换算方向', 'Direction'), [
          ['to-json', 'CSV / TSV → JSON'],
          ['from-json', 'JSON → CSV / TSV'],
        ]),
        delim,
      ];
    case 'markdown-table':
      return [
        delim,
        sel('style', t('导出格式', 'Output format'), [
          ['md', 'Markdown'],
          ['html', 'HTML'],
        ]),
      ];
    case 'json-formatter':
      return [
        sel('indent', t('缩进', 'Indentation'), [
          ['2', t('2 个空格', '2 spaces')],
          ['4', t('4 个空格', '4 spaces')],
          ['0', t('紧凑', 'Compact')],
        ]),
      ];
    case 'unit-converter':
      return [
        sel(
          'quantity',
          t('物理量', 'Quantity'),
          Object.entries(unitNames).map(([k, names]) => [k, t(...names)]),
          'volume',
        ),
        num('value', t('数值', 'Value'), 250, { step: 'any' }),
        sel('from', t('从', 'From'), [['µL', 'µL']]),
        sel('to', t('换算为', 'To'), [['mL', 'mL']]),
      ];
    default:
      return [];
  }
}

const sampleTable = 'station,replicate,depth_m\nS1,001,2.4\nS2,002,1.8\nS3,003,0.9';
export function textExample(slug, t, opt) {
  switch (slug) {
    case 'sample-id-checker':
      return '001\n002\n003\n004';
    case 'bibtex-formatter':
      return '@article{shore2026,\n title={A {Coastal} Transect}, author={Rivera, Jo and Lin, Mei},year={2026}\n}\n\n@misc{fieldnotes, title={Field Notes}, year={2026}}';
    case 'doi-extractor':
      return 'Metropolis et al. (1953). doi:10.1063/1.1699114.\nShannon (1948). https://doi.org/10.1002/j.1538-7305.1948.tb01338.x\nRepeated: https://doi.org/10.1063/1.1699114';
    case 'word-count':
      return (
        t('岸线调查记录了七个站点。', 'Seven stations mark the coastal transect.') +
        '\n\nTransect A includes seven stations at low tide.'
      );
    case 'text-diff':
      return t(
        '沿岸设置六个站点。\n每站采样两次。',
        'Six stations follow the shore.\nEach station was sampled twice.',
      );
    case 'csv-json':
      return opt.direction === 'from-json'
        ? '[{"station":"S1","replicate":"001","depth_m":"2.4"},{"station":"S2","replicate":"002","depth_m":"1.8"}]'
        : sampleTable.replaceAll(',', opt.delimiter === 'tab' ? '\t' : ',');
    case 'markdown-table':
      return sampleTable.replaceAll(',', opt.delimiter === 'comma' ? ',' : '\t');
    case 'json-formatter':
      return '{"transect":"North shore","record_id":9007199254740993123,"stations":["S1","S2","S3"],"scale":1.20e-3}';
    default:
      return '';
  }
}
export const revisionExample = (t) =>
  t(
    '沿岸设置七个站点。\n每站采样两次。\n补录潮位。',
    'Seven stations follow the shore.\nEach station was sampled twice.\nTide height was recorded.',
  );
