import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent {
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  tab = signal<'login' | 'register'>('login');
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
  recError = signal('');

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

  submitRegister(): void {
    this.errorMsg.set('');
    this.successMsg.set('');

    if (!this.regName.trim() || !this.regLastName.trim() || !this.regEmail.trim() || !this.regPhone.trim() || !this.regPassword) {
      this.errorMsg.set('Completa todos los campos obligatorios.');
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

  openRecovery(): void {
    this.recEmail = this.loginEmail;
    this.recPassword = '';
    this.recError.set('');
    this.recoveryOpen.set(true);
  }

  submitRecovery(): void {
    this.recError.set('');
    if (!this.recEmail.trim() || !this.recPassword.trim()) {
      this.recError.set('Ingresa tu correo y la nueva contraseña.');
      return;
    }
    if (this.recPassword.length < 6) {
      this.recError.set('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    this.recoveryOpen.set(false);
    this.successMsg.set('Contraseña actualizada. Ya puedes iniciar sesión.');
  }
}
