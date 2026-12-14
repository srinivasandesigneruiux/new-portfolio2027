import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

/** <span [appCountUp]="15">15</span> – counts 0 → 15 once visible. */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private observer?: IntersectionObserver;
  private frame = 0;

  @Input({ required: true }) appCountUp!: number;
  @Input() countDuration = 1500;

  ngOnInit(): void {
    const host = this.el.nativeElement;
    host.textContent = String(this.appCountUp);
    if (this.motion.reduced || typeof IntersectionObserver === 'undefined') {
      return;
    }
    host.textContent = '0';

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }
        this.observer?.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / this.countDuration, 1);
          const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
          host.textContent = String(Math.round(this.appCountUp * eased));
          if (t < 1) {
            this.frame = requestAnimationFrame(tick);
          }
        };
        this.frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    this.observer.observe(host);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
  }
}
