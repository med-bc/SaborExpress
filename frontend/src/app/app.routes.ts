import { Routes } from '@angular/router';
import { AuthPageComponent } from './pages/auth/auth-page/auth-page.component';
import { MenuComponent } from './pages/client/menu/menu.component';
import { CartComponent } from './pages/client/cart/cart.component';
import { MyOrdersComponent } from './pages/client/my-orders/my-orders.component';
import { AccountComponent } from './pages/client/account/account.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard/admin-dashboard.component';
import { ManageProductsComponent } from './pages/admin/manage-products/manage-products.component';
import { ManageCategoriesComponent } from './pages/admin/manage-categories/manage-categories.component';
import { ManagePaymentsComponent } from './pages/admin/manage-payments/manage-payments.component';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'menu', pathMatch: 'full' },
  { path: 'auth', component: AuthPageComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'cart', component: CartComponent },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/client/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  { path: 'orders', component: MyOrdersComponent, canActivate: [roleGuard(['client'])] },
  { path: 'account', component: AccountComponent, canActivate: [roleGuard(['client'])] },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'admin/products', component: ManageProductsComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'admin/categories', component: ManageCategoriesComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'admin/payments', component: ManagePaymentsComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'manage', redirectTo: 'admin/products', pathMatch: 'full' },
  { path: 'categories', redirectTo: 'admin/categories', pathMatch: 'full' },
  { path: 'payments', redirectTo: 'admin/payments', pathMatch: 'full' },
  {
    path: 'ops/history',
    loadComponent: () =>
      import('./pages/kitchen/kitchen-board/kitchen-board.component').then((m) => m.KitchenBoardComponent),
    canActivate: [roleGuard(['ops'])],
    data: { history: true },
  },
  {
    path: 'ops',
    loadComponent: () =>
      import('./pages/kitchen/kitchen-board/kitchen-board.component').then((m) => m.KitchenBoardComponent),
    canActivate: [roleGuard(['ops'])],
  },
  {
    path: 'delivery/history',
    loadComponent: () =>
      import('./pages/delivery/delivery-board/delivery-board.component').then((m) => m.DeliveryBoardComponent),
    canActivate: [roleGuard(['delivery'])],
    data: { history: true },
  },
  {
    path: 'delivery',
    loadComponent: () =>
      import('./pages/delivery/delivery-board/delivery-board.component').then((m) => m.DeliveryBoardComponent),
    canActivate: [roleGuard(['delivery'])],
  },

  { path: '**', redirectTo: 'menu' },
];
