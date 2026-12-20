import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { firstValueFrom, of, throwError, toArray } from 'rxjs';
import { IMikveh } from '../interfaces/mikveh.interface';
import { CacheService } from './cache.service';
import { DalService } from './dal.service';

describe('Mikveh directory offline storage', () => {
  const saved = [{ id: 'a', name: 'צפת' }] as IMikveh[];
  const fresh = [{ id: 'b', name: 'חצור' }] as IMikveh[];
  let stored: IMikveh[];
  let write: jasmine.Spy;
  let online: jasmine.Spy;

  function openDirectory() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [
      { provide: Firestore, useValue: {} },
      { provide: CacheService, useValue: {
        ready: Promise.resolve(),
        storeMikvehResults: write,
        getMikvehResults: async () => stored,
      } },
    ] });
    return TestBed.inject(DalService);
  }

  beforeEach(() => {
    stored = saved;
    write = jasmine.createSpy().and.callFake(async (rows: IMikveh[]) => stored = rows);
    online = spyOnProperty(navigator, 'onLine', 'get').and.returnValue(true);
  });

  it('persists a successful load and restores it offline in a new service', async () => {
    stored = [];
    const first = openDirectory();
    spyOn<any>(first, 'serverDirectory').and.returnValue(of(fresh));
    expect(await firstValueFrom(first.getMikvehList())).toEqual(fresh);
    expect(write).toHaveBeenCalledOnceWith(fresh);
    online.and.returnValue(false);
    const second = openDirectory();
    const server = spyOn<any>(second, 'serverDirectory');
    expect(await firstValueFrom(second.getMikvehList().pipe(toArray()))).toEqual([fresh]);
    expect(second.showingSaved()).toBeTrue();
    expect(server).not.toHaveBeenCalled();
  });

  for (const failure of ['empty', 'offline']) {
    it('keeps saved rows when the fallback is ' + failure, async () => {
      const service = openDirectory();
      spyOn<any>(service, 'serverDirectory').and.returnValue(throwError(() => new Error('offline')));
      const fallback = spyOn<any>(service, 'fetchPublicMikvehs');
      if (failure === 'empty') fallback.and.resolveTo([]);
      else fallback.and.rejectWith(new Error('offline'));
      const results = await firstValueFrom(service.getMikvehList().pipe(toArray()));
      expect(results.length).toBeGreaterThan(0);
      results.forEach(rows => expect(rows).toEqual(saved));
      expect(write).not.toHaveBeenCalled();
      expect(service.showingSaved()).toBeTrue();
    });
  }

  it('reports a first offline launch with no copy and recovers on reconnect', async () => {
    stored = [];
    online.and.returnValue(false);
    const service = openDirectory();
    await expectAsync(firstValueFrom(service.getMikvehList())).toBeRejected();
    online.and.returnValue(true);
    spyOn<any>(service, 'serverDirectory').and.returnValue(of(fresh));
    expect(await firstValueFrom(service.getMikvehList())).toEqual(fresh);
    expect(service.showingSaved()).toBeFalse();
  });

  it('shows fresh rows even if saving fails', async () => {
    stored = [];
    write.and.rejectWith(new Error('quota'));
    const service = openDirectory();
    spyOn<any>(service, 'serverDirectory').and.returnValue(of(fresh));
    expect(await firstValueFrom(service.getMikvehList())).toEqual(fresh);
    expect(service.saveFailed()).toBeTrue();
  });
});
