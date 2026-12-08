function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== null) el.textContent = text;
  if (className) el.className = className;
  return el;
}

export function renderFigureReport(parent, report, t) {
  const list = node('ul', null, 'figure-checks');
  const format = (value, digits = 1) => Number(value.toFixed(digits)).toString();
  for (const check of report.checks) {
    const row = node('li', null, 'figure-check');
    row.dataset.fit = check.status;
    const header = node('div', null, 'check-heading');
    const verdict =
      check.status === 'pass'
        ? t('像素够用', 'Meets target')
        : check.status === 'short'
          ? t('差 ', 'Short by ') + check.missing + ' px'
          : t('无法读取', 'Unreadable');
    header.append(node('strong', check.name), node('span', verdict, 'check-badge'));
    row.append(header);
    if (check.status === 'unreadable') {
      row.append(
        node(
          'p',
          check.error === 'bigtiff'
            ? t(
                '这是 BigTIFF。请提供经典 TIFF 的首页或单独导出这一页。',
                'This is BigTIFF. Export the first image as a classic TIFF.',
              )
            : t(
                '未读到支持的图像头。请核对文件格式。',
                'A supported image header could not be read. Check the file format.',
              ),
        ),
      );
    } else {
      const meter = node('meter', null);
      meter.min = 0;
      meter.max = check.required;
      meter.low = check.required;
      meter.high = check.required;
      meter.optimum = check.required;
      meter.value = Math.min(check.width, check.required);
      meter.setAttribute('aria-label', check.width + ' / ' + check.required + ' px');
      row.append(
        node('p', check.format + ' · ' + check.width + ' × ' + check.height + ' px'),
        node(
          'b',
          format(check.effective) + ' PPI' + t('，按 ', ' at ') + report.mm + ' mm',
          'check-effective',
        ),
        meter,
        node(
          'p',
          t('目标宽度至少需要 ', 'Required width ') +
            check.required +
            ' px' +
            t('。按目标 PPI 最宽可印 ', ' · Maximum width at target PPI ') +
            format(check.maxMm, 2) +
            ' mm',
        ),
      );
      let embedded = t('文件未标注物理密度', 'No physical density tag');
      if (check.stored) {
        const { x, y, source } = check.stored;
        const value = format(x, 2) + (x === y ? '' : ' × ' + format(y, 2)) + ' PPI';
        embedded = t('文件标注 ', 'Embedded ') + value + ' (' + source + ')';
      }
      row.append(node('small', embedded, 'check-density'));
    }
    list.append(row);
  }
  parent.append(list);
}
