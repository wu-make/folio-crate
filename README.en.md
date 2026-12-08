# FolioCrate

Will a 700 px image fit an 85 mm journal column at 300 PPI? It needs **304 more pixels**. Drop a batch into FolioCrate to find which source to re-export, then assemble the final plate. The same workbench handles PDF supplements, references and data tables.

**16 manuscript preparation tools · browser-local processing · ad-free · MIT licensed**

[Open FolioCrate](https://wu-make.github.io/folio-crate/en/)　[Try the image DPI checker ↗](https://wu-make.github.io/folio-crate/en/tools/figure-dpi-checker/?example=1)　[Offline download](https://github.com/wu-make/folio-crate/releases/latest)　[中文](README.md)

[![The figure DPI checker shows two real results at an 85 mm print width. The source meets 300 PPI and the smaller preview needs 304 more pixels.](public/figure-check-en.jpg)](https://wu-make.github.io/folio-crate/en/tools/figure-dpi-checker/?example=1)

The 1080 px source carries a density tag near 180 PPI yet delivers **322.7 PPI** at 85 mm. The 700 px preview delivers **209.2 PPI** at the same width. Check PNG, JPEG, WebP and the first image of a classic TIFF. Send a colleague the per-file CSV or share just the print settings so they can check their own files. [Actual CSV report](docs/example-dpi-report.csv) · [Empty workbench set to 85 mm / 300 PPI](https://wu-make.github.io/folio-crate/en/tools/figure-dpi-checker/#width=85&dpi=300)

Two lists with four distinct IDs each can still disagree. Find the missing `003`, extra `005` and repeated `002` in the sample manifest. [Compare sample IDs](https://wu-make.github.io/folio-crate/en/tools/sample-id-checker/?example=1) · [Newsletter copy and demo images](docs/share.md)

## Three jobs you can try now

1. **Assemble a two-panel figure.** The example pairs a relief map with an elevation profile along the same seven stations. At 180 mm and 300 DPI, the two-column layout produces a **2126 × 794 px** PNG with embedded print density and panel letters A and B. You can also export a lossless RGB TIFF with the same pixels and density. The plate maker flags individual sources that it had to enlarge. [Run the example](https://wu-make.github.io/folio-crate/en/tools/figure-plate/?example=1) · [Exported PNG](docs/example-plate.png) · [Exported TIFF](docs/example-plate.tif)
2. **Put the appendix first.** The sample PDF contains Manuscript, Methods and Appendix. Enter `3,1-2` to move Appendix to the front. Switch to individual pages for a ZIP of three PDFs numbered in output order. [Run the example](https://wu-make.github.io/folio-crate/en/tools/split-pdf/?example=1)
3. **Keep a sample ID intact.** Convert the example CSV to JSON. The first replicate ID is still `"001"`. Quoted commas, quotes and embedded newlines stay inside their cells. [Run the example](https://wu-make.github.io/folio-crate/en/tools/csv-json/?example=1)

[![The actual two-panel output. A shows the coastal terrain and B traces the elevation profile along the same transect.](docs/example-plate.png)](https://wu-make.github.io/folio-crate/en/tools/figure-plate/?example=1#format=tiff)

The coastal transect is synthetic. Both input images and their plotting script are included. [Example source files](examples/)

## Find a tool

| Starting material | Tool | What you can save |
| --- | --- | --- |
| Sample manifest and results | [Sample ID list checker](https://wu-make.github.io/folio-crate/en/tools/sample-id-checker/) | Missing, extra and repeated IDs with counts per list in CSV |
| Artwork ready for submission | [Batch figure DPI checker](https://wu-make.github.io/folio-crate/en/tools/figure-dpi-checker/) | Effective PPI, missing pixels and maximum print width per file, with CSV export and shareable settings |
| Several figure panels | [Figure plate maker](https://wu-make.github.io/folio-crate/en/tools/figure-plate/) | A single strip or two-column PNG or lossless TIFF with optional A–Z labels and embedded print density |
| An oversized image | [Image compressor & converter](https://wu-make.github.io/folio-crate/en/tools/image-converter/) | A resized JPEG, PNG or WebP with a before-and-after file size comparison |
| A journal column width | [Print size & DPI calculator](https://wu-make.github.io/folio-crate/en/tools/figure-size/) | Required pixels for a print width, or a printable width for existing pixels |
| Manuscript and supplements | [Merge PDFs](https://wu-make.github.io/folio-crate/en/tools/merge-pdf/) | A single document in the chosen file order with the original page sizes |
| A multipage attachment | [Split & extract PDF pages](https://wu-make.github.io/folio-crate/en/tools/split-pdf/) | Selected, reordered or repeated pages in one PDF or a ZIP of individual PDFs |
| Scans or photos | [Images to PDF](https://wu-make.github.io/folio-crate/en/tools/images-to-pdf/) | One image per page on A4 or image-sized sheets |
| A LaTeX bibliography | [BibTeX formatter](https://wu-make.github.io/folio-crate/en/tools/bibtex-formatter/) | Consistent indentation and duplicate-key notices, retaining author order, macros and braces |
| A pasted reference list | [DOI extractor](https://wu-make.github.io/folio-crate/en/tools/doi-extractor/) | Unique identifiers or doi.org links in first-seen order |
| A bilingual abstract | [Chinese & English word count](https://wu-make.github.io/folio-crate/en/tools/word-count/) | Separate counts for Han characters, other words, non-space characters and paragraphs |
| Two draft revisions | [Compare text revisions](https://wu-make.github.io/folio-crate/en/tools/text-diff/) | A line-by-line comparison with a downloadable plain-text copy |
| CSV, TSV or JSON records | [CSV / TSV ↔ JSON](https://wu-make.github.io/folio-crate/en/tools/csv-json/) | A table with headers or a flat record array, with tabular inputs preserved as strings |
| Cells copied from a spreadsheet | [Markdown / HTML table maker](https://wu-make.github.io/folio-crate/en/tools/markdown-table/) | Table source for a README or web document |
| A JSON payload | [JSON formatter & minifier](https://wu-make.github.io/folio-crate/en/tools/json-formatter/) | Indented or compact JSON, preserving long integers and exponent notation |
| A lab measurement | [Lab unit converter](https://wu-make.github.io/folio-crate/en/tools/unit-converter/) | Length, mass, volume, time, pressure and temperature conversions |

Each tool has its own English and Chinese URL, working example and usage notes. The directory is searchable by task or format. [View the directory](docs/home-en.jpg)

## Where the files go

Inputs and results live in the current tab's memory. Scripts, fonts and examples load from the same origin. A Content Security Policy of `connect-src 'none'` disables script-initiated data connections. The static host receives ordinary page requests. Reloading clears the workbench, and downloaded copies stay on your device. [Data handling](https://wu-make.github.io/folio-crate/en/privacy/)

- An already-loaded tool continues to work offline. For the entire site, unpack the prebuilt ZIP, run `python -m http.server 8000 --bind 127.0.0.1` in the directory containing `index.html` and open `http://127.0.0.1:8000/`. [Latest release](https://github.com/wu-make/folio-crate/releases/latest)
- The PDF tools copy ordinary pages. Unlock encrypted documents or export a plain-page copy of a form or signed PDF first. Document-level bookmarks and attachments do not travel with copied pages.
- The layout and conversion tools take still PNG, JPEG and WebP images, with up to 24 megapixels per canvas. The DPI checker reads file headers and also accepts the first image of a classic TIFF. File tools accept up to 26 files totalling 64 MiB. Print density sets output dimensions. Source pixels determine available detail.

## Run your own copy

| Host | Setup |
| --- | --- |
| GitHub Pages | Fork, select **GitHub Actions** in **Settings → Pages → Source**, then run **Verify and publish** in Actions. The site deploys after tests pass. [Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |
| Vercel | Create a deployment with the included static output configuration. [Deploy to Vercel ↗](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwu-make%2Ffolio-crate) |
| Cloudflare Pages | Import the repository, build with `npm run build`, and publish `dist` using Node.js 22 or later. A Direct Upload project also accepts the release ZIP by drag and drop. [Build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) |

To build from source, use Node.js 22 or later.

```sh
npm ci
npm run build
npm start
```

Open `http://127.0.0.1:4173/`. Set the build environment variable `SITE_URL` to your full site root when using a custom domain or path. It supplies the canonical origin for the sitemap and language alternates.

## Check a change

`npm test` checks calculations, PDF page order, print density, references and tabular round trips. After `npx playwright install chromium`, run `npm run test:browser` to exercise every tool in both languages, read downloaded outputs and test loaded pages with networking disabled. [Tests](tests/) · [Build and deployment history](https://github.com/wu-make/folio-crate/actions/workflows/pages.yml)

If you use FolioCrate in a paper or lab handbook, GitHub’s **Cite this repository** menu provides a software citation. [Citation metadata](CITATION.cff)

If a format gives an unexpected result, a small shareable input, the expected output and your browser version make a good issue. Bookmark the tool you use most, or star the repository to find it for the next submission. [Report an issue](https://github.com/wu-make/folio-crate/issues) · [MIT license](LICENSE)
