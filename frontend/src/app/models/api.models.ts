export type Role = 'GUEST' | 'CLIENT' | 'ADMIN' | 'OPS' | 'DELIVERY' | 'guest' | 'client' | 'admin' | 'ops' | 'delivery';

export type OrderStatus =
  | 'Pendiente'
  | 'Preparando'
  | 'Listo para delivery'
  | 'En camino'
  | 'Entregado';

export interface MenuCategory {
  name: string;
  active: boolean;
}

export interface Product {
  id?: number;
  name: string;
  description: string;
  category: MenuCategory;
  price: number;
  image: string;
  active: boolean;
  popular?: boolean | null;
}

export interface DeliveryZone {
  district: string;
  deliveryFee: number;
}

export interface PaymentMethod {
  name: string;
  active: boolean;
}

export interface UserAddress {
  id?: number;
  address: string;
  district?: DeliveryZone | null;
  isPrimary: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  addresses: UserAddress[];
}

export interface OrderItem {
  id?: number;
  name: string;
  quantity: number;
  price: number;
  note?: string;
  preparedQuantity?: number | null;
  receivedQuantity?: number | null;
}

export interface Order {
  id: string;
  user?: AppUser | null;
  customer: string;
  phone?: string | null;
  email: string;
  address: string;
  district?: DeliveryZone | null;
  deliveryFee?: number | null;
  subtotal?: number | null;
  notes: string;
  payment: string;
  paymentReference?: string | null;
  paymentDeadline?: string | null;
  status: OrderStatus;
  kitchenReview?: boolean;
  deliveryReview?: boolean;
  createdAt: string;
  total: number;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  userId?: string | null;
  customer: string;
  phone?: string | null;
  email: string;
  address: string;
  district?: string | null;
  deliveryFee?: number;
  subtotal?: number;
  notes?: string;
  payment: string;
  paymentReference?: string | null;
  paymentDeadline?: string | null;
  total: number;
  items: { name: string; quantity: number; price: number; note?: string }[];
}
