# Motion layer – what was added

New files
- src/motion.css                          all animation styles (registered in angular.json)
- src/app/services/motion.service.ts      reduced-motion / pointer detection + intro state
- src/app/shared/*.directive.ts           scroll-reveal (7 variants), tilt, magnetic, count-up, split-text, typewriter
- src/app/components/preloader            intro curtain
- src/app/components/scroll-progress      top progress bar
- src/app/components/cursor-follower      cursor ring / glow / "Drag" label
- src/app/components/tech-marquee         scroll-velocity marquee (edit `items` in the .ts file)

Quick tweaks
- Typewriter phrases:   home-section.component.ts  -> `roles`
- Marquee words:        tech-marquee.component.ts  -> `items`
- Skip the intro:       remove <app-preloader> from app.component.html
- Colors:               --accent / --accent-2 / --accent-3 at the top of motion.css
- Use a reveal anywhere: <div appScrollReveal="zoom" [revealDelay]="150">
  variants: fade-up | fade-in | fade-left | fade-right | zoom | blur | clip
