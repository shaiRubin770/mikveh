const { parse } = require('csv-parse/sync');
const PACKAGE = 'com.mikveh4u.app';
const DAY = 86400000;

function readReport(bytes) {
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
    : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
  const text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  const rows = parse(text, { columns: headers => headers.map(header => header.trim()), bom: true, skip_empty_lines: true });
  const dates = new Set();
  return rows.filter(row => (row['Package name'] ?? row['Package Name']) === PACKAGE).map(row => {
    const date = row.Date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))
      || new Date(date).toISOString().slice(0, 10) !== date || dates.has(date)) {
      throw new Error('Invalid or duplicate overview date');
    }
    dates.add(date);
    return row;
  });
}

function number(value, rating = false) {
  if (value === undefined || value.trim() === '') return null;
  const result = Number(value);
  if (!Number.isFinite(result) || (rating ? result < 1 || result > 5 : !Number.isSafeInteger(result) || result < 0)) return null;
  return result;
}

function summarize(installs, ratings, refreshedAt) {
  const rows = installs.filter(row => row.Date <= refreshedAt.slice(0, 10)).sort((a, b) => a.Date.localeCompare(b.Date));
  if (!rows.length) throw new Error('No installation reports available');
  if (new Set(rows.map(row => row.Date)).size !== rows.length) throw new Error('Duplicate overview dates');
  const latest = rows.at(-1);
  const periodEnd = latest.Date;
  const periodStart = new Date(Date.parse(periodEnd) - 29 * DAY).toISOString().slice(0, 10);
  const window = rows.filter(row => row.Date >= periodStart);
  function total(column) {
    const values = window.map(row => number(row[column]));
    if (window.length !== 30 || values.includes(null)) return null;
    const sum = values.reduce((sum, value) => sum + value, 0);
    return Number.isSafeInteger(sum) ? sum : null;
  }
  const rating = ratings.filter(row => row.Date <= periodEnd).sort((a, b) => a.Date.localeCompare(b.Date)).at(-1);
  return {
    schemaVersion: 1, store: 'googlePlay', periodStart, periodEnd, refreshedAt,
    installedDevices: number(latest['Active Device Installs'] ?? latest['Current Device Installs']),
    installs30Days: total('Daily Device Installs'),
    uninstalls30Days: total('Daily Device Uninstalls'),
    averageRating: rating ? number(rating['Total Average Rating'], true) : null,
    ratingAsOf: rating?.Date ?? null,
    reportedDays30Days: window.length,
  };
}

module.exports = { readReport, summarize, PACKAGE };
