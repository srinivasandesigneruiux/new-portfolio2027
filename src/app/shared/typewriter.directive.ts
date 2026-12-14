import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, effect, inject } from '@angular/core';
import { MotionService } from '../services/motion.service';

/** Types, holds, deletes and cycles through the supplied phrases. */
@Directive({
  selector: '[appTypewriter]',
  standalone: true,
})
export class TypewriterDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  @Input({ required: true }) appTypewriter: string[] = [];

  private timer?: ReturnType<typeof setTimeout>;
  private started = false;

  constructor() {
    effect(() => {
      if (this.motion.introDone()) {
        this.start();
      }
    });
  }

  ngOnInit(): void {
    // Static first phrase so layout (and no-JS / reduced-motion users) stay stable
    this.el.nativeElement.textContent = this.appTypewriter[0] ?? '';
    this.el.nativeElement.setAttribute('aria-label', this.appTypewriter[0] ?? '');
  }

  private start(): void {
    if (this.started || this.motion.reduced || this.appTypewriter.length < 2) {
      return;
    }
    this.started = true;
    const host = this.el.nativeElement;
    let phrase = 0;
    let chars = this.appTypewriter[0].length;
    let deleting = true;

    this.zone.runOutsideAngular(() => {
      const step = () => {
        const full = this.appTypewriter[phrase];
        chars += deleting ? -1 : 1;
        host.textContent = full.slice(0, chars);

        let delay = deleting ? 35 : 70;
        if (!deleting && chars === full.length) {
          deleting = true;
          delay = 2200;
        } else if (deleting && chars === 0) {
          deleting = false;
          phrase = (phrase + 1) % this.appTypewriter.length;
          delay = 350;
        }
        this.timer = setTimeout(step, delay);
      };
      this.timer = setTimeout(step, 2200);
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
