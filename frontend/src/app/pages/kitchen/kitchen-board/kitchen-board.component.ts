import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import { Order, OrderStatus } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-kitchen-board',
  standalone: true,
  imports: [FormsModule, IconComponent, EmptyStateComponent],
  templateUrl: './kitchen-board.component.html',
})
export class KitchenBoardComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);
  quantityFormOrderId = signal<string | null>(null);
  enteredQuantities = signal<Record<string, string>>({});
  verificationError = signal('');
  historyMode = signal(false);

  completedKitchenOrders = computed(() =>
    this.orders().filter(
      (order) => order.status !== 'Pendiente' && order.status !== 'Preparando'
    )
  );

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
    this.historyMode.set(this.route.snapshot.data['history'] === true);
    this.orderService.getOrders().subscribe({
      next: (list) => this.orders.set(list),
      error: () => this.toast.show('No se pudieron cargar los pedidos de cocina', 'error'),
    });
  }

  getElapsedMinutes(iso: string): number {
    const diffMs = Date.now() - new Date(iso).getTime();
    return Math.max(1, Math.floor(diffMs / 60000));
  }

  formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  advanceOrder(order: Order): void {
    if (order.status === 'Preparando') {
      this.openQuantityForm(order);
      return;
    }

    this.updateOrderStatus(order, 'Preparando');
  }

  openQuantityForm(order: Order): void {
    if (order.items.some((item) => item.id === undefined)) {
      this.toast.show('No se pudo verificar el pedido: falta el identificador de un producto.', 'error');
      return;
    }
    this.enteredQuantities.set({});
    this.verificationError.set('');
    this.quantityFormOrderId.set(order.id);
  }

  closeQuantityForm(): void {
    this.quantityFormOrderId.set(null);
    this.enteredQuantities.set({});
    this.verificationError.set('');
  }

  getItemQuantity(itemId?: number): string {
    return itemId === undefined ? '' : this.enteredQuantities()[String(itemId)] ?? '';
  }

  setItemQuantity(itemId: number | undefined, quantity: string | number | null): void {
    if (itemId === undefined) return;
    this.enteredQuantities.update((values) => ({
      ...values,
      [String(itemId)]: quantity === null ? '' : String(quantity),
    }));
    this.verificationError.set('');
  }

  submitPreparedQuantities(order: Order): void {
    const quantities: Record<string, number> = {};
    let hasMismatch = false;
    for (const item of order.items) {
      if (item.id === undefined) {
        this.verificationError.set('No se pudo verificar el pedido: falta el identificador de un producto.');
        return;
      }
      const rawQuantity = this.getItemQuantity(item.id).trim();
      const quantity = Number(rawQuantity);
      if (!rawQuantity || !Number.isInteger(quantity) || quantity < 0) {
        this.verificationError.set('Ingresa una cantidad entera válida para cada producto.');
        return;
      }
      if (quantity !== item.quantity) {
        hasMismatch = true;
      }
      quantities[String(item.id)] = quantity;
    }

    if (hasMismatch) {
      this.orderService.markForReview(order.id, 'kitchen', quantities).subscribe({
        next: (updated) => {
          this.orders.update((list) => list.map((item) => item.id === updated.id ? updated : item));
          const message = 'Esta orden aun no puede pasar a delivery porque esta incompleta';
          this.verificationError.set(message);
          this.toast.show(message, 'error');
        },
        error: (error) => {
          const message = error?.error?.message || 'No se pudo marcar la orden para revisión';
          this.verificationError.set(message);
          this.toast.show(message, 'error');
        },
      });
      return;
    }

    this.updateOrderStatus(order, 'Listo para delivery', quantities);
  }

  private updateOrderStatus(
    order: Order,
    nextStatus: OrderStatus,
    itemQuantities?: Record<string, number>
  ): void {
    this.orderService.updateStatus(order.id, nextStatus, itemQuantities).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.id === updated.id ? updated : o))
        );
        this.closeQuantityForm();
        this.toast.show(
          nextStatus === 'Preparando'
            ? `${order.id} pasó a preparación`
            : `${order.id} listo para delivery`
        );
      },
      error: (error) => {
        const message = error?.error?.message || 'No se pudo actualizar el estado';
        this.verificationError.set(message);
        this.toast.show(message, 'error');
      },
    });
  }
}
