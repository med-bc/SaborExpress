import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  DeliveryZone,
  MenuCategory,
  PaymentMethod,
  Product,
} from '../models/api.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CatalogService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/catalog`;

  // Customer endpoints
  getActiveProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products`);
  }

  getActiveCategories(): Observable<MenuCategory[]> {
    return this.http.get<MenuCategory[]>(`${this.apiUrl}/categories`);
  }

  getDeliveryZones(): Observable<DeliveryZone[]> {
    return this.http.get<DeliveryZone[]>(`${this.apiUrl}/delivery-zones`);
  }

  getActivePaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(`${this.apiUrl}/payment-methods`);
  }

  // Admin endpoints
  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products/all`);
  }

  saveProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/products/${id}`);
  }

  toggleCategory(name: string): Observable<MenuCategory> {
    return this.http.patch<MenuCategory>(
      `${this.apiUrl}/categories/${encodeURIComponent(name)}/toggle`,
      {}
    );
  }

  togglePaymentMethod(name: string): Observable<PaymentMethod> {
    return this.http.patch<PaymentMethod>(
      `${this.apiUrl}/payment-methods/${encodeURIComponent(name)}/toggle`,
      {}
    );
  }

  getAllCategories(): Observable<MenuCategory[]> {
    return this.http.get<MenuCategory[]>(`${this.apiUrl}/categories/all`);
  }

  saveCategory(category: MenuCategory): Observable<MenuCategory> {
    return this.http.post<MenuCategory>(`${this.apiUrl}/categories`, category);
  }

  updateCategory(oldName: string, category: MenuCategory): Observable<MenuCategory> {
    return this.http.put<MenuCategory>(
      `${this.apiUrl}/categories/${encodeURIComponent(oldName)}`,
      category
    );
  }

  getAllPaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(`${this.apiUrl}/payment-methods/all`);
  }

  savePaymentMethod(pm: PaymentMethod): Observable<PaymentMethod> {
    return this.http.post<PaymentMethod>(`${this.apiUrl}/payment-methods`, pm);
  }

  updatePaymentMethod(oldName: string, pm: PaymentMethod): Observable<PaymentMethod> {
    return this.http.put<PaymentMethod>(
      `${this.apiUrl}/payment-methods/${encodeURIComponent(oldName)}`,
      pm
    );
  }

}
