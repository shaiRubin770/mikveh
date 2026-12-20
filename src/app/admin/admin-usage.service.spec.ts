import { TestBed } from '@angular/core/testing';
import { ADMIN_USAGE_API, AdminUsageService, isStoreUsage, StoreUsage } from './admin-usage.service';

// A complete reporting window must be distinguished from missing days and missing metrics.
describe('AdminUsageService', () => {
  const summary: StoreUsage = {
    schemaVersion: 1, store: 'googlePlay', periodStart: '2026-10-01', periodEnd: '2026-10-30',
    refreshedAt: '2026-11-01T10:00:00Z', installedDevices: 120,
    installs30Days: 30, uninstalls30Days: 0, averageRating: 4.5,
  };
  let read: jasmine.Spy;
  let service: AdminUsageService;
  beforeEach(() => {
    read = jasmine.createSpy('read').and.resolveTo(summary);
    TestBed.configureTestingModule({ providers: [{ provide: ADMIN_USAGE_API, useValue: read }] });
    service = TestBed.inject(AdminUsageService);
  });
  it('loads a complete summary and preserves real zero values', async () => {
    expect(await service.load()).toEqual(summary);
  });
  it('distinguishes an unconnected store from unavailable individual metrics', async () => {
    read.and.resolveTo(undefined);
    expect(await service.load()).toBeNull();
    read.and.resolveTo({ ...summary, installs30Days: null, averageRating: null });
    expect((await service.load())!.installs30Days).toBeNull();
  });
  it('rejects incomplete periods, invalid dates and invalid metrics', () => {
    for (const invalid of [
      { periodEnd: '2026-10-29' }, { periodStart: '2026-02-30' },
      { installedDevices: -1 }, { installs30Days: 1.5 },
      { uninstalls30Days: undefined }, { averageRating: 6 }, { averageRating: 0 },
      { averageRating: NaN }, { refreshedAt: 'invalid' }, { schemaVersion: 2 },
    ]) expect(isStoreUsage({ ...summary, ...invalid })).toBeFalse();
  });
  it('reports permission and network failures instead of treating them as empty data', async () => {
    read.and.rejectWith(new Error('permission-denied'));
    await expectAsync(service.load()).toBeRejectedWithError('permission-denied');
    read.and.resolveTo({});
    await expectAsync(service.load()).toBeRejectedWithError('invalid-statistics');
  });
});
