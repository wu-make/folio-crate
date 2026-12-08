# FolioCrate · 稿件匣

投稿系统要一张 180 mm、300 DPI 的图版，导师又要把附录放在 PDF 的最前面。稿件匣把这些交稿前的小事放在同一个工作台上。打开浏览器，选自己的图或文稿，做完就下载。

**14 个科研交稿工具 · 文件在本机处理 · 无广告 · MIT 开源**

[打开工具箱](https://wu-make.github.io/folio-crate/)　[试拼一张图版 ↗](https://wu-make.github.io/folio-crate/tools/figure-plate/?example=1)　[下载离线版](https://github.com/wu-make/folio-crate/releases/latest)

The figure plate maker, PDF merger and BibTeX formatter run in your browser, with no file uploads. [Read in English →](README.en.md)

[![稿件匣实际首页，右侧是可以亲手拼出的岸线样带图版，下方是按材料分类的工具目录。](docs/home-zh.jpg)](https://wu-make.github.io/folio-crate/)

## 先试一次交稿

1. **把两幅图拼成一张。** 打开岸线样带示例，地形图和高程剖面已经按 A、B 排好。保留双列、180 mm 和 300 DPI，下载得到 **2126 × 794 px** 的 PNG。打印密度写入文件，可以用图像属性核对。[运行示例](https://wu-make.github.io/folio-crate/tools/figure-plate/?example=1) · [查看实际导出的原图](docs/example-plate.png)
2. **把附录提到最前。** PDF 示例有 Manuscript、Methods、Appendix 三页。输入 `3,1-2`，下载的第一页就是 Appendix。选「每页一份」可得到三个按输出顺序命名的 PDF。[运行示例](https://wu-make.github.io/folio-crate/tools/split-pdf/?example=1)
3. **把编号原样交给合作者。** 将样带 CSV 转成 JSON，第一个重复样本编号仍是 `"001"`。带逗号、双引号或换行的单元格也按表格字段读取。[运行示例](https://wu-make.github.io/folio-crate/tools/csv-json/?example=1)

岸线图和示例文稿使用模拟材料。两张输入图及生成它们的脚本都在仓库里。[示例源文件](examples/)

## 按材料找工具

| 手里的材料 | 打开工具 | 能拿走什么 |
| --- | --- | --- |
| 多张结果图 | [多图拼版](https://wu-make.github.io/folio-crate/tools/figure-plate/) | 单列长图或双列图版，可标 A–Z，导出带打印密度的 PNG |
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

每个工具都有可单独收藏的中英文网址、输入示例和使用说明。首页支持按用途搜索，例如「前导零」、`BibTeX` 或 `DPI`。

## 文件去哪里了？

选中的文件和输出保存在当前标签页的内存里。网站从同一域名加载脚本、字体和示例，内容安全策略 `connect-src 'none'` 禁止脚本发起数据连接。打开网页时，静态托管商仍会收到普通页面请求。刷新页面会清空工作台，下载的副本保存在你的设备上。[完整隐私说明](https://wu-make.github.io/folio-crate/privacy/)

- 已经打开并加载好的工具断网仍能处理材料。整站离线使用可下载预构建 ZIP，解压后在含 `index.html` 的目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器打开 `http://127.0.0.1:8000/`。[下载最新版本](https://github.com/wu-make/folio-crate/releases/latest)
- PDF 合并、拆分面向普通页面。加密文档需要先解锁，有交互表单或签名字段时请先导出普通页面副本。文档级书签、附件等结构不随页复制。
- 图像输入支持静态 PNG、JPEG、WebP。每次最多 26 个文件、合计 64 MiB，单幅最多 2400 万像素。选定 300 DPI 只能确定输出尺寸，原图细节仍由输入像素决定。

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

`npm test` 检查数值、页序、打印密度、引文处理和表格往返。`npx playwright install chromium` 后运行 `npm run test:browser`，会通过浏览器操作 14 个工具的中英文页面，读回实际下载文件，并断网测试当前页面。[测试代码](tests/) · [构建与发布记录](https://github.com/wu-make/folio-crate/actions/workflows/pages.yml)

遇到格式兼容问题，欢迎附一小段可公开的输入、期望结果和浏览器版本。想让实验室下次交稿也能找到这个工作台，可以把常用工具加入书签，或在 GitHub 点一个 Star。[提交问题](https://github.com/wu-make/folio-crate/issues) · [MIT 许可证](LICENSE)
