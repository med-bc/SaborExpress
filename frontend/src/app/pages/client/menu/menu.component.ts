import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../services/catalog.service';
import { CartService } from '../../../services/cart.service';
import { ToastService } from '../../../services/toast.service';
import { MenuCategory, Product } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { AssetUrlPipe } from '../../../shared/asset-url.pipe';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [FormsModule, IconComponent, EmptyStateComponent, AssetUrlPipe],
  templateUrl: './menu.component.html',
})
export class MenuComponent implements OnInit {
  private catalog = inject(CatalogService);
  cart = inject(CartService);
  private toast = inject(ToastService);

  products = signal<Product[]>([]);
  categories = signal<MenuCategory[]>([]);
  selectedCategory = signal<string>('Todos');
  searchQuery = signal<string>('');

  filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    const q = this.searchQuery().trim().toLowerCase();
    const activeCatNames = new Set(this.categories().map((c) => c.name));

    return this.products().filter((p) => {
      if (activeCatNames.size > 0 && !activeCatNames.has(p.category?.name)) {
        return false;
      }
      const matchesCat = cat === 'Todos' || p.category?.name === cat;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.catalog.getActiveProducts().subscribe({
      next: (list) => this.products.set(list),
      error: () => this.toast.show('No se pudo cargar el menú', 'error'),
    });
    this.catalog.getActiveCategories().subscribe({
      next: (list) => this.categories.set(list),
      error: () => this.toast.show('No se pudieron cargar las categorías', 'error'),
    });
  }

  getQuantityInCart(productId?: number): number {
    if (!productId) return 0;
    return this.cart.items().find((i) => i.product.id === productId)?.quantity ?? 0;
  }

  addToCart(product: Product): void {
    this.cart.addItem(product, 1);
    this.toast.show(`${product.name} agregado al carrito`);
  }

  updateQty(productId: number | undefined, qty: number): void {
    this.cart.updateQuantity(productId, qty);
  }

  resetFilters(): void {
    this.selectedCategory.set('Todos');
    this.searchQuery.set('');
  }
}
