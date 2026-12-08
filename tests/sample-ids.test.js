import test from 'node:test';
import assert from 'node:assert/strict';
import Papa from 'papaparse';
import { compareSampleIds } from '../src/core/sample-ids.js';
const en = (_, value) => value;
test('ID comparison keeps literal IDs, counts duplicate IDs once, and exports every record', () => {
  const out = compareSampleIds(' 001 \r\n1\nx\nx\n=cmd\n"a,b"', '001\nX\nX\nX\n=cmd', en);
  assert.deepEqual(
    out.stats.map(([, n]) => n),
    [3, 1, 2],
  );
  assert.equal(out.issueCount, 4);
  const rows = Papa.parse(out.text, { header: true }).data;
  assert.deepEqual(
    rows.map((r) => r.id),
    ['001', '1', 'x', "'=cmd", '"a,b"', 'X'],
  );
  assert.equal(rows.at(-1).observed_count, '3');
});
test('one-sided lists, empty lists and capped previews retain accurate totals', () => {
  const source = Array.from({ length: 70 }, (_, i) => String(i)).join('\n');
  const out = compareSampleIds('', source, en);
  assert.equal(out.issues.length, 50);
  assert.equal(out.issueCount, 70);
  assert.equal(Papa.parse(out.text).data.length, 71);
  assert.deepEqual(compareSampleIds('001\n002', '002\n001', en).issues, []);
  assert.throws(() => compareSampleIds(' \n', '\r', en));
});
