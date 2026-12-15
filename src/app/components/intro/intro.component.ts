import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MotionService } from '../../services/motion.service';

/** Pink "PORTFOLIO" intro: letters type in, shine sweep, photo rises, name/badge/chips animate, then it lifts away. */
@Component({
  selector: 'app-intro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="intro" [class.leaving]="leaving()">
        <button class="skip" type="button" (click)="close()">Skip</button>
        <div class="big" data-t="PORTFOLIO" aria-hidden="true">
          @for (c of letters; track $index) { <span [style.--i]="$index">{{ c }}</span> }
        </div>
        <div class="ring"></div>
        <img class="photo" src="assets/images/Neon-Vector-Portrait-Banner-oval.png" alt="Srinivasan G">
        <div class="text">
          <h1>Srinivasan G</h1>
          <p class="role">UI/UX Designer · UI Developer</p>
          <span class="badge">3+ years of experience</span>
          <div class="chips">
            @for (c of chips; track c; let i = $index) { <span [style.--c]="i">{{ c }}</span> }
          </div>
        </div>
      </div>
    }
  `,
    styles: [`
    .intro{position:fixed;inset:0;z-index:10001;overflow:hidden;color:#f7f5f1;background:radial-gradient(circle at 20% 20%,rgba(154,50,255,.30),transparent 55%),radial-gradient(circle at 85% 70%,rgba(34,211,238,.16),transparent 50%),#050509;transition:transform 1s cubic-bezier(.76,0,.24,1),opacity 1s}
    .intro.leaving{transform:translateY(-100%);opacity:0}
    .skip{position:absolute;right:24px;top:20px;z-index:5;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#f7f5f1;font-weight:700;border-radius:999px;padding:7px 16px;cursor:pointer}
    .skip:hover{border-color:#9a32ff}
    .big{position:absolute;left:3vw;top:12vh;white-space:nowrap;font-family:"Phudu",sans-serif;font-weight:800;font-size:clamp(3.5rem,14vw,15rem);line-height:1.1;color:#9a32ff;-webkit-text-stroke:1px #6d1fd0;text-shadow:0 2px 0 #5a17b3,0 6px 0 #5a17b3,0 14px 34px rgba(154,50,255,.55);transform-origin:20% 60%;animation:push 4s ease-in-out 6.2s both}
    .big span{display:inline-block;animation:type .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i)*.22s)}
    .big::after{content:attr(data-t);position:absolute;left:0;top:0;color:transparent;text-shadow:none;-webkit-text-stroke:0;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.9) 50%,transparent 58%) 160% 0/250% 100% no-repeat;-webkit-background-clip:text;background-clip:text;animation:shine 1.4s ease-in-out 2.3s both}
    .ring{position:absolute;right:6vw;bottom:0;width:min(38vw,380px);aspect-ratio:3/4}
    .ring::before{content:"";position:absolute;left:50%;top:38%;width:150%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;border:1.5px solid rgba(154,50,255,.65);box-shadow:0 0 40px rgba(34,211,238,.18);animation:ringin 1.4s ease-out 3.2s both}
    .photo{position:absolute;right:6vw;bottom:0;width:min(38vw,380px);filter:drop-shadow(0 0 36px rgba(154,50,255,.45));animation:up 1s cubic-bezier(.2,.8,.2,1) 2.6s both}
    .text{position:absolute;left:5vw;bottom:8vh;max-width:560px}
    h1{margin:0;font:700 clamp(2rem,5vw,3.8rem)/1.1 "Phudu",sans-serif;text-shadow:3px 3px 0 rgba(154,50,255,.45);animation:slide .8s cubic-bezier(.2,.8,.2,1) 4.4s both}
    .role{margin:8px 0 16px;letter-spacing:.3em;font-size:12px;text-transform:uppercase;color:#9a32ff;animation:slide .8s ease 4.7s both}
    .badge{display:inline-block;background:linear-gradient(90deg,#9a32ff,#6366f1);color:#fff;font:600 1rem "Phudu",sans-serif;padding:8px 16px;border-radius:10px;box-shadow:0 8px 22px rgba(154,50,255,.45);animation:pop .7s cubic-bezier(.3,1.6,.4,1) 6.6s both}
    .chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
    .chips span{background:rgba(255,255,255,.06);border:1px solid rgba(154,50,255,.55);color:#f7f5f1;backdrop-filter:blur(6px);border-radius:999px;padding:7px 16px;font-weight:700;font-size:.9rem;animation:slide .6s ease both;animation-delay:calc(7.8s + var(--c)*.5s)}
    @keyframes type{from{opacity:0;transform:translateY(55%);clip-path:inset(100% 0 0 0)}to{opacity:1;transform:none;clip-path:inset(-20% -10% -20% -10%)}}
    @keyframes shine{from{background-position:160% 0}to{background-position:-60% 0}}
    @keyframes up{from{transform:translateY(110%)}to{transform:none}}
    @keyframes ringin{from{opacity:0;scale:.5}to{opacity:1;scale:1}}
    @keyframes slide{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
    @keyframes pop{from{opacity:0;transform:scale(.3) rotate(-12deg)}to{opacity:1;transform:rotate(-2deg)}}
    @keyframes push{from{transform:scale(1)}to{transform:scale(1.08)}}
    @media(max-width:760px){.photo,.ring{width:55vw}.text{bottom:6vh;max-width:90vw}.big{top:10vh}}
    .intro{margin:0;position:fixed;inset:0; ...rest unchanged... }
    @media(max-width:760px){
  .big{left:0;right:0;top:8vh;text-align:center;font-size:13vw;transform-origin:50% 50%}
  .big::after{right:0}
  .photo,.ring{width:55vw;left:0;right:0;margin:0 auto}
  .text{left:0;right:0;top:24vh;bottom:auto;max-width:100%;padding:0 5vw;text-align:center}
  .chips{justify-content:center}
}
 `],
})
export class IntroComponent implements OnInit {
  private readonly motion = inject(MotionService);
 

  readonly letters = 'PORTFOLIO'.split('');
  readonly chips = ['UI/UX Design', 'Website Design', 'Mobile App Design', 'Dashboard Design', 'Graphics Design'];
  readonly visible = signal(true);
  readonly leaving = signal(false);

ngOnInit(): void {
  if (this.motion.reduced) { this.visible.set(false); this.motion.completeIntro(); return; }
  document.body.style.overflow = 'hidden';
  setTimeout(() => this.close(), 11500);
}

// ngOnInit(): void {
//   if (this.motion.reduced) { this.visible.set(false); return; }
//   document.body.style.overflow = 'hidden';
//   // setTimeout(() => this.close(), 11500);   // turn off while editing
// }

close(): void {
  if (this.leaving()) return;
  this.leaving.set(true);
  window.scrollTo(0, 0);
  setTimeout(() => this.motion.completeIntro(), 450);
  setTimeout(() => { this.visible.set(false); document.body.style.overflow = ''; }, 1000);
}
}
