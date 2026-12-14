import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { MotionService } from '../../services/motion.service';

/**
 * Infinite marquee whose speed reacts to scroll velocity and reverses with scroll direction.
 * Edit `items` to change the words.
 */
@Component({
  selector: 'app-tech-marquee',
  standalone: true,
  template: `
    <section class="tech-marquee" aria-label="Skills and tools">
      <div #track class="marquee-track">
        @for (copy of copies; track copy) {
          <div class="marquee-group" [attr.aria-hidden]="copy > 0">
            @for (item of items; track item) {
              <span class="marquee-item">{{ item }}</span>
              <span class="marquee-sep" aria-hidden="true">✦</span>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class TechMarqueeComponent implements OnInit, OnDestroy {
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  @ViewChild('track', { static: true }) track!: ElementRef<HTMLElement>;

  readonly items = ['UI/UX Design', 'Figma', 'Wireframing', 'Prototyping', 'Angular', 'HTML & CSS', 'Branding', 'Visual Design'];
  readonly copies = [0, 1];

  private x = 0;
  private dir = -1;
  private lastY = 0;
  private velocity = 0;
  private raf = 0;
  private visible = true;
  private observer?: IntersectionObserver;
  private onScroll = () => {};

  ngOnInit(): void {
    if (this.motion.reduced) {
      return;
    }
    const track = this.track.nativeElement;

    this.zone.runOutsideAngular(() => {
      this.lastY = window.scrollY;
      this.onScroll = () => {
        const y = window.scrollY;
        const dy = y - this.lastY;
        this.lastY = y;
        if (dy !== 0) {
          this.dir = dy > 0 ? -1 : 1;
        }
        this.velocity = Math.min(Math.abs(dy), 80);
      };
      window.addEventListener('scroll', this.onScroll, { passive: true });

      this.observer = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
      this.observer.observe(track);

      const loop = () => {
        if (this.visible) {
          const half = track.scrollWidth / 2;
          this.velocity *= 0.92;
          this.x += this.dir * (0.7 + this.velocity * 0.35);
          if (this.x <= -half) this.x += half;
          if (this.x >= 0) this.x -= half;
          track.style.transform = `translate3d(${this.x}px, 0, 0) skewX(${this.dir * this.velocity * -0.08}deg)`;
        }
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('scroll', this.onScroll);
    this.observer?.disconnect();
  }
}
