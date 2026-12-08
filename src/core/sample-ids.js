import Papa from 'papaparse';

export function compareSampleIds(expected, observed, t) {
  if (expected.length + observed.length > 2_000_000)
    throw Error(t('两份清单合计最多 200 万字符。', 'The two lists may total up to two million characters.'));
  const counts = new Map();
  for (const [side, source] of [expected, observed].entries()) {
    for (const line of source.split(/\r\n?|\n/)) {
      const id = line.trim();
      if (!id) continue;
      if (!counts.has(id)) counts.set(id, [0, 0]);
      counts.get(id)[side]++;
    }
  }
  if (!counts.size) throw Error(t('请至少填入一个编号。', 'Enter at least one ID.'));
  const records = [];
  const issues = [];
  let missing = 0,
    extra = 0,
    repeated = 0,
    issueCount = 0;
  for (const [id, [left, right]] of counts) {
    const status = !left ? 'extra' : !right ? 'missing' : 'both';
    const duplicate = left > 1 || right > 1;
    if (status === 'missing') missing++;
    if (status === 'extra') extra++;
    if (duplicate) repeated++;
    records.push([id, left, right, status, duplicate]);
    if (status !== 'both' || duplicate) {
      issueCount++;
      if (issues.length < 50) issues.push({ id, left, right });
    }
  }
  return {
    text: Papa.unparse([['id', 'expected_count', 'observed_count', 'presence', 'repeated'], ...records], {
      escapeFormulae: true,
    }),
    ext: 'csv',
    issues,
    issueCount,
    stats: [
      [t('缺少编号', 'Missing IDs'), missing],
      [t('额外编号', 'Extra IDs'), extra],
      [t('重复编号', 'Repeated IDs'), repeated],
    ],
    detail: counts.size + t(' 个不同编号', ' distinct IDs'),
  };
}
