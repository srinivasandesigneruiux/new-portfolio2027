import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { routeAnimations } from './route-animations';
import { PreloaderComponent } from './components/preloader/preloader.component';
import { ScrollProgressComponent } from './components/scroll-progress/scroll-progress.component';
import { CursorFollowerComponent } from './components/cursor-follower/cursor-follower.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, PreloaderComponent, ScrollProgressComponent, CursorFollowerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [routeAnimations],
})
export class AppComponent {
  prepareRoute(outlet: RouterOutlet) {
    return outlet?.activatedRouteData?.['animation'];
  }
}
