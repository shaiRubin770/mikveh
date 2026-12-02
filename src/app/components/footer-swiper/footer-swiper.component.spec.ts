import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { register } from 'swiper/element/bundle';
import { CacheService } from '../../services/cache.service';
import { TopicNavigationService } from '../../services/topic-navigation.service';
import { FooterSwiperComponent } from './footer-swiper.component';

register();

describe('FooterSwiperComponent RTL navigation', () => {
  it('reaches the last topics without moving the tabs into blank space', async () => {
    const topics = Array.from({ length: 10 }, (_, index) => ({ id: String(index), title: `נושא ${index}` }));
    TestBed.configureTestingModule({ imports: [FooterSwiperComponent], providers: [
      { provide: CacheService, useValue: { topics$: new BehaviorSubject(topics) } },
    ] });
    const fixture = TestBed.createComponent(FooterSwiperComponent);
    fixture.nativeElement.style.cssText = 'display:block;width:360px;height:90px';
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.componentInstance.swiperRef.nativeElement;
    const swiper = element.swiper;
    swiper.update();
    expect(swiper.rtlTranslate).toBeTrue();
    expect(swiper.params.slidesPerView).toBe(4);
    expect(swiper.slides.length).toBe(10);
    swiper.slideTo(9, 0);
    expect(swiper.isEnd).toBeTrue();
    expect(swiper.translate).toBeGreaterThan(0);
    const frame = element.getBoundingClientRect();
    const last = swiper.slides[9].getBoundingClientRect();
    expect(last.left).toBeGreaterThanOrEqual(frame.left - 1);
    expect(last.right).toBeLessThanOrEqual(frame.right + 1);
    swiper.slideTo(0, 0);
    expect(swiper.isBeginning).toBeTrue();
    expect(swiper.translate).toBe(0);
    // Ionic moves a routed view after its child view hooks have already run.
    const parent = element.parentElement;
    element.remove();
    parent.appendChild(element);
    expect(element.swiper.destroyed).toBeTrue();
    fixture.componentInstance.initialize();
    expect(element.swiper.initialized).toBeTrue();
    expect(element.swiper.params.slidesPerView).toBe(4);
    expect(element.swiper.rtlTranslate).toBeTrue();
    // Main-slide swipes feed the selected topic independently of the footer's
    // own scroll position. Exactly one visible tab must identify that page.
    fixture.componentRef.setInput('activeIndex', 8);
    fixture.detectChanges();
    await fixture.whenStable();
    const selected = fixture.nativeElement.querySelectorAll('[aria-current="page"]');
    expect(selected.length).toBe(1);
    expect(selected[0].textContent).toContain('נושא 8');
    expect(selected[0].classList.contains('active-topic')).toBeTrue();
    expect(element.swiper.activeIndex).toBeGreaterThan(0);
    const navigate = spyOn(TestBed.inject(TopicNavigationService), 'openTopic');
    selected[0].click();
    expect(navigate).toHaveBeenCalledWith('8');
  });
});
