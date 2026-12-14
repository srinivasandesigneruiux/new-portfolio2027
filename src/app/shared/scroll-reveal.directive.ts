import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, Renderer2, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

export type RevealVariant = 'fade-up' | 'fade-in' | 'fade-left' | 'fade-right' | 'zoom' | 'blur' | 'clip';

/**
 * Reveals an element when it scrolls into view.
 * Variants: fade-up | fade-in | fade-left | fade-right | zoom | blur | clip
 * Uses the individual `translate`/`scale` CSS properties so it never fights
 * with `transform` (used by tilt / hover effects on the same element).
 *
 * Robustness: an element is revealed as soon as its top edge enters the viewport
 * (or has already been scrolled past). This works for very tall images (a % threshold
 * can never be reached when the element is taller than the screen) and when the page
 * is scrolled quickly / jumped, where IntersectionObserver may never report the element.
 */
@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly motion = inject(MotionService);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private revealed = false;
  private timers: ReturnType<typeof setTimeout>[] = [];

  @Input() appScrollReveal: RevealVariant | '' = 'fade-up';
  @Input() revealDelay = 0;

  private readonly check = (): void => {
    if (this.revealed) {
      return;
    }
    const rect = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
    // top edge inside the viewport (minus a small margin) OR already scrolled past
    if (rect.top < window.innerHeight - 40) {
      this.reveal();
    }
  };

  ngOnInit(): void {
    const el = this.el.nativeElement as HTMLElement;
    const variant = this.appScrollReveal || 'fade-up';

    this.renderer.addClass(el, 'reveal');
    this.renderer.addClass(el, `reveal-${variant}`);
    this.renderer.setStyle(el, 'transition-delay', `${this.revealDelay}ms`);

    if (this.motion.reduced || typeof IntersectionObserver === 'undefined') {
      this.reveal();
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              this.reveal();
            }
          }
        },
        { threshold: 0, rootMargin: '0px 0px -40px 0px' },
      );
      this.observer.observe(el);

      // Safety net: covers skipped elements, tall images and layout shifts while images load.
      window.addEventListener('scroll', this.check, { passive: true });
      window.addEventListener('resize', this.check, { passive: true });
      window.addEventListener('load', this.check);
      this.timers.push(setTimeout(this.check, 150), setTimeout(this.check, 800), setTimeout(this.check, 2000));
    });
  }

  private reveal(): void {
    if (this.revealed) {
      return;
    }
    this.revealed = true;
    this.renderer.addClass(this.el.nativeElement, 'reveal-active');
    this.cleanup();
  }

  private cleanup(): void {
    this.observer?.disconnect();
    window.removeEventListener('scroll', this.check);
    window.removeEventListener('resize', this.check);
    window.removeEventListener('load', this.check);
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  ngOnDestroy(): void {
    this.cleanup();
  }
}
