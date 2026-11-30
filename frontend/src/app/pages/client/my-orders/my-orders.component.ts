import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import { Order, OrderStatus } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [IconComponent, EmptyStateComponent],
  templateUrl: './my-orders.component.html',
})
export class MyOrdersComponent implements OnInit {
  private auth = inject(AuthService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);

  orders = signal<Order[]>([]);
  historyMode = signal<boolean>(false);

  readonly customerStages = ['Pendiente', 'Preparando', 'En camino', 'Entregado'];

  activeOrders = computed(() =>
    this.orders().filter((o) => o.status !== 'Entregado')
  );

  deliveredTodayOrders = computed(() => {
    const todayStr = new Date().toDateString();
    return this.orders().filter(
      (o) =>
        o.status === 'Entregado' &&
        new Date(o.createdAt).toDateString() === todayStr
    );
  });

  allDeliveredOrders = computed(() =>
    this.orders().filter((o) => o.status === 'Entregado')
  );

  ngOnInit(): void {
    const userId = this.auth.currentUser()?.id;
    this.orderService.getOrders(userId).subscribe({
      next: (list) => this.orders.set(list),
      error: () => this.toast.show('No se pudieron cargar tus pedidos', 'error'),
    });
  }

  // Maps 'Listo para delivery' -> 'Preparando' for customer badge text
  getCustomerDisplayStatus(status: OrderStatus): string {
    return status === 'Listo para delivery' ? 'Preparando' : status;
  }

  // Maps status to 0..3 index for the 4-stage customer tracker
  getTrackerIndex(status: OrderStatus): number {
    switch (status) {
      case 'Pendiente':
        return 0;
      case 'Preparando':
        return 1;
      case 'Listo para delivery':
      case 'En camino':
        return 2;
      case 'Entregado':
        return 3;
      default:
        return 0;
    }
  }

  getStatusBadgeClass(status: OrderStatus): string {
    const display = this.getCustomerDisplayStatus(status);
    if (display === 'Pendiente') {
      return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#fff0e7] px-[9px] py-[5px] text-[10px] font-extrabold text-brand';
    }
    if (display === 'Preparando') {
      return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#fff2d9] px-[9px] py-[5px] text-[10px] font-extrabold text-[#9b6500]';
    }
    if (display === 'En camino') {
      return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#e9f1ff] px-[9px] py-[5px] text-[10px] font-extrabold text-[#376bad]';
    }
    return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-success-soft px-[9px] py-[5px] text-[10px] font-extrabold text-success';
  }

  formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString('es-PE', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getTotalItemCount(order: Order): number {
    return order.items.reduce((acc, i) => acc + i.quantity, 0);
  }

  getItemNamesSummary(order: Order): string {
    return order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ');
  }

  goToMenu(): void {
    this.router.navigate(['/menu']);
  }
}
