import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import { Order, OrderStatus } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-kitchen-board',
  standalone: true,
  imports: [IconComponent, EmptyStateComponent],
  templateUrl: './kitchen-board.component.html',
})
export class KitchenBoardComponent implements OnInit {
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);

  todayKitchenOrders = computed(() => {
    const todayStr = new Date().toDateString();
    return this.orders().filter(
      (o) =>
        (o.status === 'Pendiente' || o.status === 'Preparando') &&
        new Date(o.createdAt).toDateString() === todayStr
    );
  });

  pendingCount = computed(
    () => this.todayKitchenOrders().filter((o) => o.status === 'Pendiente').length
  );

  preparingCount = computed(
    () => this.todayKitchenOrders().filter((o) => o.status === 'Preparando').length
  );

  ngOnInit(): void {
    this.orderService.getOrders().subscribe((list) => this.orders.set(list));
  }

  getElapsedMinutes(iso: string): number {
    const diffMs = Date.now() - new Date(iso).getTime();
    return Math.max(1, Math.floor(diffMs / 60000));
  }

  advanceOrder(order: Order): void {
    const nextStatus: OrderStatus =
      order.status === 'Pendiente' ? 'Preparando' : 'Listo para delivery';

    this.orderService.updateStatus(order.id, nextStatus).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.id === updated.id ? updated : o))
        );
        this.toast.show(
          nextStatus === 'Preparando'
            ? `${order.id} pasó a preparación`
            : `${order.id} listo para delivery`
        );
      },
      error: () => this.toast.show('No se pudo actualizar el estado', 'error'),
    });
  }
}
