import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';

/** Thin gradient bar at the top showing page scroll progress. */
@Component({
  selector: 'app-scroll-progress',
  standalone: true,
  template: `<div class="scroll-progress" aria-hidden="true"><span #bar></span></div>`,
  styles: [`
    .scroll-progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 9990; pointer-events: none; }
    .scroll-progress span { display: block; height: 100%; width: 100%; transform: scaleX(0); transform-origin: left;
      background: linear-gradient(90deg, #9a32ff, #6366f1, #22d3ee); box-shadow: 0 0 12px rgba(154, 50, 255, .7); }
  `],
})
export class ScrollProgressComponent implements OnInit, OnDestroy {
  private readonly zone = inject(NgZone);
  @ViewChild('bar', { static: true }) bar!: ElementRef<HTMLElement>;
  private handler = () => {};
  private frame = 0;

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      this.handler = () => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
          this.bar.nativeElement.style.transform = `scaleX(${p})`;
        });
      };
      window.addEventListener('scroll', this.handler, { passive: true });
      window.addEventListener('resize', this.handler, { passive: true });
      this.handler();
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.handler);
    window.removeEventListener('resize', this.handler);
    cancelAnimationFrame(this.frame);
  }
}
