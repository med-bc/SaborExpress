import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { ToastService } from './services/toast.service';
import { IconComponent } from './shared/icon/icon.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, IconComponent],
  templateUrl: './app.html',
})
export class App {
  toastService = inject(ToastService);
  private router = inject(Router);

  isAuthPage(): boolean {
    return this.router.url.startsWith('/auth');
  }
}
