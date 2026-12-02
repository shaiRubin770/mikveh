import { DestroyRef, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import {
  AndroidSettings,
  IOSSettings,
  NativeSettings,
} from 'capacitor-native-settings';
import { BehaviorSubject, map, Observable, shareReplay, tap } from 'rxjs';
import citiesObj from '../../assets/data/cities.json';
import { CacheService } from './cache.service';
import { Locale, Location } from '@hebcal/core';
import '@hebcal/cities';

export const LOCATION_API = new InjectionToken<typeof Geolocation>('LOCATION_API', {
  providedIn: 'root', factory: () => Geolocation,
});
export const LOCATION_APP = new InjectionToken<typeof App>('LOCATION_APP', {
  providedIn: 'root', factory: () => App,
});
export const LOCATION_SETTINGS = new InjectionToken<typeof NativeSettings>('LOCATION_SETTINGS', {
  providedIn: 'root', factory: () => NativeSettings,
});
@Injectable({
  providedIn: 'root',
})
export class LocationService {
  cache = inject(CacheService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly app = inject(LOCATION_APP);
  private readonly geolocation = inject(LOCATION_API);
  private readonly settings = inject(LOCATION_SETTINGS);
  readonly locationAvailable = signal(false);
  readonly locationBusy = signal(false);
  readonly locationMessage = signal('עד לקבלת מיקום, הזמנים והחיפוש מבוססים על ירושלים.');
  cities = Object.keys(citiesObj);
  cityOptions = Object.entries(citiesObj).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'he'));
  readonly selectedCity = signal('');
  coordinates$ = new BehaviorSubject({ lat: 31.768318, lng: 35.213711 });
  isNative = Capacitor.isNativePlatform(); // true on iOS/Android, false on web
  platform = Capacitor.getPlatform();
  closestCity: Location ;

  mapCenter$: Observable<google.maps.LatLngLiteral> = this.coordinates$.pipe(
    map((coordinates) => {
      const rtn: google.maps.LatLngLiteral = {
        lat: coordinates.lat,
        lng: coordinates.lng,
      };
      return rtn;
    })
  );

  closestCity$ = this.coordinates$.pipe(
    map(({ lat, lng }) => {
      // gte the city that is closest to the coordinates
      let closest = Location.lookup(this.cities[0]) as Location;
      for (const city of this.cities.slice(1)) {
        const location = Location.lookup(city) as Location;
        const disClosest = this.calcDistance(
          lat,
          lng,
          closest.getLatitude(),
          closest.getLongitude()
        );
        const disCurrent = this.calcDistance(
          lat,
          lng,
          location.getLatitude(),
          location.getLongitude()
        );
        if (disCurrent < disClosest) {
          closest = location;
        }
      }
      return closest;
    }),
    tap((closestCityData) => {
      this.closestCity = closestCityData;
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  closestCityHebName$ = this.closestCity$.pipe(
    map((city) => {
      const cityName = city.getName() as keyof typeof citiesObj;
      const hebrewName = citiesObj[cityName];
      return hebrewName;
    })
  );

  options: PositionOptions = {
    maximumAge: 60000,
    timeout: 6000,
    enableHighAccuracy: false,
  };
  constructor() {
    const refreshOnReturn = () => {
      if (!this.selectedCity() && (this.isNative || !document.hidden)) void this.refreshLocation(false, true);
    };
    if (this.isNative) {
      const listener = this.app.addListener('appStateChange', state => {
        if (state.isActive) refreshOnReturn();
      });
      this.destroyRef.onDestroy(() => { void listener.then(handle => handle.remove()); });
    } else {
      window.addEventListener('focus', refreshOnReturn);
      document.addEventListener('visibilitychange', refreshOnReturn);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('focus', refreshOnReturn);
        document.removeEventListener('visibilitychange', refreshOnReturn);
      });
      // A permission can change while this page remains open, without a reload.
      if (navigator.permissions) {
        void navigator.permissions.query({ name: 'geolocation' }).then(permission => {
          if (this.destroyRef.destroyed) return;
          const changed = () => { if (permission.state === 'granted') refreshOnReturn(); };
          permission.addEventListener('change', changed);
          this.destroyRef.onDestroy(() => permission.removeEventListener('change', changed));
        }).catch(() => {});
      }
    }
    try {
      const city = localStorage.getItem('selected-location-city');
      if (city && this.cities.includes(city)) { this.selectCity(city); return; }
    } catch { /* Continue with automatic location. */ }
    void this.refreshLocation();
  }

  async refreshLocation(requestPermission = false, grantedOnly = false) {
    if (this.locationBusy()) return;
    this.locationBusy.set(true);
    const cityAtStart = this.selectedCity();
    try {
      // Browsers can leave a permission prompt pending indefinitely. Ask only
      // on an explicit click; use an already granted permission at startup.
      if (!this.isNative && !requestPermission) {
        const permission = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => undefined);
        if (permission && permission.state !== 'granted') return;
      }
      const position = this.isNative
        ? await this.getCurrentLocationNative(requestPermission, grantedOnly)
        : await this.getCurrentLocationWeb(this.options);
      if (position && this.selectedCity() === cityAtStart) {
        this.coordinates$.next({ lat: position.coords.latitude, lng: position.coords.longitude });
        this.selectedCity.set('');
        try { localStorage.removeItem('selected-location-city'); } catch {}
        this.locationAvailable.set(true);
        this.locationMessage.set('');
      }
    } catch (error: any) {
      this.locationMessage.set(error?.code === 3
        ? 'איתור המיקום התעכב. נסי שוב או בחרי עיר.'
        : error?.code === 2
          ? 'המכשיר לא מסר מיקום, גם אם ההרשאה מאושרת. ודאי ששירותי המיקום פעילים, או בחרי עיר.'
          : 'לא ניתן לקבל מיקום. בדקי שהמיקום במכשיר פעיל ושהרשאת המיקום מאושרת.');
    } finally {
      this.locationBusy.set(false);
    }
  }

  calcDistance(latA: number, lonA: number, latB: number, lonB: number) {
    const dis = Math.sqrt(
      Math.abs(Math.abs(latA) - Math.abs(latB)) ** 2 +
        Math.abs(Math.abs(lonA) - Math.abs(lonB)) ** 2
    );
    return dis;
  }

  async getCurrentLocationNative(requestPermission = false, grantedOnly = false) {
    let permissions = await this.geolocation.checkPermissions();
    const granted = () => permissions.location === 'granted' || permissions.coarseLocation === 'granted';
    // A previous refusal must never send the user out of the app at startup.
    // Only a deliberate retry may request permission again.
    if (!granted() && !grantedOnly && (requestPermission || permissions.location === 'prompt')) {
      permissions = await this.geolocation.requestPermissions();
    }
    if (!granted()) {
      this.locationMessage.set('הרשאת המיקום לא אושרה. אפשר להמשיך לפי ירושלים, או לאשר מיקום בהרשאות האפליקציה.');
      return null;
    }
    return this.geolocation.getCurrentPosition(this.options);
  }

  async getCurrentLocationWeb(
    options?: PositionOptions
  ): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(
          new Error('Geolocation is not supported by this browser.')
        );
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }
  openSettings(app = false) {
    return this.settings.open({
      optionAndroid: app
        ? AndroidSettings.ApplicationDetails
        : AndroidSettings.Location,
      optionIOS: IOSSettings.App,
    });
  }

  selectCity(cityId: string) {
    if (!this.cities.includes(cityId)) return;
    const city = Location.lookup(cityId);
    if (!city) return;
    this.coordinates$.next({ lat: city.getLatitude(), lng: city.getLongitude() });
    this.selectedCity.set(cityId);
    this.locationAvailable.set(true);
    this.locationMessage.set('');
    try { localStorage.setItem('selected-location-city', cityId); } catch {}
  }

  setMapCenter(lat: number, lng: number) {
    this.coordinates$.next({ lat, lng });
  }

}
