import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { IconComponent } from '../icon/icon.component';

interface NavLink {
  label: string;
  path: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  private router = inject(Router);

  mobileOpen = signal(false);

  role = computed(() => (this.auth.currentUser()?.role || 'guest').toLowerCase());

  navLinks = computed<NavLink[]>(() => {
    switch (this.role()) {
      case 'client':
        return [
          { label: 'Menú', path: '/menu' },
          { label: 'Mis pedidos', path: '/orders' },
          { label: 'Mi cuenta', path: '/account' },
        ];
      case 'admin':
        return [
          { label: 'Resumen', path: '/admin' },
          { label: 'Gestión de menú', path: '/admin/products' },
          { label: 'Categorías', path: '/admin/categories' },
          { label: 'Métodos de pago', path: '/admin/payments' },
        ];
      case 'ops':
        return [
          { label: 'Cocina', path: '/ops' },
          { label: 'Historial', path: '/ops/history' },
        ];
      case 'delivery':
        return [
          { label: 'Delivery', path: '/delivery' },
          { label: 'Historial', path: '/delivery/history' },
        ];
      default:
        return [{ label: 'Menú', path: '/menu' }];
    }
  });

  roleDisplay = computed(() => {
    const map: Record<string, string> = {
      client: 'Cliente',
      admin: 'Administrador',
      ops: 'Cocina',
      delivery: 'Delivery',
    };
    return map[this.role()] ?? '';
  });

  firstName = computed(() => {
    const name = this.auth.currentUser()?.name || '';
    return name.split(' ')[0];
  });

  canUseCart = computed(() => this.role() === 'guest' || this.role() === 'client');

  logout(): void {
    this.auth.logout();
    this.mobileOpen.set(false);
    this.router.navigate(['/menu']);
  }
}
