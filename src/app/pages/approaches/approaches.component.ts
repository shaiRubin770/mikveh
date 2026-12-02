import { Component, ChangeDetectionStrategy, OnInit, CUSTOM_ELEMENTS_SCHEMA, ViewChild, inject } from '@angular/core';
import { MainSwiperComponent } from '../../components/main-swiper/main-swiper.component';
import { FooterSwiperComponent } from '../../components/footer-swiper/footer-swiper.component';
import { TopButtonsComponent } from '../../components/top-buttons/top-buttons.component';
import { SegmentCustomEvent } from '@ionic/core';
import { addIcons } from 'ionicons';
import { chevronForwardCircle, colorPalette, document, globe } from 'ionicons/icons';
import { register } from 'swiper/element/bundle';
import { IonContent, IonFooter } from '@ionic/angular/standalone';
import { CacheService } from 'src/app/services/cache.service';

register();

@Component({
    selector: 'app-approaches',
    templateUrl: './approaches.component.html',
    styleUrls: ['./approaches.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [CacheService],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [
        MainSwiperComponent,
        FooterSwiperComponent,
        // TopButtonsComponent,
        IonContent,
        IonFooter
    ]
})
export class ApproachesComponent{
  @ViewChild(MainSwiperComponent) mainSwiper!: MainSwiperComponent;
  @ViewChild(FooterSwiperComponent) footerSwiper!: FooterSwiperComponent;

  ionViewDidEnter() {
    // Ionic reparents the routed page, disconnecting Swiper's custom elements.
    // Reinitialize after that transition, with the footer ready before Thumbs.
    this.footerSwiper.initialize();
    this.mainSwiper.initialize();
  }

  cache = inject(CacheService);
  topics$ = this.cache.topics$;

  // onSlideChange({detail}: any) {
  //   const swiper: Swiper = detail[0];
  //   if (!swiper.destroyed) {
  //     this.activeIndex.set(swiper.activeIndex);
  //   }
  // }

  constructor() {
    addIcons({document, chevronForwardCircle,colorPalette, globe });
  }



  onSelectionChanged({detail:{value}}:SegmentCustomEvent) {
    console.log(value);
    this.cache.setApproach(value!.toString());
  }

  onToggleChangeDarkMode($event: CustomEvent) {
    this.cache.setDarkMode($event.detail.checked);
  }


}
