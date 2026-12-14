import { Directive, ElementRef, Input, OnDestroy, OnInit, booleanAttribute, effect, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

/**
 * Splits text into words → characters that rise out of a mask, staggered.
 *  <strong appSplitText>Srinivasan G</strong>            → plays when scrolled into view
 *  <strong appSplitText splitHero>Srinivasan G</strong>   → plays when the intro curtain lifts
 */
@Directive({
  selector: '[appSplitText]',
  standalone: true,
})
export class SplitTextDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private observer?: IntersectionObserver;

  @Input({ transform: booleanAttribute }) splitHero = false;
  /** ms between characters */
  @Input() splitStagger = 45;

  constructor() {
    effect(() => {
      if (this.splitHero && this.motion.introDone()) {
        this.play();
      }
    });
  }

  ngOnInit(): void {
    const host = this.el.nativeElement;
    const text = host.textContent ?? '';
    host.setAttribute('aria-label', text.trim());
    host.textContent = '';

    let index = 0;
    for (const word of text.trim().split(/\s+/)) {
      const w = document.createElement('span');
      w.className = 'split-word';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'split-char';
        c.textContent = ch;
        c.style.transitionDelay = `${index++ * this.splitStagger}ms`;
        w.appendChild(c);
      }
      host.appendChild(w);
      host.appendChild(document.createTextNode(' '));
    }

    if (this.motion.reduced) {
      this.play();
      return;
    }
    if (!this.splitHero && typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.play();
            this.observer?.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      this.observer.observe(host);
    }
  }

  private play(): void {
    this.el.nativeElement.classList.add('split-in');
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
