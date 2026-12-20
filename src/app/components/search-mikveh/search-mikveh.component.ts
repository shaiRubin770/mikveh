import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Component, inject, Signal, ChangeDetectionStrategy, signal } from '@angular/core';
import { IonSearchbar, IonButton, IonIcon, IonSkeletonText } from '@ionic/angular/standalone';
import { BehaviorSubject, catchError, combineLatest, distinctUntilChanged, fromEvent, map, merge, of, shareReplay, tap, switchMap, timeout } from 'rxjs';
import { DalService } from 'src/app/services/dal.service';
import { LocationService } from 'src/app/services/location.service';
import { IMikveh } from 'src/app/interfaces/mikveh.interface';
import { addIcons } from 'ionicons';
import { chevronDownOutline, chevronUpOutline, locationOutline } from 'ionicons/icons';
import { TranslateHebPipe } from 'src/app/pipes/translate-heb.pipe';
import { EventsService } from 'src/app/services/events.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { LocationPickerComponent } from '../location-picker/location-picker.component';
import { TelHighlightPipe } from 'src/app/pipes/tel-highlight.pipe';


@Component({
    selector: 'app-search-mikveh',
    templateUrl: './search-mikveh.component.html',
    styleUrls: ['./search-mikveh.component.scss'],
    imports: [LocationPickerComponent, IonIcon, IonButton,
        CommonModule,
        IonSearchbar,
        AsyncPipe,
        DatePipe,
        TranslateHebPipe,
        TelHighlightPipe,
         IonSkeletonText],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchMikvehComponent  {
  dal = inject(DalService);
  location = inject(LocationService);
  events = inject(EventsService);
  visibleCount = signal(15);
  searchError = signal('');
  private reload = new BehaviorSubject(0);

  isLoading = signal<boolean>(true);
  keyStroke = new BehaviorSubject<string>('');
  candleLighting$ = this.events.candleLighting$;

  candleLighting: Signal<Date> = toSignal<Date>(this.events.candleLighting$) as Signal<Date>;
  shabatHavdalah: Signal<Date> = toSignal<Date>(this.events.shabatHavdalah$) as Signal<Date>;

  mikvehs$ = combineLatest([
    merge(this.reload, fromEvent(window, 'online'), fromEvent(window, 'offline')).pipe(switchMap(() => {
      this.searchError.set('');
      return this.dal.getMikvehList().pipe(
        timeout({ first: 12000 }),
        catchError(() => {
          this.searchError.set('רשימת המקוואות לא נטענה. בדקי את החיבור לאינטרנט ונסי שוב.');
          return of([] as IMikveh[]);
        }),
      );
    })),
    this.keyStroke.pipe(distinctUntilChanged()),
    this.location.coordinates$,
  ]).pipe(
    tap(() => this.isLoading.set(true)),
    map(([results, key, center]) => {
      const needle = key.trim().toLowerCase();
      const filtered = results.filter((result:IMikveh) => {
        return (
          (result.name ?? '').toLowerCase().includes(needle) ||
          (result.address ?? '').toLowerCase().includes(needle)
        );
      });
      const ordered = filtered.sort((a: IMikveh, b: IMikveh) => {
        const { lat: latC, lng: lngC } = center;
        const { lat: latA, lng: lngA } = a;
        const { lat: latB, lng: lngB } = b;
        const dis0 = this.location.calcDistance(latC, lngC, latA, lngA);
        const dis1 = this.location.calcDistance(latC, lngC, latB, lngB);
        const dis = dis0 - dis1 ;
        return dis;
      });
      return ordered;

    }),

    tap(() => this.isLoading.set(false)),
    catchError((err) => {
      console.error('Error fetching mikvehs:', err);
      this.isLoading.set(false);
      return of([] as IMikveh[]);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor() {
        addIcons({ chevronDownOutline, chevronUpOutline, locationOutline});

  }
  retrySearch() { this.reload.next(this.reload.value + 1); }

  search(event: any) {
    this.visibleCount.set(15);
    this.keyStroke.next(event.target.value ?? '');

  }

  flipOnClick(mikveh: IMikveh) {
    mikveh['expanded'] = !mikveh['expanded'];
  }

  getAddHoursRelative(hours: number, date: Date, mikveh: IMikveh, path: string): Date {
    const newTime = new Date(date);
    const dateNum = newTime.setMinutes(date.getMinutes() + (hours*60));
    const a = new Date(dateNum);
    return a;
  }
}
