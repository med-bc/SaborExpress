import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { AppUser, UserAddress } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface EditableAddressRow {
  address: string;
  isPrimary: boolean;
  editing: boolean;
  error: string;
}

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './account.component.html',
})
export class AccountComponent implements OnInit {
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  email = '';
  phone = '';
  addressRows = signal<EditableAddressRow[]>([]);

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  saveError = signal<string>('');
  saveSuccess = signal<string>('');

  // Add Address Modal
  addModalOpen = signal<boolean>(false);
  modalAddress = '';
  modalError = signal<string>('');

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    this.email = user.email;
    this.phone = user.phone;

    const initialAddresses = user.addresses?.length
      ? user.addresses.map((a, i) => ({
          address: a.address,
          isPrimary: a.isPrimary || i === 0,
          editing: false,
          error: '',
        }))
      : [{ address: 'Av. Grau 520, Barranco', isPrimary: true, editing: false, error: '' }];

    this.addressRows.set(initialAddresses);
  }

  setPrimary(index: number): void {
    this.addressRows.update((rows) =>
      rows.map((r, i) => ({ ...r, isPrimary: i === index }))
    );
  }

  toggleEditRow(index: number): void {
    this.addressRows.update((rows) =>
      rows.map((r, i) => {
        if (i !== index) return r;
        if (r.editing && r.address.trim().length < 6) {
          return { ...r, error: 'Ingresa una dirección válida (mínimo 6 caracteres).' };
        }
        return { ...r, address: r.address.trim(), editing: !r.editing, error: '' };
      })
    );
  }

  removeAddress(index: number): void {
    if (this.addressRows().length <= 1) return;
    this.addressRows.update((rows) => {
      const next = rows.filter((_, i) => i !== index);
      if (!next.some((r) => r.isPrimary) && next.length > 0) {
        next[0].isPrimary = true;
      }
      return next;
    });
  }

  openAddModal(): void {
    this.modalAddress = '';
    this.modalError.set('');
    this.addModalOpen.set(true);
  }

  confirmAddAddress(): void {
    const trimmed = this.modalAddress.trim();
    if (trimmed.length < 6) {
      this.modalError.set('Ingresa una dirección completa (mínimo 6 caracteres).');
      return;
    }
    this.addressRows.update((rows) => [
      ...rows,
      { address: trimmed, isPrimary: rows.length === 0, editing: false, error: '' },
    ]);
    this.addModalOpen.set(false);
    this.toast.show('Dirección agregada');
  }

  saveChanges(): void {
    this.saveError.set('');
    this.saveSuccess.set('');

    if (!this.email.trim() || !this.email.includes('@')) {
      this.saveError.set('Ingresa un correo electrónico válido.');
      return;
    }
    if (!this.phone.trim()) {
      this.saveError.set('Ingresa un número de teléfono.');
      return;
    }

    const invalidAddr = this.addressRows().some((r) => r.address.trim().length < 6);
    if (invalidAddr) {
      this.saveError.set('Revisa que todas tus direcciones tengan al menos 6 caracteres.');
      return;
    }

    if (this.currentPassword || this.newPassword || this.confirmPassword) {
      if (!this.currentPassword) {
        this.saveError.set('Ingresa tu contraseña actual para cambiarla.');
        return;
      }
      if (this.newPassword.length < 6) {
        this.saveError.set('La nueva contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (this.newPassword !== this.confirmPassword) {
        this.saveError.set('La confirmación de contraseña no coincide.');
        return;
      }
    }

    const user = this.auth.currentUser();
    if (user) {
      const updatedAddresses: UserAddress[] = this.addressRows().map((r) => ({
        address: r.address.trim(),
        isPrimary: r.isPrimary,
      }));
      const updatedUser: AppUser = {
        ...user,
        email: this.email.trim(),
        phone: this.phone.trim(),
        addresses: updatedAddresses,
      };
      localStorage.setItem('sabor-session-user', JSON.stringify(updatedUser));
      this.auth.currentUser.set(updatedUser);
    }

    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.saveSuccess.set('Tus cambios han sido guardados.');
    this.toast.show('Perfil actualizado correctamente');
  }
}
