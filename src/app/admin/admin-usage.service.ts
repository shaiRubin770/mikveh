import { inject, Injectable, InjectionToken, Injector, runInInjectionContext } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import { doc, Firestore, getDocFromServer } from '@angular/fire/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

/** Server-produced aggregate. The period includes both endpoints, in store report dates. */
export interface StoreUsage {
  schemaVersion: 1;
  store: 'googlePlay';
  periodStart: string;
  periodEnd: string;
  refreshedAt: string;
  installedDevices: number | null;
  installs30Days: number | null;
  uninstalls30Days: number | null;
  averageRating: number | null;
  ratingAsOf?: string | null;
  reportedDays30Days?: number;
  refreshFailed?: boolean;
}

export const ADMIN_USAGE_API = new InjectionToken<() => Promise<unknown>>('AdminUsageApi', {
  providedIn: 'root', factory: () => {
    const injector = inject(Injector);
    const app = inject(FirebaseApp);
    const firestore = inject(Firestore);
    const refresh = httpsCallable(getFunctions(app, 'europe-west1'), 'refreshGooglePlayStatistics', { timeout: 120000 });
    return () => runInInjectionContext(injector, async () => {
      try {
        return (await refresh()).data;
      } catch (error) {
        console.warn('Google Play source refresh failed', { code: (error as { code?: string })?.code ?? 'unknown' });
        const previous = (await getDocFromServer(doc(firestore, 'appStatistics/googlePlay'))).data();
        if (previous) return { ...previous, refreshFailed: true };
        throw error;
      }
    });
  },
});

function dateOnly(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

function count(value: unknown): boolean {
  return value === null || (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0);
}

export function isStoreUsage(value: unknown): value is StoreUsage {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return data['schemaVersion'] === 1 && data['store'] === 'googlePlay'
    && dateOnly(data['periodStart']) && dateOnly(data['periodEnd'])
    && Date.parse(data['periodEnd']) - Date.parse(data['periodStart']) === 29 * 86400000
    && Date.parse(data['periodEnd']) <= Date.now()
    && typeof data['refreshedAt'] === 'string' && Number.isFinite(Date.parse(data['refreshedAt']))
    && (data['ratingAsOf'] === undefined || data['ratingAsOf'] === null || (dateOnly(data['ratingAsOf']) && data['ratingAsOf'] <= data['periodEnd']))
    && (data['reportedDays30Days'] === undefined || (typeof data['reportedDays30Days'] === 'number'
      && Number.isInteger(data['reportedDays30Days']) && data['reportedDays30Days'] >= 1 && data['reportedDays30Days'] <= 30))
    && (data['refreshFailed'] === undefined || typeof data['refreshFailed'] === 'boolean')
    && count(data['installedDevices']) && count(data['installs30Days']) && count(data['uninstalls30Days'])
    && (data['averageRating'] === null || (typeof data['averageRating'] === 'number'
      && Number.isFinite(data['averageRating']) && data['averageRating'] >= 1 && data['averageRating'] <= 5));
}

@Injectable({ providedIn: 'root' })
export class AdminUsageService {
  private readonly read = inject(ADMIN_USAGE_API);

  async load(): Promise<StoreUsage | null> {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const data = await Promise.race([
        this.read(),
        new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('timeout')), 125000); }),
      ]);
      if (data === undefined) return null;
      if (!isStoreUsage(data)) throw new Error('invalid-statistics');
      return data;
    } finally {
      clearTimeout(timeout);
    }
  }
}
