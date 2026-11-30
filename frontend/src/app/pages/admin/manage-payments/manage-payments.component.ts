import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { PaymentMethod } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-manage-payments',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './manage-payments.component.html',
})
export class ManagePaymentsComponent implements OnInit {
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);

  methods = signal<PaymentMethod[]>([]);
  searchQuery = signal<string>('');
  actionError = signal<string>('');

  // Inline Create Card
  createOpen = signal<boolean>(false);
  newMethodName = '';
  createError = signal<string>('');

  // Inline Edit Row
  editingName = signal<string | null>(null);
  editInputValue = '';

  filteredMethods = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.methods();
    return this.methods().filter((m) => m.name.toLowerCase().includes(q));
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.catalog.getAllPaymentMethods().subscribe({
      next: (list) => this.methods.set(list),
      error: () => this.toast.show('No se pudieron cargar los métodos de pago', 'error'),
    });
  }

  openCreate(): void {
    this.newMethodName = '';
    this.createError.set('');
    this.actionError.set('');
    this.createOpen.set(true);
  }

  saveNewMethod(): void {
    const trimmed = this.newMethodName.trim();
    if (!trimmed) {
      this.createError.set('Ingresa el nombre del método de pago.');
      return;
    }
    if (this.methods().some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
      this.createError.set('Ese método de pago ya existe.');
      return;
    }

    this.catalog.savePaymentMethod({ name: trimmed, active: true }).subscribe({
      next: () => {
        this.createOpen.set(false);
        this.loadData();
        this.toast.show(`Método "${trimmed}" agregado`);
      },
      error: (error) => {
        this.createError.set(error?.error?.message || 'No se pudo agregar el método de pago.');
      },
    });
  }

  startEdit(pm: PaymentMethod): void {
    this.actionError.set('');
    this.editingName.set(pm.name);
    this.editInputValue = pm.name;
  }

  saveEdit(pm: PaymentMethod): void {
    const trimmed = this.editInputValue.trim();
    if (!trimmed) {
      this.actionError.set('Ingresa un nombre para el método de pago.');
      return;
    }
    if (this.methods().some((method) =>
      method.name.toLowerCase() === trimmed.toLowerCase() && method.name !== pm.name
    )) {
      this.actionError.set('Ya existe un método de pago con ese nombre.');
      return;
    }
    this.catalog.updatePaymentMethod(pm.name, { name: trimmed, active: pm.active }).subscribe({
      next: () => {
        this.editingName.set(null);
        this.loadData();
        this.toast.show('Método de pago actualizado');
      },
      error: (error) => {
        this.actionError.set(error?.error?.message || 'No se pudo actualizar el método de pago.');
      },
    });
  }

  toggleMethod(pm: PaymentMethod): void {
    this.actionError.set('');
    const activeCount = this.methods().filter((m) => m.active).length;

    if (pm.active && activeCount <= 1) {
      this.actionError.set('Debe quedar al menos un método de pago visible para los clientes.');
      return;
    }

    this.catalog.togglePaymentMethod(pm.name).subscribe({
      next: () => {
        this.loadData();
        this.toast.show(pm.active ? 'Método ocultado' : 'Método visible en checkout');
      },
      error: () => this.toast.show('No se pudo actualizar el método de pago', 'error'),
    });
  }
}
