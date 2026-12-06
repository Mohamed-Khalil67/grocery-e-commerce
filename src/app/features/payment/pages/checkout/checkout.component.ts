import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { CartService } from '../../../cart/services/cart.service';
import { PaymentMethod, ShippingAddress } from '../../../orders/models/order.interface';
import { OrderSummaryComponent } from '../../components/order-summary/order-summary.component';
import { PaymentMethodPickerComponent } from '../../components/payment-method-picker/payment-method-picker.component';
import { ShippingFormComponent } from '../../components/shipping-form/shipping-form.component';
import { PaymentService } from '../../services/payment.service';

/**
 * Checkout (route /checkout/:cartId, only for logged-in users). Like the cart page, it OWNS the logic
 * and the three components only display / emit:
 *
 *   <app-shipping-form>          → emits the valid address (this starts the order)
 *   <app-payment-method-picker>  → two-way: the chosen method ('cash' | 'card')
 *   <app-order-summary>          → the cart recap + the "Place Order" button (emits placeOrder → submit())
 *
 * Cash   → POST /orders/:cartId             → toast → /profile/orders (the cart is empty now).
 * Online → POST /orders/checkout-session/…  → the browser goes to Stripe (session.url).
 */
@Component({
  imports: [
    RouterLink,
    EmptyStateComponent,
    ShippingFormComponent,
    PaymentMethodPickerComponent,
    OrderSummaryComponent,
  ],
  selector: 'app-checkout',
  styleUrl: './checkout.component.css',
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent {
  /** From the URL /checkout/:cartId (route params are bound to inputs by withComponentInputBinding). */
  readonly cartId = input.required<string>();

  private readonly cartService = inject(CartService);
  private readonly payment = inject(PaymentService);
  private readonly toast = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  /** The same GET /cart resource the navbar and the cart page use: no extra request. */
  protected readonly cart = this.cartService.cart;

  /** The cart to show, or undefined when there is nothing to pay for (not loaded yet, or no rows). */
  protected readonly cartData = computed(() => {
    const data = this.cart.value()?.data;
    return data && data.products.length > 0 ? data : undefined;
  });

  protected readonly method = signal<PaymentMethod>('cash');

  /** true while the order request runs: the summary disables its button. */
  protected readonly placing = signal(false);

  /** The shipping form lives inside @if, so it may not exist yet: no `.required`. */
  private readonly shippingForm = viewChild(ShippingFormComponent);

  /** "Place Order" clicked in the summary → ask the shipping form to validate and submit. */
  protected submit(): void {
    this.shippingForm()?.submit();
  }

  /** The shipping form is valid and submitted → create the order with the chosen method. */
  protected async onAddress(address: ShippingAddress): Promise<void> {
    if (this.placing()) return; // Enter key can submit again while the button is disabled
    this.placing.set(true);
    try {
      await this.pay(this.method(), address);
    } catch {
      // the error interceptor already showed the toast; we only re-enable the button.
      this.placing.set(false);
    }
    // No `finally`: on the card path the browser is leaving for Stripe, so `placing` must stay true.
  }

  /** Exhaustive switch: if a new PaymentMethod is added, TypeScript fails here until it is handled. */
  private pay(method: PaymentMethod, address: ShippingAddress): Promise<void> {
    switch (method) {
      case 'cash':
        return this.payCash(address);
      case 'card':
        return this.payOnline(address);
      default: {
        // never means "this can't happen". The line const unreachable: never = method; assigns method to a variable typed never.
        // That only compiles when no value can reach it. so if i ever added another value like wallet, it would give a ng serve failed
        const unreachable: never = method;
        return unreachable;
      }
    }
  }

  private async payCash(address: ShippingAddress): Promise<void> {
    await firstValueFrom(this.payment.createCashOrder(this.cartId(), address));
    this.toast.success('Your order was placed');

    await this.router.navigate(['/profile/orders']); // leave first, so this page never flashes "empty"
    this.cartService.cart.reload(); // the server emptied the cart → the navbar badge goes to 0
    this.placing.set(false); // in case navigation was blocked and this page is still showing
  }

  private async payOnline(address: ShippingAddress): Promise<void> {
    // Stripe sends the user back to the site's address after paying
    const reply = await firstValueFrom(
      this.payment.createCheckoutSession(this.cartId(), address, this.document.location.origin),
    );
    this.document.location.href = reply.session.url;
  }
}
