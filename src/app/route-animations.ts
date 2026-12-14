import { trigger, transition, style, query, animate, group } from '@angular/animations';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const routeAnimations = trigger('routeAnimations', [
  transition('* <=> *', [
    query(':enter, :leave', [style({ position: 'absolute', width: '100%', top: 0, left: 0 })], { optional: true }),

    query(':enter', [style({ opacity: 0, transform: 'translateY(48px) scale(0.985)', filter: 'blur(10px)' })], {
      optional: true,
    }),

    group([
      query(
        ':leave',
        [animate(`380ms ${EASE}`, style({ opacity: 0, transform: 'translateY(-24px) scale(0.985)', filter: 'blur(8px)' }))],
        { optional: true },
      ),
      query(
        ':enter',
        [animate(`700ms 220ms ${EASE}`, style({ opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' }))],
        { optional: true },
      ),
    ]),
  ]),
]);
