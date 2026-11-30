import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { AssetUrlPipe } from '../../../shared/asset-url.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, IconComponent, EmptyStateComponent, AssetUrlPipe],
  templateUrl: './cart.component.html',
})
export class CartComponent {
  cart = inject(CartService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  selectedCount = computed(() =>
    this.cart.selectedItems().reduce((acc, i) => acc + i.quantity, 0)
  );

  allSelected = computed(
    () => this.cart.items().length > 0 && this.cart.items().every((i) => i.selected)
  );

  subtitleText = computed(() => {
    const total = this.cart.totalCount();
    if (total === 0) return 'No tienes productos agregados por el momento.';
    const sel = this.selectedCount();
    return `${sel} de ${total} ${total === 1 ? 'producto seleccionado' : 'productos seleccionados'} para este pedido.`;
  });

  toggleAll(): void {
    this.cart.toggleAll(!this.allSelected());
  }

  remove(productId: number | undefined, name: string): void {
    this.cart.removeItem(productId);
    this.toast.show(`${name} eliminado del carrito`);
  }

  goToCheckout(): void {
    if (this.cart.selectedItems().length === 0) return;
    if (!this.auth.currentUser()) {
      this.toast.show('Inicia sesión para completar tu pedido', 'info');
      this.router.navigate(['/auth']);
      return;
    }
    this.router.navigate(['/checkout']);
  }

  goToMenu(): void { 
    this.router.navigate(['/menu']); 
  }
}
