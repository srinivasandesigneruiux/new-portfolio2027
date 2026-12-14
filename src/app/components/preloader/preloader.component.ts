import { ChangeDetectionStrategy, Component, ElementRef, NgZone, OnInit, ViewChild, inject, signal } from '@angular/core';
import { MotionService } from '../../services/motion.service';

/** Intro curtain: name rises letter by letter, counter 0→100, curtain lifts with a curved edge. */
@Component({
  selector: 'app-preloader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="preloader" [class.leaving]="leaving()" aria-hidden="true">
        <div class="preloader-glow"></div>
        <div class="preloader-name">
          @for (ch of letters; track $index) {
            <span class="pl-char" [style.animation-delay.ms]="200 + $index * 55">{{ ch === ' ' ? '\u00A0' : ch }}</span>
          }
        </div>
        <p class="preloader-role">UI/UX Designer · UI Developer</p>
        <div class="preloader-count"><span #count>0</span><small>%</small></div>
        <div class="preloader-line"><span #bar></span></div>
      </div>
    }
  `,
  styles: [`
    .preloader {
      position: fixed; inset: 0; z-index: 10000; display: grid; place-items: center; align-content: center;
      background: #050509; color: #f7f5f1; overflow: visible;
      transition: transform 1s cubic-bezier(.76, 0, .24, 1);
    }
    /* curved trailing edge while the curtain lifts */
    .preloader::after {
      content: ''; position: absolute; left: 0; right: 0; top: 100%; height: 14vh; background: #050509;
      border-radius: 0 0 50% 50% / 0 0 100% 100%;
    }
    .preloader.leaving { transform: translateY(-114vh); }
    .preloader-glow {
      position: absolute; width: 60vmax; height: 60vmax; border-radius: 50%; filter: blur(60px);
      background: radial-gradient(circle, rgba(154, 50, 255, .28), transparent 60%);
      animation: plPulse 3s ease-in-out infinite;
    }
    .preloader-name { position: relative; display: flex; font-family: "Phudu", sans-serif; font-weight: 700;
      font-size: clamp(34px, 8vw, 96px); line-height: 1.1; overflow: hidden; padding: 0 .1em .12em; }
    .pl-char { display: inline-block; transform: translateY(110%); animation: plRise .9s cubic-bezier(.22, 1, .36, 1) forwards; }
    .preloader-role { position: relative; margin: 8px 0 0; letter-spacing: .35em; font-size: 12px; color: #9a32ff;
      opacity: 0; animation: plFade .8s .9s forwards; }
    .preloader-count { position: absolute; left: clamp(20px, 4vw, 56px); bottom: clamp(20px, 5vh, 48px);
      font-family: "Phudu", sans-serif; font-size: clamp(48px, 9vw, 120px); line-height: 1; color: rgba(247, 245, 241, .92);
      font-variant-numeric: tabular-nums; }
    .preloader-count small { font-size: .35em; margin-left: 4px; color: #9a32ff; }
    .preloader-line { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(255, 255, 255, .06); }
    .preloader-line span { display: block; height: 100%; width: 100%; transform: scaleX(0); transform-origin: left;
      background: linear-gradient(90deg, #9a32ff, #6366f1, #22d3ee); }
    @keyframes plRise { to { transform: translateY(0); } }
    @keyframes plFade { to { opacity: 1; } }
    @keyframes plPulse { 0%, 100% { transform: scale(.9); opacity: .7; } 50% { transform: scale(1.1); opacity: 1; } }
  `],
})
export class PreloaderComponent implements OnInit {
  private readonly zone = inject(NgZone);
  private readonly motion = inject(MotionService);

  @ViewChild('count') count?: ElementRef<HTMLElement>;
  @ViewChild('bar') bar?: ElementRef<HTMLElement>;

  readonly letters = 'Srinivasan G'.split('');
  readonly visible = signal(true);
  readonly leaving = signal(false);

  private static readonly SEEN_KEY = 'intro-seen';

  ngOnInit(): void {
    let seen = false;
    try {
      seen = sessionStorage.getItem(PreloaderComponent.SEEN_KEY) === '1';
    } catch {
      /* storage blocked – just play the intro */
    }

    if (this.motion.reduced || seen) {
      this.visible.set(false);
      this.motion.completeIntro();
      return;
    }
    document.documentElement.classList.add('is-loading');
    this.zone.runOutsideAngular(() => setTimeout(() => this.run(), 0));
  }

  private run(): void {
    const duration = 1900;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      if (this.count) {
        this.count.nativeElement.textContent = String(Math.round(eased * 100));
      }
      if (this.bar) {
        this.bar.nativeElement.style.transform = `scaleX(${eased})`;
      }
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        this.finish();
      }
    };
    requestAnimationFrame(tick);
  }

  private finish(): void {
    const fontsReady = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1000))]).then(() => {
      this.zone.run(() => {
        this.leaving.set(true);
        document.documentElement.classList.remove('is-loading');
        try {
          sessionStorage.setItem(PreloaderComponent.SEEN_KEY, '1');
        } catch {
          /* ignore */
        }
        // start hero animations as the curtain is mid-lift
        setTimeout(() => this.motion.completeIntro(), 450);
        setTimeout(() => this.visible.set(false), 1100);
      });
    });
  }
}
