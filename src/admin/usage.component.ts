import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AdminUsageService, StoreUsage } from '../app/admin/admin-usage.service';

@Component({
  selector: 'app-admin-usage',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './usage.component.html',
})
export class UsageComponent {
  private readonly service = inject(AdminUsageService);
  private readonly destroyRef = inject(DestroyRef);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly data = signal<StoreUsage | null>(null);

  constructor() { void this.load(); }

  get stale(): boolean {
    const data = this.data();
    return !!data && Date.now() - Date.parse(data.periodEnd) > 8 * 86400000;
  }

  async load(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const data = await this.service.load();
      if (!this.destroyRef.destroyed) this.data.set(data);
    } catch (error) {
      console.warn('Google Play statistics could not be loaded', { code: (error as { code?: string })?.code ?? (error as Error)?.message ?? 'unknown' });
      if (!this.destroyRef.destroyed) this.error.set('לא ניתן לטעון את הנתונים כרגע. בדקו את החיבור והרשאות הגישה ונסו שוב.');
    } finally {
      if (!this.destroyRef.destroyed) this.busy.set(false);
    }
  }
}
