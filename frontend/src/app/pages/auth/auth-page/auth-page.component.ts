import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { DeliveryZone } from '../../../models/api.models';
import { detectDeliveryZone } from '../../../shared/district-detection';
import { AssetUrlPipe } from '../../../shared/asset-url.pipe';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, AssetUrlPipe],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent implements OnInit {
  private auth = inject(AuthService);
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);
  private router = inject(Router);

  tab = signal<'login' | 'register'>('login');
  zones = signal<DeliveryZone[]>([]);
  zonesError = signal('');
  errorMsg = signal('');
  successMsg = signal('');

  // Login fields
  loginEmail = '';
  loginPassword = '';

  // Register fields
  regName = '';
  regLastName = '';
  regEmail = '';
  regPhone = '';
  regAddress = '';
  regPassword = '';
  regConfirm = '';

  // Password recovery modal
  recoveryOpen = signal(false);
  recEmail = '';
  recPassword = '';
  recConfirmPassword = '';
  recError = signal('');

  ngOnInit(): void {
    this.catalog.getDeliveryZones().subscribe({
      next: (zones) => {
        this.zones.set(zones);
        this.zonesError.set('');
      },
      error: () => this.zonesError.set('No se pudieron cargar los distritos. Intenta nuevamente.'),
    });
  }

  detectedRegistrationZone(): DeliveryZone | null {
    return detectDeliveryZone(this.regAddress, this.zones());
  }

  switchTab(next: 'login' | 'register'): void {
    this.tab.set(next);
    this.errorMsg.set('');
    this.successMsg.set('');
  }

  submitLogin(): void {
    this.errorMsg.set('');
    this.successMsg.set('');

    if (!this.loginEmail.trim() || !this.loginPassword.trim()) {
      this.errorMsg.set('Completa tu correo y contraseña.');
      return;
    }

    this.auth.login(this.loginEmail.trim(), this.loginPassword).subscribe({
      next: (user) => {
        this.toast.show(`¡Hola, ${user.name.split(' ')}!`);
        const role = (user.role || 'client').toLowerCase();
        if (role === 'admin') this.router.navigate(['/admin']);
        else if (role === 'ops') this.router.navigate(['/ops']);
        else if (role === 'delivery') this.router.navigate(['/delivery']);
        else this.router.navigate(['/menu']);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Correo o contraseña incorrectos.');
      },
    });
  }

  openRecovery(): void {
    this.recEmail = this.loginEmail;
    this.recPassword = '';
    this.recConfirmPassword = '';
    this.recError.set('');
    this.recoveryOpen.set(true);
  }

  submitRecovery(): void {
    this.recError.set('');
    if (!this.recEmail.trim() || !this.recPassword || !this.recConfirmPassword) {
      this.recError.set('Completa todos los campos.');
      return;
    }
    if (this.recPassword.length < 6) {
      this.recError.set('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (this.recPassword !== this.recConfirmPassword) {
      this.recError.set('Las contraseñas no coinciden.');
      return;
    }

    this.auth.resetPassword(this.recEmail.trim(), this.recPassword).subscribe({
      next: () => {
        this.recoveryOpen.set(false);
        this.successMsg.set('Contraseña actualizada. Ya puedes iniciar sesión.');
      },
      error: (err) => {
        this.recError.set(err?.error?.message || 'No se pudo actualizar la contraseña.');
      },
    });
  }

  submitRegister(): void {
    this.errorMsg.set('');
    this.successMsg.set('');

    if (
      !this.regName.trim() ||
      !this.regLastName.trim() ||
      !this.regEmail.trim() ||
      !this.regPhone.trim() ||
      !this.regAddress.trim() ||
      !this.regPassword
    ) {
      this.errorMsg.set('Completa todos los campos obligatorios.');
      return;
    }
    const zone = this.detectedRegistrationZone();
    if (!zone) {
      this.errorMsg.set('Incluye un distrito válido en tu dirección para calcular el envío.');
      return;
    }
    if (this.regPassword.length < 6) {
      this.errorMsg.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (this.regPassword !== this.regConfirm) {
      this.errorMsg.set('Las contraseñas no coinciden.');
      return;
    }

    this.auth
      .register({
        name: `${this.regName.trim()} ${this.regLastName.trim()}`,
        email: this.regEmail.trim(),
        phone: this.regPhone.trim(),
        address: this.regAddress.trim(),
        district: zone.district,
        password: this.regPassword,
      })
      .subscribe({
        next: (user) => {
          this.toast.show(`¡Cuenta creada! Bienvenido, ${user.name.split(' ')}`);
          this.router.navigate(['/menu']);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message || 'No se pudo crear la cuenta.');
        },
      });
  }

  continueAsGuest(): void {
    this.auth.logout();
    this.router.navigate(['/menu']);
  }
}
