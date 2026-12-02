import { AsyncPipe, CommonModule } from '@angular/common';
import { AfterViewInit, afterRenderEffect, input, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild, inject } from '@angular/core';
import { IonText } from "@ionic/angular/standalone";
import { TopicNavigationService } from 'src/app/services/topic-navigation.service';
import { CacheService } from 'src/app/services/cache.service';

@Component({
    selector: 'app-footer-swiper',
    imports: [IonText,
      //  IonAvatar,

        CommonModule, AsyncPipe
    ],
    templateUrl: './footer-swiper.component.html',
    styleUrl: './footer-swiper.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FooterSwiperComponent implements AfterViewInit {
  readonly activeIndex = input(0);
  readonly navigation = inject(TopicNavigationService);

  constructor() {
    afterRenderEffect(() => {
      const index = this.activeIndex();
      const swiper = this.swiperRef?.nativeElement?.swiper;
      if (!swiper || swiper.destroyed) return;
      if (index < swiper.activeIndex || index >= swiper.activeIndex + 4) swiper.slideTo(index);
    });
  }

  @ViewChild('swiper') swiperRef!: ElementRef;

  ngAfterViewInit() {
    // Angular applies dir after the custom element connects. Initialize only
    // once the RTL attribute and topic slides are in the DOM.
    this.initialize();
  }

  initialize() {
    this.swiperRef.nativeElement.initialize();
    this.swiperRef.nativeElement.swiper?.changeLanguageDirection('rtl');
  }
  cache = inject(CacheService);
  topics$ = this.cache.topics$;

}
