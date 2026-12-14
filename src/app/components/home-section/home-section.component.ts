import { Component, ElementRef, NgZone, inject } from '@angular/core';
import { ScrollService } from '../../services/scroll.service';
import { MotionService } from '../../services/motion.service';
import { SplitTextDirective } from '../../shared/split-text.directive';
import { TypewriterDirective } from '../../shared/typewriter.directive';
import { MagneticDirective } from '../../shared/magnetic.directive';

@Component({
  selector: 'app-home-section',
  standalone: true,
  imports: [SplitTextDirective, TypewriterDirective, MagneticDirective],
  templateUrl: './home-section.component.html',
  styleUrl: './home-section.component.css',
})
export class HomeSectionComponent {
  private readonly scrollService = inject(ScrollService);
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);

  /** Phrases cycled by the typewriter – edit freely */
  readonly roles = ['UI/UX Designer & UI Developer', 'Front-End Developer', 'Graphic Designer'];
  readonly particles = Array.from({ length: 16 }, (_, i) => i + 1);

  private frame = 0;

  goToWork(): void {
    this.scrollService.scrollTo('work');
  }

  /** Mouse parallax for the hero backdrop (writes CSS vars, no change detection). */
  onPointerMove(e: PointerEvent): void {
    if (this.motion.reduced || !this.motion.finePointer) {
      return;
    }
    this.zone.runOutsideAngular(() => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => {
        const el = this.host.nativeElement.querySelector('.hero-fx') as HTMLElement | null;
        if (!el) {
          return;
        }
        const px = (e.clientX / window.innerWidth - 0.5) * 2;
        const py = (e.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty('--px', px.toFixed(3));
        el.style.setProperty('--py', py.toFixed(3));
      });
    });
  }
}
