import { Routes } from '@angular/router';
import { AuthPageComponent } from './pages/auth/auth-page/auth-page.component';
import { MenuComponent } from './pages/client/menu/menu.component';
import { CartComponent } from './pages/client/cart/cart.component';
import { CheckoutComponent } from './pages/client/checkout/checkout.component';
import { MyOrdersComponent } from './pages/client/my-orders/my-orders.component';
import { AccountComponent } from './pages/client/account/account.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard/admin-dashboard.component';
import { ManageProductsComponent } from './pages/admin/manage-products/manage-products.component';
import { ManageCategoriesComponent } from './pages/admin/manage-categories/manage-categories.component';
import { ManagePaymentsComponent } from './pages/admin/manage-payments/manage-payments.component';
import { KitchenBoardComponent } from './pages/kitchen/kitchen-board/kitchen-board.component';
import { DeliveryBoardComponent } from './pages/delivery/delivery-board/delivery-board.component';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'menu', pathMatch: 'full' },
  { path: 'auth', component: AuthPageComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'orders', component: MyOrdersComponent, canActivate: [roleGuard(['client'])] },
  { path: 'account', component: AccountComponent, canActivate: [roleGuard(['client'])] },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'manage', component: ManageProductsComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'categories', component: ManageCategoriesComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'payments', component: ManagePaymentsComponent, canActivate: [roleGuard(['admin'])] },
  { path: 'ops', component: KitchenBoardComponent, canActivate: [roleGuard(['ops'])] },
  { path: 'delivery', component: DeliveryBoardComponent, canActivate: [roleGuard(['delivery'])] },

  { path: '**', redirectTo: 'menu' },
];
