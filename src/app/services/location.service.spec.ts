import { TestBed } from '@angular/core/testing';
import { Capacitor } from '@capacitor/core';
import { CacheService } from './cache.service';
import { LOCATION_APP, LOCATION_API, LOCATION_SETTINGS, LocationService } from './location.service';

describe('LocationService permission recovery', () => {
  let check: jasmine.Spy;
  let request: jasmine.Spy;
  let position: jasmine.Spy;
  let settings: jasmine.Spy;
  let resume: (state: { isActive: boolean }) => void;

  afterEach(() => localStorage.removeItem('selected-location-city'));

  beforeEach(() => {
    localStorage.removeItem('selected-location-city');
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('android');
    check = jasmine.createSpy('checkPermissions').and.resolveTo({ location: 'denied', coarseLocation: 'denied' });
    request = jasmine.createSpy('requestPermissions').and.resolveTo({ location: 'denied', coarseLocation: 'denied' });
    position = jasmine.createSpy('getCurrentPosition').and.resolveTo({ coords: { latitude: 32, longitude: 34 } } as any);
    settings = jasmine.createSpy('open').and.resolveTo({ status: true });
    TestBed.configureTestingModule({ providers: [
      { provide: CacheService, useValue: {} },
      { provide: LOCATION_APP, useValue: { addListener: async (_: string, callback: typeof resume) => { resume = callback; return { remove: async () => {} }; } } },
      { provide: LOCATION_API, useValue: { checkPermissions: check, requestPermissions: request, getCurrentPosition: position } },
      { provide: LOCATION_SETTINGS, useValue: { open: settings } },
    ] });
  });

  it('restores a chosen city without prompting for device location', () => {
    localStorage.setItem('selected-location-city', 'Jerusalem');
    const service = TestBed.inject(LocationService);
    expect(service.locationAvailable()).toBeTrue();
    expect(service.selectedCity()).toBe('Jerusalem');
    expect(check).not.toHaveBeenCalled();
    expect(service.locationBusy()).toBeFalse();
  });

  it('lets a manual choice win over an in-flight GPS request', async () => {
    let finish!: (value: any) => void;
    check.and.resolveTo({ location: 'granted', coarseLocation: 'granted' });
    position.and.returnValue(new Promise(resolve => finish = resolve));
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    service.selectCity('Jerusalem');
    const manual = service.coordinates$.value;
    finish({ coords: { latitude: 32, longitude: 34 } });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(service.coordinates$.value).toEqual(manual);
    expect(service.selectedCity()).toBe('Jerusalem');
  });

  it('refreshes after permission is granted in settings, without asking again', async () => {
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(service.locationAvailable()).toBeFalse();
    check.and.resolveTo({ location: 'granted', coarseLocation: 'granted' });
    resume({ isActive: true });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(service.coordinates$.value).toEqual({ lat: 32, lng: 34 });
    expect(service.locationAvailable()).toBeTrue();
    expect(request).not.toHaveBeenCalled();
  });

  it('still reads an authorized browser location when permission-status queries are unsupported', async () => {
    (Capacitor.isNativePlatform as jasmine.Spy).and.returnValue(false);
    spyOn(navigator.permissions, 'query').and.rejectWith(new Error('unsupported permission query'));
    const read = spyOn(LocationService.prototype, 'getCurrentLocationWeb').and.resolveTo({
      coords: { latitude: 32, longitude: 34 },
    } as GeolocationPosition);
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(read).toHaveBeenCalled();
    expect(service.locationAvailable()).toBeTrue();
    expect(service.coordinates$.value).toEqual({ lat: 32, lng: 34 });
  });

  it('does not present the default city as a successful GPS fix when the device cannot supply coordinates', async () => {
    check.and.resolveTo({ location: 'granted', coarseLocation: 'granted' });
    position.and.rejectWith({ code: 2 });
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(service.locationAvailable()).toBeFalse();
    expect(service.locationMessage()).toContain('המכשיר לא מסר מיקום');
  });

  it('keeps the app usable after denial without requesting again or opening settings', async () => {
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(request).not.toHaveBeenCalled();
    expect(settings).not.toHaveBeenCalled();
    expect(position).not.toHaveBeenCalled();
    expect(service.coordinates$.value).toEqual({ lat: 31.768318, lng: 35.213711 });
    expect(service.locationMessage()).toContain('הרשאת המיקום לא אושרה');
    expect(service.locationBusy()).toBeFalse();
  });

  it('accepts approximate Android location without another permission prompt', async () => {
    check.and.resolveTo({ location: 'denied', coarseLocation: 'granted' });
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(request).not.toHaveBeenCalled();
    expect(position).toHaveBeenCalled();
    expect(service.coordinates$.value).toEqual({ lat: 32, lng: 34 });
  });

  it('contains disabled-device-location errors and allows an explicit retry', async () => {
    check.and.rejectWith(new Error('Location services are not enabled'));
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(settings).not.toHaveBeenCalled();
    expect(service.locationBusy()).toBeFalse();
    check.and.resolveTo({ location: 'denied', coarseLocation: 'denied' });
    request.and.resolveTo({ location: 'granted', coarseLocation: 'granted' });
    await service.refreshLocation(true);
    expect(request).toHaveBeenCalledTimes(1);
    expect(service.locationAvailable()).toBeTrue();
    expect(service.locationMessage()).toBe('');
  });

  it('requests only approximate permission on Android and uses the resulting location', async () => {
    check.and.resolveTo({ location: 'prompt', coarseLocation: 'prompt' });
    request.and.resolveTo({ location: 'denied', coarseLocation: 'granted' });
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(request).toHaveBeenCalledOnceWith({ permissions: ['coarseLocation'] });
    expect(position).toHaveBeenCalledOnceWith(jasmine.objectContaining({ enableHighAccuracy: false }));
    expect(service.locationAvailable()).toBeTrue();
    const citySubscription = service.closestCity$.subscribe(city => expect(city.getName()).toBeDefined());
    citySubscription.unsubscribe();
  });

  it('keeps the fallback usable when approximate permission is refused', async () => {
    check.and.resolveTo({ location: 'prompt', coarseLocation: 'prompt' });
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(request).toHaveBeenCalledOnceWith({ permissions: ['coarseLocation'] });
    expect(position).not.toHaveBeenCalled();
    expect(service.locationAvailable()).toBeFalse();
    expect(service.coordinates$.value).toEqual({ lat: 31.768318, lng: 35.213711 });
    expect(service.locationMessage()).toContain('הרשאת המיקום לא אושרה');
  });

  it('uses the location permission alias on iOS', async () => {
    (Capacitor.getPlatform as jasmine.Spy).and.returnValue('ios');
    check.and.resolveTo({ location: 'prompt', coarseLocation: 'prompt' });
    request.and.resolveTo({ location: 'granted', coarseLocation: 'granted' });
    const service = TestBed.inject(LocationService);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(request).toHaveBeenCalledOnceWith({ permissions: ['location'] });
    expect(service.locationAvailable()).toBeTrue();
  });
});
