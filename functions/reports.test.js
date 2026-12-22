const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { readReport, summarize, PACKAGE } = require('./reports');
const rows = Array.from({ length: 30 }, (_, i) => ({
  Date: new Date(Date.UTC(2026, 10, 20 + i)).toISOString().slice(0, 10),
  'Daily Device Installs': '2', 'Daily Device Uninstalls': '0', 'Active Device Installs': '11',
}));
test('aggregates exactly 30 days across a month boundary with real zero uninstalls', () => {
  const result = summarize(rows, [], '2026-12-20T08:00:00Z');
  assert.equal(result.installs30Days, 60);
  assert.equal(result.uninstalls30Days, 0);
  assert.equal(result.installedDevices, 11);
  assert.equal(result.averageRating, null);
});
test('sums available reporting days and keeps missing metric values unavailable', () => {
  const partial = summarize(rows.slice(1), [], '2026-12-20T08:00:00Z');
  assert.equal(partial.installs30Days, 58);
  assert.equal(partial.uninstalls30Days, 0);
  assert.equal(partial.reportedDays30Days, 29);
  const missing = rows.map(row => ({ ...row }));
  missing[0]['Daily Device Uninstalls'] = '';
  const result = summarize(missing, [], '2026-12-20T08:00:00Z');
  assert.equal(result.uninstalls30Days, null);
  assert.equal(result.installs30Days, 60);
});
test('uses overall rating from a dated overview, excludes future ratings', () => {
  const result = summarize(rows, [
    { Date: '2026-12-18', 'Total Average Rating': '4.25' },
    { Date: '2026-12-25', 'Total Average Rating': '5' },
  ], '2026-12-20T08:00:00Z');
  assert.equal(result.averageRating, 4.25);
  assert.equal(result.ratingAsOf, '2026-12-18');
});
test('reads Google UTF-16 and both observed package-header spellings', () => {
  for (const header of ['Package name', 'Package Name']) {
    const csv = `Date,${header},Daily Device Installs\r\n2026-12-01,${PACKAGE},7\r\n`;
    const bytes = Buffer.concat([Buffer.from([255, 254]), Buffer.from(csv, 'utf16le')]);
    assert.equal(readReport(bytes)[0]['Daily Device Installs'], '7');
  }
});
test('rejects duplicate dates and malformed dates', () => {
  assert.throws(() => summarize([...rows, rows[0]], [], '2026-12-20T08:00:00Z'));
  assert.throws(() => readReport(Buffer.from(`Date,Package name\n2026-02-30,${PACKAGE}\n`)));
});
