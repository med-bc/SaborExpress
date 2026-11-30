import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { DeliveryZone, Product } from '../models/api.models';

export interface CartItem {
  product: Product;
  quantity: number;
  selected: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private authService = inject(AuthService);

  // Dynamically switches storage key when user logs in/out (matches prototype behavior)
  private storageKey = computed(() => {
    const user = this.authService.currentUser();
    return user ? `sabor-cart:${user.id}` : 'sabor-cart:anonymous';
  });

  items = signal<CartItem[]>([]);
  selectedZone = signal<DeliveryZone | null>(null);

  // Computed totals for Cart, Checkout & Navbar badge
  totalCount = computed(() =>
    this.items().reduce((acc, item) => acc + item.quantity, 0)
  );

  selectedItems = computed(() =>
    this.items().filter((item) => item.selected)
  );

  subtotal = computed(() =>
    this.selectedItems().reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    )
  );

  deliveryFee = computed(() => {
    if (this.selectedItems().length === 0) return 0;
    return this.selectedZone()?.deliveryFee ?? 0;
  });

  total = computed(() => this.subtotal() + this.deliveryFee());

  constructor() {
    // Automatically load the right user's cart whenever the active session changes
    effect(() => {
      const key = this.storageKey();
      const raw = localStorage.getItem(key);
      this.items.set(raw ? (JSON.parse(raw) as CartItem[]) : []);
    });

    // Automatically persist cart changes to localStorage
    effect(() => {
      const key = this.storageKey();
      localStorage.setItem(key, JSON.stringify(this.items()));
    });
  }

  addItem(product: Product, quantity = 1): void {
    this.items.update((list) => {
      const existing = list.find((i) => i.product.id === product.id);
      if (existing) {
        return list.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity, selected: true }
            : i
        );
      }
      return [...list, { product, quantity, selected: true }];
    });
  }

  updateQuantity(productId: number | undefined, quantity: number): void {
    if (!productId) return;
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.update((list) =>
      list.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  }

  toggleSelect(productId: number | undefined): void {
    if (!productId) return;
    this.items.update((list) =>
      list.map((i) =>
        i.product.id === productId ? { ...i, selected: !i.selected } : i
      )
    );
  }

  toggleAll(selected: boolean): void {
    this.items.update((list) => list.map((i) => ({ ...i, selected })));
  }

  removeItem(productId: number | undefined): void {
    if (!productId) return;
    this.items.update((list) =>
      list.filter((i) => i.product.id !== productId)
    );
  }

  clearPurchasedItems(): void {
    this.items.update((list) => list.filter((i) => !i.selected));
  }

  clearAll(): void {
    this.items.set([]);
  }
}
