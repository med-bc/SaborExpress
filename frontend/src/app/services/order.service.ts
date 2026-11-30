import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateOrderRequest, Order, OrderStatus } from '../models/api.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  getOrders(userId?: string): Observable<Order[]> {
    let params = new HttpParams();
    if (userId) {
      params = params.set('userId', userId);
    }
    return this.http.get<Order[]>(this.apiUrl, { params });
  }

  createOrder(orderData: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, orderData);
  }

  updateStatus(
    orderId: string,
    status: OrderStatus,
    itemQuantities?: Record<string, number>
  ): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/${encodeURIComponent(orderId)}/status`,
      { status, itemQuantities }
    );
  }

  markForReview(
    orderId: string,
    stage: 'kitchen' | 'delivery',
    itemQuantities: Record<string, number>
  ): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/${encodeURIComponent(orderId)}/review`,
      { stage, itemQuantities }
    );
  }
}
