import { Component, model } from '@angular/core';
import { PaymentMethod } from '../../../orders/models/order.interface';

/** One card in the picker. `value` is what the page receives when the user picks it. */
interface PaymentOption {
  readonly value: PaymentMethod;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
}

/**
 * Choose Cash on delivery or Pay online. `selected` is a two-way `model()`: the page can bind it
 * with [(selected)] and the picker changes it when the user clicks a card.
 *
 *   <app-payment-method-picker [(selected)]="method" />
 */
@Component({
  imports: [],
  selector: 'app-payment-method-picker',
  styleUrl: './payment-method-picker.component.css',
  templateUrl: './payment-method-picker.component.html',
})
export class PaymentMethodPickerComponent {
  readonly selected = model<PaymentMethod>('cash');

  protected readonly options: readonly PaymentOption[] = [
    { value: 'cash', title: 'Cash on Delivery', description: 'Pay when your order arrives at your doorstep', icon: 'fa-money-bill-wave' },
    { value: 'card', title: 'Pay Online', description: 'Secure payment with Credit/Debit Card via Stripe', icon: 'fa-credit-card' },
  ];
}
