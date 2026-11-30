import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import { Order, OrderStatus } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-delivery-board',
  standalone: true,
  imports: [IconComponent, EmptyStateComponent],
  templateUrl: './delivery-board.component.html',
})
export class DeliveryBoardComponent implements OnInit {
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);

  todayDeliveryOrders = computed(() => {
    const todayStr = new Date().toDateString();
    return this.orders().filter(
      (o) =>
        (o.status === 'Listo para delivery' ||
          o.status === 'En camino' ||
          o.status === 'Entregado') &&
        new Date(o.createdAt).toDateString() === todayStr
    );
  });

  inRouteCount = computed(
    () => this.todayDeliveryOrders().filter((o) => o.status === 'En camino').length
  );

  deliveredCount = computed(
    () => this.todayDeliveryOrders().filter((o) => o.status === 'Entregado').length
  );

  ngOnInit(): void {
    this.orderService.getOrders().subscribe((list) => this.orders.set(list));
  }

  getElapsedMinutes(iso: string): number {
    const diffMs = Date.now() - new Date(iso).getTime();
    return Math.max(1, Math.floor(diffMs / 60000));
  }

  getProgressWidth(status: OrderStatus): string {
    if (status === 'Listo para delivery') return '33%';
    if (status === 'En camino') return '66%';
    return '100%';
  }

  getStatusBadgeClass(status: OrderStatus): string {
    if (status === 'Entregado') {
      return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-success-soft px-[9px] py-[5px] text-[10px] font-extrabold text-success';
    }
    return 'inline-flex w-max items-center gap-[5px] rounded-[99px] bg-[#e9f1ff] px-[9px] py-[5px] text-[10px] font-extrabold text-[#376bad]';
  }

  advanceDelivery(order: Order): void {
    const nextStatus: OrderStatus =
      order.status === 'Listo para delivery' ? 'En camino' : 'Entregado';

    this.orderService.updateStatus(order.id, nextStatus).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.id === updated.id ? updated : o))
        );
        this.toast.show(
          nextStatus === 'En camino'
            ? `${order.id} marcado en camino`
            : `${order.id} entregado con éxito`
        );
      },
      error: () => this.toast.show('No se pudo actualizar la entrega', 'error'),
    });
  }
}
