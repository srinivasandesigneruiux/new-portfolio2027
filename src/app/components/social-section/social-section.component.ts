import { Component } from '@angular/core';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';

interface SocialLink {
  cssClass: string;
  icon: string;
  eyebrow: string;
  title: string;
  href: string;
}

@Component({
  selector: 'app-social-section',
  standalone: true,
  imports: [ScrollRevealDirective],
  templateUrl: './social-section.component.html',
  styleUrl: './social-section.component.css',
})
export class SocialSectionComponent {
  readonly links: SocialLink[] = [
    { cssClass: 'facebook', icon: 'fa-brands fa-whatsapp', eyebrow: 'Follow me on', title: 'Social Facebook', href: 'https://wa.me/916374857112' },
    { cssClass: 'Linkedin', icon: 'fa-brands fa-linkedin-in', eyebrow: 'Contact me on', title: 'Social Linkedin', href: 'https://www.linkedin.com/in/srini-uiux/' },
    { cssClass: 'Behance', icon: 'fa-brands fa-square-behance', eyebrow: 'Get to Touch', title: 'Social Behance', href: 'https://www.behance.net/design-srinivasan' },
  ];
}

