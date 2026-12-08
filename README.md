# FolioCrate · 稿件匣

一张 700 px 宽的图，能排进 85 mm 的单栏吗？如果目标是 300 PPI，还差 **304 px**。把几张图拖进稿件匣，先找出需要回原软件重新导出的那一张，再拼成图版。整理 PDF 附件、引文和数据表也在同一个工作台。

**16 个科研交稿工具 · 文件在本机处理 · 无广告 · MIT 开源**

[打开工具箱](https://wu-make.github.io/folio-crate/)　[试检两张投稿图片 ↗](https://wu-make.github.io/folio-crate/tools/figure-dpi-checker/?example=1)　[下载离线版](https://github.com/wu-make/folio-crate/releases/latest)

Check effective PPI with the batch image DPI checker, then use the figure plate maker to export a lossless TIFF. The PDF merger and BibTeX formatter also run locally. [Read in English →](README.en.md)

[![投稿图片 DPI 预检的真实结果。按 85 mm、300 PPI 检查两张图，一张达到要求，较小的一张还差 304 像素。](public/figure-check-zh.jpg)](https://wu-make.github.io/folio-crate/tools/figure-dpi-checker/?example=1)

示例原图宽 1080 px，文件标注约 180 PPI，按 85 mm 排印时有效分辨率约 **322.7 PPI**。另一张 700 px 的预览图按同样宽度只有 **209.2 PPI**。预检支持 PNG、JPEG、WebP 和经典 TIFF 首页，可把逐图报告交给合作者，也可以只发送规格，让对方用自己的图重跑。[实际导出的 CSV](docs/example-dpi-report.csv) · [带 85 mm / 300 PPI 规格的空工作台](https://wu-make.github.io/folio-crate/tools/figure-dpi-checker/#width=85&dpi=300)

两张表各有 4 个不同样本，编号也可能对不上。试着找出缺少的 `003`、额外的 `005` 和重复的 `002`。[运行编号核对](https://wu-make.github.io/folio-crate/tools/sample-id-checker/?example=1) · [组会演示图与转发文案](docs/share.md)

## 先试一次交稿

1. **把两幅图拼成一张。** 打开岸线样带示例，地形图和高程剖面已经按 A、B 排好。保留双列、180 mm 和 300 DPI，下载得到 **2126 × 794 px** 的 PNG。也可以直接导出带相同像素和打印密度的无损 RGB TIFF。若某块原图需要放大，工作台会列出它的原始宽度和面板所需宽度。[运行示例](https://wu-make.github.io/folio-crate/tools/figure-plate/?example=1) · [PNG 原图](docs/example-plate.png) · [TIFF 原图](docs/example-plate.tif)
2. **把附录提到最前。** PDF 示例有 Manuscript、Methods、Appendix 三页。输入 `3,1-2`，下载的第一页就是 Appendix。选「每页一份」可得到三个按输出顺序命名的 PDF。[运行示例](https://wu-make.github.io/folio-crate/tools/split-pdf/?example=1)
3. **把编号原样交给合作者。** 将样带 CSV 转成 JSON，第一个重复样本编号仍是 `"001"`。带逗号、双引号或换行的单元格也按表格字段读取。[运行示例](https://wu-make.github.io/folio-crate/tools/csv-json/?example=1)

[![拼版工具实际导出的双面板图。A 为岸线地形，B 为同一条样带的高程剖面。](docs/example-plate.png)](https://wu-make.github.io/folio-crate/tools/figure-plate/?example=1#format=tiff)

岸线图和示例文稿使用模拟材料。两张输入图及生成它们的脚本都在仓库里。[示例源文件](examples/)

## 按材料找工具

| 手里的材料 | 打开工具 | 能拿走什么 |
| --- | --- | --- |
| 送样清单与结果表 | [样本编号核对](https://wu-make.github.io/folio-crate/tools/sample-id-checker/) | 缺少、额外和重复的编号，附逐项次数 CSV |
| 待投稿的图片 | [批量图片 DPI 预检](https://wu-make.github.io/folio-crate/tools/figure-dpi-checker/) | 按最终宽度看有效 PPI、缺少的像素和最大可印宽度，导出 CSV 或分享规格 |
| 多张结果图 | [多图拼版](https://wu-make.github.io/folio-crate/tools/figure-plate/) | 单列长图或双列图版，可标 A–Z，导出带打印密度的 PNG 或无损 TIFF |
| 一张过大的图 | [图片压缩与转格式](https://wu-make.github.io/folio-crate/tools/image-converter/) | 按长边缩小，转 JPEG、PNG 或 WebP，可对比前后体积 |
| 期刊版心宽度 | [图幅与 DPI 换算](https://wu-make.github.io/folio-crate/tools/figure-size/) | 由毫米算所需像素，或由现有像素算可印宽度 |
| 正文和多份附件 | [合并 PDF](https://wu-make.github.io/folio-crate/tools/merge-pdf/) | 按所选文件顺序合并，保留每页原始尺寸 |
| 一份多页附件 | [拆分与提取 PDF](https://wu-make.github.io/folio-crate/tools/split-pdf/) | 按页码重排、重复或抽页，另存 PDF 或单页文件 ZIP |
| 照片和扫描件 | [图片转 PDF](https://wu-make.github.io/folio-crate/tools/images-to-pdf/) | 一图一页，选 A4 或随图尺寸 |
| LaTeX 文献库 | [BibTeX 整理](https://wu-make.github.io/folio-crate/tools/bibtex-formatter/) | 统一缩进、提示重复键，保留作者顺序、宏与花括号 |
| 粘贴的参考文献 | [DOI 提取与去重](https://wu-make.github.io/folio-crate/tools/doi-extractor/) | 按首次出现顺序输出 DOI 或 doi.org 链接 |
| 双语摘要 | [中英文字数统计](https://wu-make.github.io/folio-crate/tools/word-count/) | 汉字、其他词、非空白字符和段落的独立计数 |
| 两版文稿 | [逐行对照](https://wu-make.github.io/folio-crate/tools/text-diff/) | 查看增删行，下载带 `+` / `−` 标记的纯文本 |
| CSV、TSV 或 JSON | [表格与 JSON 互转](https://wu-make.github.io/folio-crate/tools/csv-json/) | 转换带表头的表格和扁平对象数组，表格单元格按字符串保留 |
| Excel 复制出的单元格 | [Markdown / HTML 表格](https://wu-make.github.io/folio-crate/tools/markdown-table/) | 可直接粘贴进 README 或文档的表格源码 |
| 一段 JSON | [JSON 格式化与压缩](https://wu-make.github.io/folio-crate/tools/json-formatter/) | 缩进或压成一行，保留长整数和指数的书写形式 |
| 实验读数 | [常用单位换算](https://wu-make.github.io/folio-crate/tools/unit-converter/) | 长度、质量、体积、时间、压强和温度六类换算 |

每个工具都有可单独收藏的中英文网址、输入示例和使用说明。首页支持按用途搜索，例如「前导零」、`BibTeX` 或 `DPI`。[查看首页](docs/home-zh.jpg)

## 文件去哪里了？

选中的文件和输出保存在当前标签页的内存里。网站从同一域名加载脚本、字体和示例，内容安全策略 `connect-src 'none'` 禁止脚本发起数据连接。打开网页时，静态托管商仍会收到普通页面请求。刷新页面会清空工作台，下载的副本保存在你的设备上。[完整隐私说明](https://wu-make.github.io/folio-crate/privacy/)

- 已经打开并加载好的工具断网仍能处理材料。整站离线使用可下载预构建 ZIP，解压后在含 `index.html` 的目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器打开 `http://127.0.0.1:8000/`。[下载最新版本](https://github.com/wu-make/folio-crate/releases/latest)
- PDF 合并、拆分面向普通页面。加密文档需要先解锁，有交互表单或签名字段时请先导出普通页面副本。文档级书签、附件等结构不随页复制。
- 拼版和转格式支持静态 PNG、JPEG、WebP。单幅画布最多 2400 万像素。预检直接读图像头，也支持经典 TIFF 首页。文件工具每次最多 26 个文件、合计 64 MiB。选定 300 DPI 只能确定输出尺寸，原图细节仍由输入像素决定。

## 在自己的域名或电脑上运行

| 平台 | 做法 |
| --- | --- |
| GitHub Pages | Fork 后在 **Settings → Pages → Source** 选 **GitHub Actions**，再从 Actions 运行 **Verify and publish**。测试通过后发布。[Pages 设置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |
| Vercel | 点击部署入口创建副本，仓库里的 `vercel.json` 已配置静态输出。[部署到 Vercel ↗](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwu-make%2Ffolio-crate) |
| Cloudflare Pages | 导入仓库，构建命令填 `npm run build`，输出目录填 `dist`，Node.js 选 22 或更高。也可以在 Direct Upload 项目里直接拖入发行版 ZIP。[构建设置](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [直接部署](https://developers.cloudflare.com/pages/get-started/direct-upload/) |

本地从源码运行需要 Node.js 22 或更高版本。

```sh
npm ci
npm run build
npm start
```

打开 `http://127.0.0.1:4173/`。自定义域名或部署到子目录时，可以在构建环境设置 `SITE_URL` 为完整站点根网址，用于 canonical、sitemap 和双语页面链接。

## 验证与贡献

`npm test` 检查数值、页序、打印密度、引文处理和表格往返。`npx playwright install chromium` 后运行 `npm run test:browser`，会通过浏览器操作全部工具的中英文页面，读回实际下载文件，并断网测试当前页面。[测试代码](tests/) · [构建与发布记录](https://github.com/wu-make/folio-crate/actions/workflows/pages.yml)

如果在论文或实验室手册中使用稿件匣，GitHub 的 **Cite this repository** 可复制软件引用。[引用信息](CITATION.cff)

遇到格式兼容问题，欢迎附一小段可公开的输入、期望结果和浏览器版本。想让实验室下次交稿也能找到这个工作台，可以把常用工具加入书签，或在 GitHub 点一个 Star。[提交问题](https://github.com/wu-make/folio-crate/issues) · [MIT 许可证](LICENSE)
