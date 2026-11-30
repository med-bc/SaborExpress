import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../services/catalog.service';
import { ToastService } from '../../../services/toast.service';
import { MenuCategory, Product } from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-manage-categories',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './manage-categories.component.html',
})
export class ManageCategoriesComponent implements OnInit {
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);

  categories = signal<MenuCategory[]>([]);
  products = signal<Product[]>([]);
  searchQuery = signal<string>('');

  // Inline Create Card
  createOpen = signal<boolean>(false);
  newCategoryName = '';
  createError = signal<string>('');

  // Inline Edit Row
  editingName = signal<string | null>(null);
  editInputValue = '';
  editError = signal<string>('');

  filteredCategories = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.categories().filter(
      (c) => c.name.toLowerCase() !== 'todos' && (!q || c.name.toLowerCase().includes(q))
    );
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.catalog.getAllCategories().subscribe({
      next: (list) => this.categories.set(list),
      error: () => this.toast.show('No se pudieron cargar las categorías', 'error'),
    });
    this.catalog.getAllProducts().subscribe({
      next: (list) => this.products.set(list),
      error: () => this.toast.show('No se pudieron cargar los productos', 'error'),
    });
  }

  getProductCount(categoryName: string): number {
    return this.products().filter((p) => p.category?.name === categoryName).length;
  }

  openCreate(): void {
    this.newCategoryName = '';
    this.createError.set('');
    this.createOpen.set(true);
  }

  saveNewCategory(): void {
    const trimmed = this.newCategoryName.trim();
    if (!trimmed) {
      this.createError.set('Ingresa un nombre para la categoría.');
      return;
    }
    if (this.categories().some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      this.createError.set('Esa categoría ya existe.');
      return;
    }

    this.catalog.saveCategory({ name: trimmed, active: true }).subscribe({
      next: () => {
        this.createOpen.set(false);
        this.loadData();
        this.toast.show(`Categoría "${trimmed}" creada`);
      },
      error: (error) => {
        this.createError.set(error?.error?.message || 'No se pudo crear la categoría.');
      },
    });
  }

  startEdit(cat: MenuCategory): void {
    this.editingName.set(cat.name);
    this.editInputValue = cat.name;
    this.editError.set('');
  }

  saveEdit(cat: MenuCategory): void {
    const trimmed = this.editInputValue.trim();
    if (!trimmed) {
      this.editError.set('Ingresa un nombre para la categoría.');
      return;
    }
    if (this.categories().some((item) =>
      item.name.toLowerCase() === trimmed.toLowerCase() && item.name !== cat.name
    )) {
      this.editError.set('Ya existe una categoría con ese nombre.');
      return;
    }
    this.catalog.updateCategory(cat.name, { name: trimmed, active: cat.active }).subscribe({
      next: () => {
        this.editingName.set(null);
        this.loadData();
        this.toast.show('Categoría actualizada');
      },
      error: (error) => {
        this.editError.set(error?.error?.message || 'No se pudo actualizar la categoría.');
      },
    });
  }

  toggleCategory(cat: MenuCategory): void {
    this.catalog.toggleCategory(cat.name).subscribe({
      next: () => {
        this.loadData();
        this.toast.show(cat.active ? 'Categoría ocultada' : 'Categoría visible');
      },
      error: () => this.toast.show('No se pudo actualizar la categoría', 'error'),
    });
  }
}
