import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonButtons, IonMenuButton, IonPopover } from '@ionic/angular/standalone';
import { combineLatest, map } from 'rxjs';
import { ApproachName } from 'src/app/interfaces/approaches';
import { ApproachService } from 'src/app/services/approach.service';
import { CacheService } from 'src/app/services/cache.service';
import { ReadingPreferencesService } from 'src/app/services/reading-preferences.service';

@Component({
  selector: 'app-top-buttons',
  imports: [AsyncPipe, IonButtons, IonMenuButton, IonPopover],
  templateUrl: './top-buttons.component.html',
  styleUrl: './top-buttons.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopButtonsComponent {
  cache = inject(CacheService);
  reading = inject(ReadingPreferencesService);
  approach = inject(ApproachService);
  approachOptionKeys = [
    ApproachName.CHABAD,
    ApproachName.SEPHARDI_OVADIA,
    ApproachName.SEPHARDI_MORDECHAI_ELIYAHU,
  ];
  approaches$ = this.approach.approaches$;
  selectedApproach$ = this.approach.approach$;
  selectedApproachNameHeb$ = combineLatest([this.selectedApproach$, this.approaches$]).pipe(
    map(([selected, approaches]) => (approaches[selected.name] ?? selected).nameHeb),
  );
  chooseApproach(approach: string) {
    this.cache.setApproach(approach);
  }
}
