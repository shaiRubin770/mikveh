import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ReadingPreferencesService {
  readonly scale = signal(1);
  readonly theme = signal('pink');
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem('reading-preferences') ?? '{}');
      this.scale.set([1, 1.2, 1.4, 1.6].includes(saved.scale) ? saved.scale : 1);
      this.theme.set(['pink', 'cream', 'contrast'].includes(saved.theme) ? saved.theme : 'pink');
    } catch { /* Use the defaults if storage is unavailable. */ }
    this.apply();
  }
  setScale(value: number) {
    this.scale.set(Math.max(1, Math.min(1.6, Math.round(value * 10) / 10)));
    this.apply();
  }
  setTheme(value: string) {
    this.theme.set(value);
    this.apply();
  }
  private apply() {
    document.documentElement.style.setProperty('--reading-scale', String(this.scale()));
    document.documentElement.dataset['readingTheme'] = this.theme();
    try {
      localStorage.setItem('reading-preferences', JSON.stringify({ scale: this.scale(), theme: this.theme() }));
    } catch { /* Reading controls also work without persistence. */ }
  }
}
