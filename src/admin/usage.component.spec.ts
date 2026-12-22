import { TestBed } from '@angular/core/testing';
import { AdminUsageService, StoreUsage } from '../app/admin/admin-usage.service';
import { UsageComponent } from './usage.component';

describe('UsageComponent', () => {
  const summary: StoreUsage = {
    schemaVersion: 1, store: 'googlePlay', periodStart: '2026-11-13', periodEnd: '2026-12-12',
    refreshedAt: '2026-12-17T10:00:00Z', installedDevices: 11,
    installs30Days: 9, uninstalls30Days: 0, averageRating: null,
  };
  async function render(data: StoreUsage | null) {
    TestBed.configureTestingModule({ providers: [
      { provide: AdminUsageService, useValue: { load: () => Promise.resolve(data) } },
    ] });
    const fixture = TestBed.createComponent(UsageComponent);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }
  it('preserves source calendar dates in a timezone east of UTC and displays zero separately from missing data', async () => {
    const fixture = await render(summary);
    expect(fixture.nativeElement.textContent).toContain('13/11/2026–12/12/2026');
    const values = Array.from(fixture.nativeElement.querySelectorAll('dd') as NodeListOf<HTMLElement>).map(item => item.textContent?.trim());
    expect(values).toEqual(['11', '9', '0', 'אין נתון']);
  });
  it('shows the last successful summary with a warning when the source refresh fails', async () => {
    const fixture = await render({ ...summary, refreshFailed: true });
    expect(fixture.nativeElement.textContent).toContain('מוצגים הנתונים מהבדיקה המוצלחת האחרונה');
    expect(fixture.nativeElement.textContent).toContain('מכשירים עם האפליקציה');
  });
  it('explains incomplete coverage and a missing store connection', async () => {
    const fixture = await render({ ...summary, installs30Days: 9, uninstalls30Days: 0, reportedDays30Days: 12 });
    expect(fixture.nativeElement.textContent).toContain('12 מתוך 30 ימים');
    expect(fixture.nativeElement.textContent).toContain('התקנות ב־12 ימי דיווח');
    expect(fixture.nativeElement.textContent).toContain('ימי הדיווח הזמינים בלבד');
    fixture.componentInstance.data.set(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('עדיין לא חוברו');
  });
});
