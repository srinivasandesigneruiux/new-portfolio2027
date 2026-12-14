import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

/** Element gently pulls toward the cursor. Uses the `translate` property (no transform clash). */
@Directive({
  selector: '[appMagnetic]',
  standalone: true,
})
export class MagneticDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  @Input() appMagnetic: number | string = 0.3;

  private cleanup: Array<() => void> = [];

  ngOnInit(): void {
    if (this.motion.reduced || !this.motion.finePointer) {
      return;
    }
    const host = this.el.nativeElement;
    const parsed = parseFloat(String(this.appMagnetic));
    const strength = Number.isFinite(parsed) ? parsed : 0.3;

    this.zone.runOutsideAngular(() => {
      const move = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        host.style.transition = 'translate 80ms linear';
        host.style.translate = `${dx * strength}px ${dy * strength}px`;
      };
      const leave = () => {
        host.style.transition = 'translate .6s cubic-bezier(.22,1,.36,1)';
        host.style.translate = '0 0';
      };
      host.addEventListener('pointermove', move);
      host.addEventListener('pointerleave', leave);
      this.cleanup.push(
        () => host.removeEventListener('pointermove', move),
        () => host.removeEventListener('pointerleave', leave),
      );
    });
  }

  ngOnDestroy(): void {
    this.cleanup.forEach((fn) => fn());
  }
}
