import { Component, inject, signal } from '@angular/core';
import { IonIcon, IonModal } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locationOutline } from 'ionicons/icons';
import { LocationService } from '../../services/location.service';

@Component({
  selector: 'app-location-picker',
  imports: [IonIcon, IonModal],
  template: `
    <span role="status">
      @if (location.locationBusy()) { מאתרת מיקום… }
      @else if (location.usingLastKnown()) { לפי המיקום האחרון }
      @else if (!location.locationAvailable()) { לפי ירושלים כברירת מחדל }
    </span>
    <button type="button" class="location-trigger" aria-label="הגדרות מיקום" title="הגדרות מיקום" (click)="editing.set(true)">
      <ion-icon name="location-outline" aria-hidden="true"></ion-icon>
    </button>
    <ion-modal [isOpen]="editing()" (didDismiss)="editing.set(false)" class="location-modal">
      <ng-template>
      <div class="location-picker" dir="rtl">
        <header><h2>מיקום</h2><button type="button" (click)="editing.set(false)">סגירה</button></header>
        <p role="status">{{ location.locationBusy() ? 'מאתרת את המיקום. אפשר גם לבחור עיר ידנית.' :
          location.locationMessage() || (location.usingLastKnown() ? 'הזמנים והמקוואות מוצגים לפי המיקום האחרון שהתקבל מהמכשיר.' :
          'הזמנים והמקוואות מחושבים לפי המיקום שנבחר.') }}</p>
        <button type="button" class="device-location" [disabled]="location.locationBusy()" (click)="update()">
          {{ location.locationBusy() ? 'מאתרת מיקום…' : 'שימוש במיקום הנוכחי שלי' }}
        </button>
        <label>או בחירת עיר
          <select [value]="location.selectedCity()" (change)="chooseCity($event)">
            <option value="" disabled>בחרי עיר</option>
            @for (city of location.cityOptions; track city.id) { <option [value]="city.id">{{ city.name }}</option> }
          </select>
        </label>
        @if (location.isNative && location.locationMessage() && !location.locationBusy()) {
          <div class="settings-links">
            <button type="button" (click)="location.openSettings(true)">הרשאות האפליקציה</button>
            @if (location.platform === 'android') {
              <button type="button" (click)="location.openSettings()">הגדרות מיקום במכשיר</button>
            }
          </div>
        }
      </div>
      </ng-template>
    </ion-modal>
  `,
  styles: [`
    :host { display: block; width: 100%; text-align: end; }
    span { font-size: 0.85rem; vertical-align: middle; }
    .location-picker { padding: 1.25rem; font-size: 0.95rem; color: #111; text-align: start; background: var(--app); height: 100%; overflow-y: auto; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    h2 { font-size: 1.2rem; margin: 0; }

    .location-modal { --background: #f3c3c3; --height: 370px; --border-radius: 1.25rem; }
    .location-trigger { display: inline-grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; background: transparent; }
    ion-icon { font-size: 24px; }
    .settings-links { margin-top: 1rem; }
    p { margin: 0 0 0.5rem; }
    label { display: grid; gap: 0.5rem; margin: 1.25rem 0 0; }
    select { width: 100%; min-height: 48px; padding: 0.5rem; border: 1px solid #a77a7a; border-radius: 0.75rem; min-width: 0; color: #111; background: white; }
    button { padding: 0.5rem; margin: 0.25rem; border: 1px solid #a77a7a; border-radius: 0.75rem; background: #fff1f2; color: #111; min-height: 44px; }
    .device-location { display: block; width: 100%; margin: 1rem 0 0; min-height: 48px; }
    header button { margin: 0; }
  `],
})
export class LocationPickerComponent {
  location = inject(LocationService);
  constructor() { addIcons({ locationOutline }); }
  editing = signal(false);
  chooseCity(event: Event) {
    this.location.selectCity((event.target as HTMLSelectElement).value);
    this.editing.set(false);
  }
  async update() {
    await this.location.refreshLocation(true);
    if (this.location.locationAvailable() && !this.location.locationMessage()) this.editing.set(false);
  }
}
