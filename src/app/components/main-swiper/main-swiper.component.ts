import { AsyncPipe, CommonModule } from '@angular/common';
import {
  AfterViewInit,
  afterNextRender,
  Injector,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  inject,
  ViewChild,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { addIcons } from 'ionicons';
import { IonIcon, IonPopover } from '@ionic/angular/standalone';
import {
  chevronForwardCircle,
  colorPalette,
  document,
  globe,
  informationCircleOutline,
} from 'ionicons/icons';
import { ContentSyncService } from 'src/app/services/content-sync.service';
import { CacheService } from 'src/app/services/cache.service';
import { combineLatest, map, withLatestFrom } from 'rxjs';
import { ApproachService } from 'src/app/services/approach.service';
import { buildTopicSections } from 'src/app/utils/topic-sections';
import { DayTimesHeaderComponent } from '../day-times-header/day-times-header.component';
import { TopicNavigationService } from 'src/app/services/topic-navigation.service';

@Component({
    selector: 'app-main-swiper',
    imports: [CommonModule, AsyncPipe, IonIcon, IonPopover, DayTimesHeaderComponent],
    templateUrl: './main-swiper.component.html',
    styleUrl: './main-swiper.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class MainSwiperComponent implements AfterViewInit {
  activeIndex = signal(0);
  atStart = signal(true);
  atEnd = signal(false);
  cache = inject(CacheService);
  approach = inject(ApproachService);
  topicNavigation = inject(TopicNavigationService);
  destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  @ViewChild('swiper') swiperRef!: ElementRef;

  topics$ = this.cache.topics$;
  ads$ = inject(ContentSyncService).ads$;
  selectedApproach$ = this.approach.approach$;

  viewTopics$ = combineLatest([this.topics$, this.selectedApproach$]).pipe(
    map(([topics, approach]) => topics.map(topic => ({
      ...topic,
      sections: buildTopicSections(topic.content[approach.contentKey ?? approach.name] ?? [], approach.name, topic.title),
    }))),
  );

  constructor( ) {
    addIcons({ document, chevronForwardCircle, colorPalette, globe, informationCircleOutline });

  }

  ngAfterViewInit() {

    // The main swiper must not initialize the footer through Thumbs before
    // Angular has applied its slides-per-view and RTL attributes.
    afterNextRender(() => {
      this.initialize();
    }, { injector: this.injector });

    this.topicNavigation.topicRequests$
      .pipe(
        withLatestFrom(this.topics$),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(([topicId, topics]) => this.slideToTopic(topicId, topics));
  }

  initialize() {
    const element = this.swiperRef.nativeElement;
    element.initialize();
    element.swiper?.changeLanguageDirection('rtl');
    this.syncNavigation();
  }

  syncNavigation() {
    const swiper = this.swiperRef?.nativeElement.swiper;
    if (!swiper) return;
    this.activeIndex.set(swiper.activeIndex);
    this.atStart.set(swiper.isBeginning);
    this.atEnd.set(swiper.isEnd);
  }
  previousTopic() { this.swiperRef.nativeElement.swiper?.slidePrev(); }
  nextTopic() { this.swiperRef.nativeElement.swiper?.slideNext(); }

  private slideToTopic(topicId: string, topics: any[]) {
    const index = topics.findIndex(topic => topic.id === topicId);
    if (index < 0) return;

    setTimeout(() => {
      this.swiperRef?.nativeElement?.swiper?.slideTo(index);
    });
  }

  /**
   * Kept for existing deep links/bookmarks such as /approaches?topic=shiva-nekyim
   * if they were already opened before this internal navigation flow existed.
   */
  ngOnInit() {
    const params = new URLSearchParams(window.location.search);
    const topicId = params.get('topic');
    if (!topicId) return;
    window.history.replaceState({}, '', window.location.pathname);

    this.topics$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(topics => this.slideToTopic(topicId, topics));
  }

  jsonEscape = (str: string) => {
    return str
      .replace(/\n/g, '\\\\n')
      .replace(/\r/g, '\\\\r')
      .replace(/\t/g, '\\\\t');
  };
}
