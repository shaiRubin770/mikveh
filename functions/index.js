const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { readReport, summarize, PACKAGE } = require('./reports');

initializeApp();
const BUCKET = 'pubsite_prod_6609445324319876576';

async function syncGooglePlayStatistics() {
  const refreshedAt = new Date().toISOString();
  const now = new Date(refreshedAt);
  const months = Array.from({ length: 3 }, (_, offset) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    return date.toISOString().slice(0, 7).replace('-', '');
  });
  async function reports(type) {
    const results = await Promise.all(months.map(async month => {
      const path = `stats/${type}/${type}_${PACKAGE}_${month}_overview.csv`;
      try {
        const [bytes] = await getStorage().bucket(BUCKET).file(path).download();
        return readReport(bytes);
      } catch (error) {
        if (Number(error.code) === 404) return [];
        throw error;
      }
    }));
    return results.flat();
  }
  const [installs, ratings] = await Promise.all([reports('installs'), reports('ratings')]);
  const summary = summarize(installs, ratings, refreshedAt);
  const db = getFirestore();
  const target = db.doc('appStatistics/googlePlay');
  await db.runTransaction(async transaction => {
    const current = (await transaction.get(target)).data();
    // Retried and overlapping runs must preserve the newest successful report.
    if (current && (current.periodEnd > summary.periodEnd || current.refreshedAt > refreshedAt)) return;
    transaction.set(target, summary);
  });
  console.info('Google Play statistics synchronized', { periodEnd: summary.periodEnd, reportedDays: summary.reportedDays30Days });
}

exports.syncGooglePlayStatistics = onSchedule({
  schedule: '0 8 * * *', timeZone: 'Asia/Jerusalem', region: 'europe-west1',
  serviceAccount: 'mikveh-play-statistics@mikveh-bo.iam.gserviceaccount.com',
  timeoutSeconds: 120, memory: '256MiB', maxInstances: 1, retryCount: 3,
}, syncGooglePlayStatistics);
