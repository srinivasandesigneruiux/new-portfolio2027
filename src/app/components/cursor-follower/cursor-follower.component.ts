import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { MotionService } from '../../services/motion.service';

/**
 * Soft cursor follower (the native cursor stays visible for usability).
 * Grows over links/buttons; shows a label over anything with data-cursor="View".
 */
@Component({
  selector: 'app-cursor-follower',
  standalone: true,
  template: `
    <div #glow class="cursor-glow" aria-hidden="true"></div>
    <div #ring class="cursor-ring" aria-hidden="true"><span #label></span></div>
    <div #dot class="cursor-dot" aria-hidden="true"></div>
  `,
})
export class CursorFollowerComponent implements OnInit, OnDestroy {
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  @ViewChild('ring', { static: true }) ring!: ElementRef<HTMLElement>;
  @ViewChild('dot', { static: true }) dot!: ElementRef<HTMLElement>;
  @ViewChild('glow', { static: true }) glow!: ElementRef<HTMLElement>;
  @ViewChild('label', { static: true }) label!: ElementRef<HTMLElement>;

  private mx = -100; private my = -100;
  private rx = -100; private ry = -100;
  private gx = -100; private gy = -100;
  private raf = 0;
  private cleanup: Array<() => void> = [];

  private static readonly INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, .portfolio-thumb';

  ngOnInit(): void {
    if (this.motion.reduced || !this.motion.finePointer) {
      return;
    }
    const ring = this.ring.nativeElement;
    const dot = this.dot.nativeElement;
    const glow = this.glow.nativeElement;
    const label = this.label.nativeElement;

    this.zone.runOutsideAngular(() => {
      const move = (e: PointerEvent) => {
        this.mx = e.clientX;
        this.my = e.clientY;
        document.documentElement.classList.add('cursor-live');
      };
      const over = (e: Event) => {
        const t = e.target as HTMLElement | null;
        const interactive = !!t?.closest?.(CursorFollowerComponent.INTERACTIVE);
        const labelled = interactive ? null : (t?.closest?.('[data-cursor]') as HTMLElement | null);
        label.textContent = labelled?.dataset['cursor'] ?? '';
        ring.classList.toggle('has-label', !!labelled);
        ring.classList.toggle('is-active', interactive);
      };
      const down = () => ring.classList.add('is-down');
      const up = () => ring.classList.remove('is-down');
      const leave = () => document.documentElement.classList.remove('cursor-live');

      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('mouseover', over, { passive: true });
      window.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);
      document.documentElement.addEventListener('mouseleave', leave);
      this.cleanup.push(
        () => window.removeEventListener('pointermove', move),
        () => document.removeEventListener('mouseover', over),
        () => window.removeEventListener('pointerdown', down),
        () => window.removeEventListener('pointerup', up),
        () => document.documentElement.removeEventListener('mouseleave', leave),
      );

      const loop = () => {
        this.rx += (this.mx - this.rx) * 0.18;
        this.ry += (this.my - this.ry) * 0.18;
        this.gx += (this.mx - this.gx) * 0.06;
        this.gy += (this.my - this.gy) * 0.06;
        dot.style.transform = `translate3d(${this.mx}px, ${this.my}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${this.rx}px, ${this.ry}px, 0) translate(-50%, -50%)`;
        glow.style.transform = `translate3d(${this.gx}px, ${this.gy}px, 0) translate(-50%, -50%)`;
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((fn) => fn());
  }
}
