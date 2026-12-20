import { TestBed } from '@angular/core/testing';
import { HavdalahEvent, Location } from '@hebcal/core';
import { firstValueFrom, of } from 'rxjs';
import { EventsService } from './events.service';
import { LocationService } from './location.service';

describe('EventsService', () => {
  it('applies the three-minute adjustment once across repeated views in Safed', async () => {
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2026, 11, 17, 12));
      TestBed.configureTestingModule({ providers: [{
        provide: LocationService,
        useValue: { closestCity$: of(Location.lookup('Safed')), coordinates$: of({ lat: 32.965, lng: 35.495 }) },
      }] });
      const service = TestBed.inject(EventsService);
      const events = await firstValueFrom(service.weekEvents$);
      const event = events.find(e => e instanceof HavdalahEvent && e.getDate().getDay() === 6) as HavdalahEvent;
      const original = event.eventTime.getTime();
      for (let i = 0; i < 4; i++) {
        const time = await firstValueFrom(service.shabatHavdalah$);
        expect(time.getTime()).toBe(original + 180000);
        expect(event.eventTime.getTime()).toBe(original);
      }
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
