export const groups = {
  figures: { icon: 'layers', zh: '图版与图像', en: 'Figures & images' },
  pdf: { icon: 'files', zh: 'PDF 附件', en: 'PDF documents' },
  writing: { icon: 'book-open', zh: '文稿与引文', en: 'Writing & references' },
  data: { icon: 'table-2', zh: '表格与数据', en: 'Tables & data' },
};

// Each page has the same stable slug in both languages.
function tool(slug, group, icon, tags, zh, en) {
  return { slug, group, icon, tags, zh, en };
}

export const tools = [
  tool(
    'figure-dpi-checker',
    'figures',
    'scan-line',
    '论文投稿图片预检 分辨率 清晰度 像素 标签 科研配图 有效PPI 印刷宽度 批量 TIFF PNG JPEG WebP image DPI checker figure resolution checker effective PPI print size batch CSV',
    [
      '投稿图片 DPI 预检',
      '按成品宽度批量检查图片，逐张看有效 PPI、还差多少像素，并下载 CSV 清单。',
      '加入 PNG、JPEG、WebP 或经典 TIFF，填写每张图的最终排印宽度和目标 PPI。宽度不同的图可以分批检查。',
      '按显示方向读取像素尺寸，TIFF 读取首页。嵌入密度单独列示。结果只核对当前图像的像素宽度，原始细节、字体和期刊的其他要求仍需另行检查。',
    ],
    [
      'Figure DPI checker',
      'Batch-check images at their final print width. See effective PPI, missing pixels and a downloadable CSV report.',
      'Add PNG, JPEG, WebP or classic TIFF files. Enter the final width of each image and your target PPI. Check figures with different print widths in separate batches.',
      'Dimensions follow display orientation. TIFF uses the first image. Embedded density is reported separately. The check covers current pixel width. Original detail, lettering and other journal requirements need their own review.',
    ],
  ),
  tool(
    'figure-plate',
    'figures',
    'panels-top-left',
    '多图拼接 长图 组图 拼版 multi-panel figure maker stitch manuscript PNG DPI',
    [
      '多图拼版',
      '把图像排成单列或双列，标上 A、B、C，按投稿宽度导出 PNG 或无损 TIFF。',
      '按阅读顺序加入图像。设置栏数、成品宽度和分辨率，再生成图版。',
      'PNG 和 8 位 RGB TIFF 均写入打印密度。TIFF 使用 Deflate 无损压缩。生成时会提示哪些原图在排版后被放大。',
    ],
    [
      'Figure plate maker',
      'Arrange panels in one or two columns, add letters and export a PNG or lossless TIFF at a specified print width.',
      'Add images in reading order. Set columns, print width and resolution, then build the plate.',
      'Both PNG and 8-bit RGB TIFF carry print density. TIFF uses lossless Deflate compression. The result flags source panels that were enlarged.',
    ],
  ),
  tool(
    'image-converter',
    'figures',
    'image-down',
    '图片压缩 图片格式转换 resize compress JPEG PNG WebP',
    [
      '图片压缩与转格式',
      '限制长边，调整有损质量，在 JPEG、PNG 和 WebP 之间转换。',
      '选一张图，设置像素上限和目标格式。生成后可对比文件体积。',
      '只处理静态画面。JPEG 用白底承接透明区域。保留原图，导出的是重新编码的副本。',
    ],
    [
      'Image compressor & converter',
      'Resize the longest edge and convert a still image to JPEG, PNG or WebP.',
      'Choose an image, an edge limit and a format. Compare the file sizes before downloading.',
      'Processes a still frame. JPEG exports use a white background for transparency. The original stays on disk.',
    ],
  ),
  tool(
    'figure-size',
    'figures',
    'ruler',
    'DPI PPI 像素 毫米 分辨率 print dimensions pixels per inch',
    [
      '图幅与分辨率换算',
      '按版面宽度算所需像素，或用现有像素反算可印宽度。',
      '选换算方向，填入宽度和目标 DPI。毫米换像素时向上取整。',
      '1 英寸等于 25.4 毫米。请按目标期刊规定填写宽度和分辨率。',
    ],
    [
      'Print size & DPI calculator',
      'Find the pixel width for a figure, or the print width your existing image can cover.',
      'Choose a direction and enter a width and target DPI. Required pixel widths round up.',
      'One inch is 25.4 mm. Use the width and resolution specified by your publisher.',
    ],
  ),
  tool(
    'merge-pdf',
    'pdf',
    'files',
    'PDF 合并 reorder combine PDF supplementary materials',
    [
      '合并 PDF',
      '把正文、附录和补充材料按选定顺序合成一个 PDF。',
      '加入两份或更多 PDF，用上下箭头调整顺序，再生成附件。',
      '复制原始页面和尺寸。书签、附件、签名等文档级结构不随页复制；请先将表单导出为普通 PDF。',
    ],
    [
      'Merge PDFs',
      'Combine a manuscript, appendix and supporting documents into a single PDF in your chosen order.',
      'Add at least two PDFs. Move files up or down and generate the combined document.',
      'Copies original pages and sizes. Document-level bookmarks, attachments and signatures do not travel with pages. Export forms as plain PDFs first.',
    ],
  ),
  tool(
    'split-pdf',
    'pdf',
    'scissors',
    'PDF 拆分 提取页 分割 extract reorder split PDF archive ZIP',
    [
      '拆分与提取 PDF',
      '按页码抽取、重排，或将选中页分别存为 PDF 并打包 ZIP。',
      '输入 3,1-2 可把第 3 页放在首页。留空选取全部页面。',
      '页码从 1 开始，可以重复。操作针对普通 PDF 页面；加密文件需先自行解锁。',
    ],
    [
      'Split & extract PDF pages',
      'Extract or reorder a page range, or save each chosen page as a PDF in a ZIP.',
      'Enter 3,1-2 to move page three to the front. Leave the range empty to select every page.',
      'Page numbers start at one and may repeat. Use plain PDF pages. Unlock encrypted documents first.',
    ],
  ),
  tool(
    'images-to-pdf',
    'pdf',
    'images',
    '图片转PDF 照片转 PDF JPG PNG WEBP images to PDF A4',
    [
      '图片转 PDF',
      '一图一页，把照片或扫描件装进同一份 PDF，可选 A4 或随图尺寸。',
      '加入图像，调整顺序，选择页面尺寸。A4 会留白并完整容纳每张图。',
      '按图尺寸模式以 96 像素每英寸换算。图像保留纵横比，输出为图像型 PDF。',
    ],
    [
      'Images to PDF',
      'Pack photos or scans into one PDF, using A4 sheets or pages sized to each image.',
      'Add images, arrange the order and choose a page size. A4 fits the full image inside the margins.',
      'Image-sized pages use 96 pixels per inch. The PDF contains raster pages with their original aspect ratios.',
    ],
  ),
  tool(
    'bibtex-formatter',
    'writing',
    'library',
    'BibTeX 格式化 .bib citation keys LaTeX bibliography',
    [
      'BibTeX 整理',
      '统一字段缩进，找出重名引用键，保留原有条目和字段顺序。',
      '粘贴 BibTeX 或打开 .bib 文件，整理后复制到文献库。',
      '保留宏、字符串拼接、大小写保护花括号和条目外的注释。重复键会提示并保留。',
    ],
    [
      'BibTeX formatter',
      'Align field indentation and flag duplicate citation keys while keeping entry and field order.',
      'Paste BibTeX or open a .bib file. Copy the formatted entries back into your library.',
      'Keeps macros, concatenated values, case-protecting braces and comments between entries. Duplicate keys stay in the output.',
    ],
  ),
  tool(
    'doi-extractor',
    'writing',
    'link',
    'DOI 提取 去重 bibliography DOI list references resolver',
    [
      'DOI 提取与去重',
      '从参考文献中找出常见 DOI，按首次出现的顺序导出清单。',
      '粘贴文献或 DOI 链接，可输出原始标识符或 doi.org 链接。',
      '按大小写无关的键去重，清理常见引文尾标点。离线模式不查询 DOI 注册状态。',
    ],
    [
      'DOI extractor',
      'Pull common DOI identifiers from references and remove repeats in first-seen order.',
      'Paste citations or DOI URLs. Choose identifiers or doi.org links for the result.',
      'Matching ignores case and trims common citation punctuation. Registration status requires a separate lookup.',
    ],
  ),
  tool(
    'word-count',
    'writing',
    'whole-word',
    '中英文 字数统计 mixed language abstract word count Chinese English',
    [
      '中英文字数统计',
      '分别计算汉字、其他词和非空白字符，核对双语摘要的长度。',
      '粘贴摘要或打开纯文本，查看汉字、词、字符和段落四项明细。',
      '一个汉字计一字。其他连续字母或数字按词计，词内连字符和撇号保留。空行划分段落。',
    ],
    [
      'Chinese & English word count',
      'Count Han characters, other words and non-space characters in a bilingual abstract.',
      'Paste an abstract or open a text file to see four separate counts.',
      'Each Han character counts once. Other letter or digit runs count as words, including internal hyphens and apostrophes. Blank lines separate paragraphs.',
    ],
  ),
  tool(
    'text-diff',
    'writing',
    'git-compare',
    '文稿对照 文本比较 local text diff revision line compare',
    [
      '文稿逐行对照',
      '并排输入两个版本，标出新增与删去的行，导出带标记的纯文本。',
      '把旧稿放在第一栏，修改稿放在第二栏。每段另起一行更容易定位。',
      '逐行比较，保留空格差异。适合核对自己手里的两份文本。',
    ],
    [
      'Compare text revisions',
      'Compare two drafts line by line and export a plain-text copy of the marked changes.',
      'Put the earlier draft first and the revision second. A separate line per paragraph makes changes easier to locate.',
      'The comparison is line-based and counts whitespace changes. It compares the two supplied texts.',
    ],
  ),
  tool(
    'sample-id-checker',
    'data',
    'list-checks',
    '样本编号核对 实验清单 缺失 重复 sample ID list comparison missing extra duplicate identifiers',
    [
      '样本编号核对',
      '核对送样清单与结果清单，查出缺少、额外和重复的样本编号。',
      '从表格中复制两列编号，各贴入一栏，每行一个，跳过列名。下载 CSV 可查看每个编号在两边的出现次数。',
      '忽略空行与编号两端的空白。区分大小写，保留前导零。重复指同一编号在任一清单出现两次或更多。用表格软件打开 CSV 时，将编号列导入为文本。CSV 会在可能触发公式的编号前加单引号。',
    ],
    [
      'Sample ID list checker',
      'Compare expected and observed sample IDs. Find missing, extra and repeated identifiers before sharing a dataset.',
      'Paste one column from each sheet, one ID per line, without the header. Download the CSV for counts in both lists.',
      'Blank lines and surrounding whitespace are ignored. Matching is case-sensitive and preserves leading zeros. An ID is repeated if either list contains it more than once. Import the ID column as text in spreadsheet software. Formula-like IDs are prefixed with an apostrophe in the CSV.',
    ],
  ),
  tool(
    'csv-json',
    'data',
    'braces',
    'CSV TSV JSON 转换 converter quoted fields strings leading zeros',
    [
      'CSV / TSV 与 JSON 互转',
      '在有表头的数据表和 JSON 对象数组之间转换，保住编号前导零。',
      '选择方向和分隔符，再粘贴数据。表格转 JSON 时所有单元格按文本处理。',
      '表头须唯一且非空。反向转换接受扁平记录；嵌套值会提示处理。',
    ],
    [
      'CSV / TSV ↔ JSON',
      'Convert a table with headers to a JSON record array and back, preserving leading zeros in table cells.',
      'Choose the direction and delimiter, then paste the data. Table cells enter JSON as strings.',
      'Headers must be unique and non-empty. Reverse conversion takes flat records and flags nested values.',
    ],
  ),
  tool(
    'markdown-table',
    'data',
    'table-2',
    'CSV TSV Excel Markdown HTML table converter 表格转换',
    [
      'Markdown / HTML 表格',
      '把电子表格复制出的制表符文本或 CSV 变成可粘贴的表格源码。',
      '从表格软件复制单元格，选择制表符；CSV 文件选择逗号。',
      '首行作为表头。Markdown 转义竖线并保留换行，HTML 会转义单元格内的标签。',
    ],
    [
      'Markdown / HTML table maker',
      'Turn CSV or spreadsheet cells into a Markdown table or escaped HTML source.',
      'Paste from a spreadsheet and select tabs, or select commas for CSV files.',
      'The first row becomes the header. Markdown escapes pipes and preserves line breaks. HTML escapes cell markup.',
    ],
  ),
  tool(
    'json-formatter',
    'data',
    'brackets',
    'JSON 格式化 压缩 JSON formatter minifier lossless big integer',
    [
      'JSON 格式化',
      '展开或压成一行，保留长整数和科学计数法的数字文本。',
      '粘贴标准 JSON，选择缩进或紧凑模式，再复制或下载。',
      '输入须为标准 JSON；注释、尾逗号和重复对象键会报错。',
    ],
    [
      'JSON formatter',
      'Indent or minify JSON while retaining the written form of long integers and exponents.',
      'Paste standard JSON, choose indentation or compact mode and copy or save the result.',
      'Supply standard JSON. Comments, trailing commas and duplicate object keys produce errors.',
    ],
  ),
  tool(
    'unit-converter',
    'data',
    'arrow-right-left',
    '单位换算 SI 长度 质量 体积 时间 压强 温度 length mass volume pressure temperature',
    [
      '常用单位换算',
      '在长度、质量、体积、时间、压强和温度六类单位内换算。',
      '选物理量、原单位与目标单位，再输入数值。支持科学计数法。',
      '温度换算同时处理比例与零点偏移。结果最多显示 12 位有效数字。',
    ],
    [
      'Lab unit converter',
      'Convert length, mass, volume, time, pressure and temperature within each quantity.',
      'Choose a quantity and two units, then enter a value. Scientific notation is supported.',
      'Temperature conversion includes scale and offset. Results display up to 12 significant figures.',
    ],
  ),
];

export const findTool = (slug) => tools.find((item) => item.slug === slug);
