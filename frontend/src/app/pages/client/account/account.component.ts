import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { DeliveryZone } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { detectDeliveryZone } from '../../../shared/district-detection';

interface EditableAddressRow {
  id?: number;
  address: string;
  district?: DeliveryZone | null;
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
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);
  private router = inject(Router);

  email = '';
  phone = '';
  zones = signal<DeliveryZone[]>([]);
  addressRows = signal<EditableAddressRow[]>([]);

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  saving = signal<boolean>(false);
  saveError = signal<string>('');
  saveSuccess = signal<string>('');
  savingPassword = signal<boolean>(false);
  passwordError = signal<string>('');
  passwordSuccess = signal<string>('');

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

    const addresses = user.addresses ?? [];
    const primaryIndex = Math.max(0, addresses.findIndex((address) => address.isPrimary));
    const initialAddresses = addresses.map((a, i) => ({
      id: a.id,
      address: a.address,
      district: a.district,
      isPrimary: i === primaryIndex,
      editing: false,
      error: '',
    }));

    this.addressRows.set(initialAddresses);

    this.catalog.getDeliveryZones().subscribe({
      next: (zones) => {
        this.zones.set(zones);
        this.addressRows.update((rows) =>
          rows.map((row) => ({
            ...row,
            district: this.detectDistrict(row.address),
          }))
        );
      },
      error: () => this.toast.show('No se pudieron cargar los distritos', 'error'),
    });
  }

  detectDistrict(address: string): DeliveryZone | null {
    return detectDeliveryZone(address, this.zones());
  }

  updateAddress(index: number, address: string): void {
    this.addressRows.update((rows) =>
      rows.map((row, i) => i === index
        ? { ...row, address, district: this.detectDistrict(address), error: '' }
        : row)
    );
  }

  updateModalAddress(address: string): void {
    this.modalAddress = address;
    this.modalError.set('');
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
        if (r.editing && !this.detectDistrict(r.address)) {
          return { ...r, error: 'Incluye uno de los distritos válidos en la dirección.' };
        }
        const address = r.address.trim();
        return {
          ...r,
          address,
          district: this.detectDistrict(address),
          editing: !r.editing,
          error: '',
        };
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
    const district = this.detectDistrict(trimmed);
    if (!district) {
      this.modalError.set('Incluye el distrito en la dirección para detectarlo automáticamente.');
      return;
    }
    this.addressRows.update((rows) => [
      ...rows,
      { address: trimmed, district, isPrimary: rows.length === 0, editing: false, error: '' },
    ]);
    this.addModalOpen.set(false);
    this.toast.show('Dirección lista; guarda los cambios para persistirla', 'info');
  }

  saveChanges(): void {
    if (this.saving()) return;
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
    const invalidAddr = this.addressRows().some((r) =>
      r.address.trim().length < 6 || !this.detectDistrict(r.address)
    );
    if (invalidAddr) {
      this.saveError.set('Revisa que cada dirección tenga al menos 6 caracteres e incluya un distrito válido.');
      return;
    }

    const user = this.auth.currentUser();
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    const payload = {
      email: this.email.trim(),
      phone: this.phone.trim(),
      addresses: this.addressRows().map((row) => ({
        id: row.id,
        address: row.address.trim(),
        district: this.detectDistrict(row.address)?.district ?? null,
        isPrimary: row.isPrimary,
      })),
    };

    this.saving.set(true);
    this.auth.updateProfile(user.id, payload).subscribe({
      next: (updatedUser) => {
        this.email = updatedUser.email;
        this.phone = updatedUser.phone;
        this.addressRows.set((updatedUser.addresses ?? []).map((address) => ({
          id: address.id,
          address: address.address,
          district: address.district,
          isPrimary: address.isPrimary,
          editing: false,
          error: '',
        })));
        this.saving.set(false);
        this.saveSuccess.set('Tus cambios han sido guardados.');
        this.toast.show('Perfil actualizado correctamente');
      },
      error: (error) => {
        this.saving.set(false);
        const message = error?.status === 404
          ? 'El backend publicado todavía no tiene habilitado el guardado del perfil. Debe desplegarse la actualización del backend para guardar en Supabase.'
          : error?.error?.message || 'No se pudieron guardar los cambios.';
        this.saveError.set(message);
      },
    });
  }

  changePassword(): void {
    if (this.savingPassword()) return;
    this.passwordError.set('');
    this.passwordSuccess.set('');

    if (!this.currentPassword) {
      this.passwordError.set('Ingresa tu contraseña actual.');
      return;
    }
    if (this.newPassword.length < 6) {
      this.passwordError.set('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError.set('La confirmación de contraseña no coincide.');
      return;
    }

    const user = this.auth.currentUser();
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    this.savingPassword.set(true);
    this.auth.updatePassword(user.email, this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.savingPassword.set(false);
        this.passwordSuccess.set('Tu contraseña se actualizó correctamente.');
        this.toast.show('Contraseña actualizada');
      },
      error: (error) => {
        this.savingPassword.set(false);
        this.passwordError.set(error?.error?.message || 'No se pudo actualizar la contraseña.');
      },
    });
  }
}
