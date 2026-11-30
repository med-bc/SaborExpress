import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { MenuCategory, Product } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { AssetUrlPipe } from '../../../shared/asset-url.pipe';

@Component({
  selector: 'app-manage-products',
  standalone: true,
  imports: [FormsModule, IconComponent, AssetUrlPipe],
  templateUrl: './manage-products.component.html',
})
export class ManageProductsComponent implements OnInit {
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);

  products = signal<Product[]>([]);
  categories = signal<MenuCategory[]>([]);
  searchQuery = signal<string>('');

  // Modal state
  modalOpen = signal<boolean>(false);
  editingId = signal<number | null>(null);
  formName = '';
  formCategory = '';
  formPrice: number | null = null;
  formDescription = '';
  formImage = '';
  formActive = true;
  formPopular = false;
  formError = signal<string>('');

  filteredProducts = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.products();
    return this.products().filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  });

  activeCount = computed(() => this.products().filter((p) => p.active).length);
  hiddenCount = computed(() => this.products().filter((p) => !p.active).length);

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.catalog.getAllProducts().subscribe({
      next: (list) => this.products.set(list),
      error: () => this.toast.show('No se pudieron cargar los productos', 'error'),
    });
    this.catalog.getAllCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => this.toast.show('No se pudieron cargar las categorías', 'error'),
    });
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.formName = '';
    this.formCategory = this.categories()[0]?.name ?? 'Pizzas';
    this.formPrice = null;
    this.formDescription = '';
    this.formImage = 'images/pizza-brasa.jpg';
    this.formActive = true;
    this.formPopular = false;
    this.formError.set('');
    this.modalOpen.set(true);
  }

  openEditModal(product: Product): void {
    this.editingId.set(product.id ?? null);
    this.formName = product.name;
    this.formCategory = product.category?.name ?? 'Pizzas';
    this.formPrice = product.price;
    this.formDescription = product.description;
    this.formImage = product.image;
    this.formActive = product.active;
    this.formPopular = Boolean(product.popular);
    this.formError.set('');
    this.modalOpen.set(true);
  }

  saveProduct(): void {
    this.formError.set('');
    if (!this.formName.trim()) {
      this.formError.set('Ingresa el nombre del producto.');
      return;
    }
    if (!this.formPrice || this.formPrice <= 0) {
      this.formError.set('Ingresa un precio válido mayor a 0.');
      return;
    }
    if (!this.formDescription.trim()) {
      this.formError.set('Agrega una breve descripción del plato.');
      return;
    }
    if (!this.formImage.trim()) {
      this.formError.set('Ingresa la ruta o URL de la imagen.');
      return;
    }

    const catObj = this.categories().find((c) => c.name === this.formCategory) ?? {
      name: this.formCategory,
      active: true,
    };

    const payload: Product = {
      id: this.editingId() ?? undefined,
      name: this.formName.trim(),
      category: catObj,
      price: Number(this.formPrice),
      description: this.formDescription.trim(),
      image: this.formImage.trim(),
      active: this.formActive,
      popular: this.formPopular,
    };

    this.catalog.saveProduct(payload).subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadData();
        this.toast.show(
          this.editingId() ? 'Producto actualizado' : 'Producto agregado al menú'
        );
      },
      error: () => this.formError.set('Error al guardar el producto.'),
    });
  }

  toggleVisibility(product: Product): void {
    const updated: Product = { ...product, active: !product.active };
    this.catalog.saveProduct(updated).subscribe({
      next: () => {
        this.loadData();
        this.toast.show(
          updated.active ? `${product.name} visible en menú` : `${product.name} ocultado`
        );
      },
      error: () => this.toast.show('No se pudo actualizar el producto', 'error'),
    });
  }
}
