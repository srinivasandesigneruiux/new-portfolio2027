import { Component } from '@angular/core';
import { HomeSectionComponent } from '../../components/home-section/home-section.component';
import { WorkSectionComponent } from '../../components/work-section/work-section.component';
import { PortfolioCarouselComponent } from '../../components/portfolio-carousel/portfolio-carousel.component';
import { PortfolioGridComponent } from '../../components/portfolio-grid/portfolio-grid.component';
import { ResumeSectionComponent } from '../../components/resume-section/resume-section.component';
import { AboutSectionComponent } from '../../components/about-section/about-section.component';
import { SocialSectionComponent } from '../../components/social-section/social-section.component';
import { ContactSectionComponent } from '../../components/contact-section/contact-section.component';
import { TechMarqueeComponent } from '../../components/tech-marquee/tech-marquee.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HomeSectionComponent,
    TechMarqueeComponent,
    WorkSectionComponent,
    PortfolioCarouselComponent,
    PortfolioGridComponent,
    ResumeSectionComponent,
    AboutSectionComponent,
    SocialSectionComponent,
    ContactSectionComponent,
    ScrollRevealDirective
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}

