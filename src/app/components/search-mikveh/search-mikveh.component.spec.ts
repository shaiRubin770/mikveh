import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { SearchMikvehComponent } from './search-mikveh.component';
import { DalService } from '../../services/dal.service';
import { EventsService } from '../../services/events.service';
import { LocationService } from '../../services/location.service';

describe('SearchMikvehComponent responsiveness', () => {
  const rows = [
    { id: 'a', name: 'ירושלים', address: 'מרכז', lat: 31, lng: 35 },
    { id: 'b', name: 'תל אביב', address: 'חוף', lat: 32, lng: 34 },
  ];
  let source: BehaviorSubject<any[]>;
  let center: BehaviorSubject<any>;
  beforeEach(() => {
    source = new BehaviorSubject(rows);
    center = new BehaviorSubject({ lat: 31, lng: 35 });
    TestBed.configureTestingModule({ imports: [SearchMikvehComponent], providers: [
      { provide: DalService, useValue: { getMikvehList: () => source } },
      { provide: LocationService, useValue: { mapCenter$: center,
        calcDistance: (a: number, b: number, c: number, d: number) => Math.hypot(a - c, b - d) } },
      { provide: EventsService, useValue: { candleLighting$: of(new Date()), shabatHavdalah$: of(new Date()) } },
    ] }).overrideComponent(SearchMikvehComponent, { set: { template: '', imports: [] } });
  });

  it('keeps the latest query and map center immediately, sharing one data subscription', () => {
    const component = TestBed.createComponent(SearchMikvehComponent).componentInstance;
    let latest: any[] = [];
    const list = component.mikvehs$.subscribe(value => latest = value);
    const markers = component.mikvehs$.subscribe();
    expect(source.observers.length).toBe(1);
    expect(latest[0].id).toBe('a');
    component.search({ target: { value: 'חוף' } });
    expect(latest.map(row => row.id)).toEqual(['b']);
    component.search({ target: { value: '' } });
    center.next({ lat: 32, lng: 34 });
    expect(latest[0].id).toBe('b');
    list.unsubscribe();
    markers.unsubscribe();
    expect(source.observers.length).toBe(0);
  });

  it('times out a stalled first load and can retry without constructing the map', fakeAsync(() => {
    const component = TestBed.createComponent(SearchMikvehComponent).componentInstance;
    // The shared DAL can still be connecting when the screen opens.
    const stalled = new Subject<any[]>();
    spyOn(component.dal, 'getMikvehList').and.returnValue(stalled);
    let latest: any;
    const sub = component.mikvehs$.subscribe(value => latest = value);
    tick(12001);
    expect(latest).toEqual([]);
    expect(component.searchError()).toContain('לא נטענה');
    expect(component.showMap()).toBeFalse();
    component.retrySearch();
    stalled.next(rows);
    expect(latest.length).toBe(2);
    expect(component.searchError()).toBe('');
    sub.unsubscribe();
  }));

  it('emits an empty result on a data error so the loading placeholder ends', () => {
    const component = TestBed.createComponent(SearchMikvehComponent).componentInstance;
    let latest: any;
    spyOn(console, 'error');
    component.mikvehs$.subscribe(value => latest = value);
    source.error(new Error('offline'));
    expect(latest).toEqual([]);
    expect(component.isLoading()).toBeFalse();
  });
});
