import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Component, ElementRef, inject, OnInit, QueryList, Signal, ViewChild, ViewChildren, ChangeDetectionStrategy, signal } from '@angular/core';
import { IonSearchbar, IonButton, IonIcon, IonList, IonItem, IonSkeletonText } from '@ionic/angular/standalone';
import { BehaviorSubject, catchError, combineLatest, distinctUntilChanged, map, Observable, of, shareReplay, tap, merge, Subject, switchMap, timeout } from 'rxjs';
import { DalService } from 'src/app/services/dal.service';
import { GoogleMap, MapMarker, MapAdvancedMarker } from '@angular/google-maps';
import { LocationService } from 'src/app/services/location.service';
import { IMikveh } from 'src/app/interfaces/mikveh.interface';
import { addIcons } from 'ionicons';
import { chevronDownOutline, chevronUpOutline, locationOutline } from 'ionicons/icons';
import { TranslateHebPipe } from 'src/app/pipes/translate-heb.pipe';
import { EventsService } from 'src/app/services/events.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { Loader } from '@googlemaps/js-api-loader';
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
        GoogleMap,
        MapAdvancedMarker,
        DatePipe,
        // IonList,
        TranslateHebPipe,
        TelHighlightPipe,
        // IonItem,
         IonSkeletonText],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchMikvehComponent  {
  dal = inject(DalService);
  location = inject(LocationService);
  events = inject(EventsService);
  visibleCount = signal(15);
  showMap = signal(false);
  mapLoading = signal(false);
  mapError = signal('');
  searchError = signal('');
  private reload = new BehaviorSubject(0);

  @ViewChild('googleMap') map!: GoogleMap;
  @ViewChildren('dynamicElement') dynamicElements!: QueryList<ElementRef>;
  @ViewChild('wrapper') wrapper!: ElementRef;

  private mapCenter = new Subject<google.maps.LatLngLiteral>();
  center$: Observable<google.maps.LatLngLiteral> = merge(this.location.mapCenter$, this.mapCenter);
  isLoading = signal<boolean>(true);
  keyStroke = new BehaviorSubject<string>('');
  candleLighting$ = this.events.candleLighting$;

  candleLighting: Signal<Date> = toSignal<Date>(this.events.candleLighting$) as Signal<Date>;
  shabatHavdalah: Signal<Date> = toSignal<Date>(this.events.shabatHavdalah$) as Signal<Date>;

  mikvehs$ = combineLatest([
    this.reload.pipe(switchMap(() => {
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
    this.center$,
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
  async openMap() {
    if (this.mapLoading()) return;
    this.mapLoading.set(true);
    this.mapError.set('');
    try {
      await new Loader({ apiKey: 'AIzaSyBzW1gqhV_ihDBmweC1GgLZ0__z4T1SS3c', version: 'weekly', language: 'iw' }).load();
      this.showMap.set(true);
    } catch {
      this.mapError.set('לא ניתן לטעון את המפה. אפשר להמשיך לחפש ברשימה.');
    } finally {
      this.mapLoading.set(false);
    }
  }

  retrySearch() { this.reload.next(this.reload.value + 1); }

  search(event: any) {
    this.visibleCount.set(15);
    this.keyStroke.next(event.target.value ?? '');

  }

  flipOnClick($event: IMikveh) {
    $event['expanded'] = !$event['expanded'];
    // if($event.target instanceof HTMLElement) {
    //   $event.target.classList.toggle('flipped');
    // }


  }

  selectMikveh($event: MouseEvent) {

    // let target = $event.target as HTMLElement;


    // if($event.target instanceof HTMLElement) {
    //   while (!target.classList.contains('mikveh')) {
    //     target = target.parentElement as HTMLElement;
    //   }
    //   target.classList.toggle('expanded');
    // }
  }

  getAddHoursRelative(hours: number, date: Date, mikveh: IMikveh, path: string): Date {
    const newTime = new Date(date);
    const dateNum = newTime.setMinutes(date.getMinutes() + (hours*60));
    const a = new Date(dateNum);
    return a;
  }


  mapDragend() {
   const latLng: google.maps.LatLng = this.map.getCenter() as google.maps.LatLng;
    const  { lat, lng } = latLng.toJSON();
    this.mapCenter.next({lat,lng});
  }
  markClick($event: IMikveh) {
    this.mapCenter.next({ lat: $event.lat, lng: $event.lng });
    // const elements:ElementRef[] = this.dynamicElements.toArray();
    // const element:ElementRef = elements.find((element) => element.nativeElement.id === $event.id) as ElementRef;
    // element.nativeElement.focus();
    // element.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start', alignToTop: true });
    this.wrapper?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $event['expanded'] = true;


  }

  createPinElement(mikveh: IMikveh):google.maps.marker.AdvancedMarkerElementOptions {
    const rtn: google.maps.marker.AdvancedMarkerElementOptions = {
      title: mikveh.name,

    };
    return rtn;
  }



}
