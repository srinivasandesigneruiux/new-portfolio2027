import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

/**
 * 3D tilt + moving spotlight/glare for cards.
 * Sets --mx / --my (px) so CSS can paint a spotlight that follows the pointer.
 */
@Directive({
  selector: '[appTilt]',
  standalone: true,
})
export class TiltDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  /** max rotation in degrees */
  @Input() tiltMax = 7;
  /** px the card lifts while hovered */
  @Input() tiltLift = 8;

  private frame = 0;
  private cleanup: Array<() => void> = [];

  ngOnInit(): void {
    const host = this.el.nativeElement;
    host.classList.add('tilt');
    if (this.motion.reduced || !this.motion.finePointer) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      const move = (e: PointerEvent) => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
          const r = host.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const rx = (0.5 - y / r.height) * this.tiltMax * 2;
          const ry = (x / r.width - 0.5) * this.tiltMax * 2;
          host.style.setProperty('--mx', `${x}px`);
          host.style.setProperty('--my', `${y}px`);
          host.style.transition = 'transform 90ms linear, border-color .4s, box-shadow .4s';
          host.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-${this.tiltLift}px)`;
        });
      };
      const enter = () => {
        host.style.transitionDelay = '0ms'; // drop any scroll-reveal stagger delay
        host.classList.add('tilt-on');
      };
      const leave = () => {
        cancelAnimationFrame(this.frame);
        host.classList.remove('tilt-on');
        host.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), border-color .4s, box-shadow .4s';
        host.style.transform = '';
      };

      host.addEventListener('pointermove', move);
      host.addEventListener('pointerenter', enter);
      host.addEventListener('pointerleave', leave);
      this.cleanup.push(
        () => host.removeEventListener('pointermove', move),
        () => host.removeEventListener('pointerenter', enter),
        () => host.removeEventListener('pointerleave', leave),
      );
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.cleanup.forEach((fn) => fn());
  }
}
