import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { CartService } from '../../../services/cart.service';
import { CatalogService } from '../../../services/catalog.service';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import {
  CreateOrderRequest,
  DeliveryZone,
  Order,
  PaymentMethod,
} from '../../../models/api.models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  auth = inject(AuthService);
  cart = inject(CartService);
  private catalog = inject(CatalogService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);

  zones = signal<DeliveryZone[]>([]);
  paymentMethods = signal<PaymentMethod[]>([]);

  // Address state
  savedAddresses = signal<string[]>([]);
  selectedAddress = signal<string>('');
  addressError = signal<string>('');
  addressModalOpen = signal<boolean>(false);
  newAddressInput = '';
  newAddressError = signal<string>('');

  // District state
  selectedDistrictName = signal<string>('');

  // Payment state
  selectedPayment = signal<string>('');
  paymentError = signal<string>('');
  yapePhone = '';
  yapeApprovalCode = '';
  cardName = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvv = '';
  cashTicket = signal<{ reference: string; expiresAt: string; formattedDeadline: string } | null>(null);

  // Notes & Order Confirmation Modal
  notes = '';
  confirmedOrder = signal<Order | null>(null);
  submitting = signal<boolean>(false);

  isYapeOrPlin = computed(() => {
    const p = this.selectedPayment().toLowerCase();
    return p === 'yape' || p === 'plin';
  });

  isCard = computed(() => this.selectedPayment().toLowerCase().includes('tarjeta'));

  isCashDeposit = computed(() => this.selectedPayment().toLowerCase().includes('deposito'));

  ngOnInit(): void {
    if (this.cart.selectedItems().length === 0) {
      this.router.navigate(['/cart']);
      return;
    }

    // Load user addresses
    const user = this.auth.currentUser();
    if (user?.addresses?.length) {
      const list = user.addresses.map((a) => a.address);
      this.savedAddresses.set(list);
      const primary = user.addresses.find((a) => a.isPrimary) ?? user.addresses[0];
      this.selectedAddress.set(primary.address);
      if (primary.district) {
        this.selectedDistrictName.set(primary.district.district);
        this.cart.selectedZone.set(primary.district);
      }
    }

    // Fetch delivery districts & payment methods from backend
    this.catalog.getDeliveryZones().subscribe((list) => {
      this.zones.set(list);
      if (this.selectedDistrictName()) {
        const match = list.find((z) => z.district === this.selectedDistrictName());
        if (match) this.cart.selectedZone.set(match);
      }
    });

    this.catalog.getActivePaymentMethods().subscribe((methods) => {
      this.paymentMethods.set(methods);
      if (methods.length > 0 && !this.selectedPayment()) {
        this.selectPayment(methods[0].name);
      }
    });
  }

  onDistrictChange(districtName: string): void {
    this.selectedDistrictName.set(districtName);
    const zone = this.zones().find((z) => z.district === districtName) ?? null;
    this.cart.selectedZone.set(zone);
    this.addressError.set('');
  }

  selectPayment(methodName: string): void {
    this.selectedPayment.set(methodName);
    this.paymentError.set('');

    if (methodName.toLowerCase().includes('deposito') && !this.cashTicket()) {
      const ref = 'SE-' + Math.floor(100000 + Math.random() * 900000);
      const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const formatted = deadline.toLocaleString('es-PE', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      this.cashTicket.set({
        reference: ref,
        expiresAt: deadline.toISOString(),
        formattedDeadline: formatted,
      });
    }
  }

  getPaymentHelper(name: string): string {
    const lower = name.toLowerCase();
    if (lower === 'yape' || lower === 'plin') return 'Pago inmediato con código';
    if (lower.includes('tarjeta')) return 'Visa, Mastercard o Débito';
    if (lower.includes('deposito')) return 'PagoEfectivo / Agentes';
    return 'Pago seguro';
  }

  formatCardNumber(val: string): void {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    this.cardNumber = digits.replace(/(.{4})/g, '$1 ').trim();
  }

  formatExpiry(val: string): void {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    this.cardExpiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }

  // Address Modal Actions
  openAddressModal(): void {
    this.newAddressInput = '';
    this.newAddressError.set('');
    this.addressModalOpen.set(true);
  }

  chooseSavedAddress(addr: string): void {
    this.selectedAddress.set(addr);
    this.addressError.set('');
    this.addressModalOpen.set(false);
  }

  saveAndUseNewAddress(): void {
    const trimmed = this.newAddressInput.trim();
    if (trimmed.length < 6) {
      this.newAddressError.set('Ingresa una dirección completa (mínimo 6 caracteres).');
      return;
    }
    if (!this.savedAddresses().includes(trimmed)) {
      this.savedAddresses.update((list) => [...list, trimmed]);
    }
    this.selectedAddress.set(trimmed);
    this.addressError.set('');
    this.addressModalOpen.set(false);
    this.toast.show('Dirección seleccionada para esta entrega');
  }

  // Submit Order to Spring Boot
  placeOrder(): void {
    this.addressError.set('');
    this.paymentError.set('');

    if (!this.selectedAddress().trim()) {
      this.addressError.set('Selecciona o registra una dirección de entrega.');
      return;
    }
    if (!this.cart.selectedZone()) {
      this.addressError.set('Selecciona un distrito para calcular el costo de envío.');
      return;
    }
    if (!this.selectedPayment()) {
      this.paymentError.set('Selecciona un método de pago.');
      return;
    }

    // Validate transient payment inputs (never persisted for card)
    if (this.isYapeOrPlin()) {
      if (this.yapePhone.replace(/\D/g, '').length < 9) {
        this.paymentError.set('Ingresa el celular de 9 dígitos asociado a tu billetera.');
        return;
      }
      if (this.yapeApprovalCode.replace(/\D/g, '').length < 6) {
        this.paymentError.set('Ingresa el código de aprobación de 6 dígitos.');
        return;
      }
    } else if (this.isCard()) {
      if (!this.cardName.trim() || this.cardNumber.replace(/\s/g, '').length < 15 || this.cardExpiry.length < 5 || this.cardCvv.length < 3) {
        this.paymentError.set('Completa los datos válidos de tu tarjeta.');
        return;
      }
    }

    const user = this.auth.currentUser();
    const zone = this.cart.selectedZone()!;
    const selectedItems = this.cart.selectedItems();

    let paymentRef: string | null = null;
    let paymentDeadline: string | null = null;

    if (this.isYapeOrPlin()) {
      paymentRef = `APROB-${this.yapeApprovalCode.trim()}`;
    } else if (this.isCashDeposit() && this.cashTicket()) {
      paymentRef = this.cashTicket()!.reference;
      paymentDeadline = this.cashTicket()!.expiresAt;
    }

    const payload: CreateOrderRequest = {
      userId: user?.id ?? null,
      customer: user?.name ?? 'Cliente Invitado',
      phone: user?.phone ?? this.yapePhone.trim(),
      email: user?.email ?? 'invitado@saborexpress.pe',
      address: this.selectedAddress().trim(),
      district: zone.district,
      deliveryFee: zone.deliveryFee,
      subtotal: this.cart.subtotal(),
      notes: this.notes.trim(),
      payment: this.selectedPayment(),
      paymentReference: paymentRef,
      paymentDeadline: paymentDeadline,
      total: this.cart.total(),
      items: selectedItems.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
      })),
    };

    this.submitting.set(true);
    this.orderService.createOrder(payload).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.cart.clearPurchasedItems();
        this.confirmedOrder.set(created);
      },
      error: () => {
        this.submitting.set(false);
        this.toast.show('Error al generar la orden. Intenta nuevamente.', 'error');
      },
    });
  }

  goToOrders(): void {
    this.confirmedOrder.set(null);
    this.router.navigate(['/orders']);
  }

  goToMenu(): void {
    this.confirmedOrder.set(null);
    this.router.navigate(['/menu']);
  }
}
