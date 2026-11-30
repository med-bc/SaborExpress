import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order.service';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { Order, OrderStatus, Product } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private orderService = inject(OrderService);
  private catalogService = inject(CatalogService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);
  products = signal<Product[]>([]);
  selectedDate = signal<string>(this.getTodayIsoDate());

  filteredOrders = computed(() => {
    const dateFilter = this.selectedDate();
    if (!dateFilter) return this.orders();

    return this.orders().filter((o) => {
      const d = new Date(o.createdAt);
      const localYmd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return localYmd === dateFilter;
    });
  });

  inProgressCount = computed(() =>
    this.filteredOrders().filter((o) => o.status !== 'Entregado').length
  );

  deliveredCount = computed(() =>
    this.filteredOrders().filter((o) => o.status === 'Entregado').length
  );

  totalSales = computed(() =>
    this.filteredOrders().reduce((acc, o) => acc + o.total, 0)
  );

  activeProductsCount = computed(() =>
    this.products().filter((p) => p.active).length
  );

  hiddenProductsCount = computed(() =>
    this.products().filter((p) => !p.active).length
  );

  dateDescription = computed(() => {
    const today = this.getTodayIsoDate();
    if (this.selectedDate() === today) {
      return 'Mostrando actividad de hoy';
    }
    return `Mostrando registros del ${this.selectedDate()}`;
  });

  ngOnInit(): void {
    this.orderService.getOrders().subscribe({
      next: (list) => this.orders.set(list),
      error: () => this.toast.show('No se pudieron cargar los pedidos', 'error'),
    });
    this.catalogService.getAllProducts().subscribe({
      next: (list) => this.products.set(list),
      error: () => this.toast.show('No se pudieron cargar los productos', 'error'),
    });
  }

  private getTodayIsoDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getItemsSummary(order: Order): string {
    return order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ');
  }

  getStatusBadgeClass(status: OrderStatus): string {
    switch (status) {
      case 'Pendiente':
        return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#fff0e7] px-[9px] py-[5px] text-[10px] font-extrabold text-brand';
      case 'Preparando':
        return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#fff2d9] px-[9px] py-[5px] text-[10px] font-extrabold text-[#9b6500]';
      case 'Listo para delivery':
      case 'En camino':
        return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#e9f1ff] px-[9px] py-[5px] text-[10px] font-extrabold text-[#376bad]';
      case 'Entregado':
        return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-success-soft px-[9px] py-[5px] text-[10px] font-extrabold text-success';
      default:
        return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#f6eee9] px-[9px] py-[5px] text-[10px] font-extrabold text-[#6b5a51]';
    }
  }
}
