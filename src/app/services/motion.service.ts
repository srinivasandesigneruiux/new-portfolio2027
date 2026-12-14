import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/**
 * Central place for motion preferences + the intro (preloader) state.
 * Hero animations wait for `introDone` so they play right after the curtain lifts.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly doc = inject(DOCUMENT);

  readonly reduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  readonly finePointer =
    typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  readonly introDone = signal(false);

  completeIntro(): void {
    if (this.introDone()) {
      return;
    }
    this.doc.documentElement.classList.add('intro-done');
    this.introDone.set(true);
  }
}
