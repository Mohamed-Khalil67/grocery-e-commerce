import { Component, computed, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CartLine } from '../../../cart/models/cart.interface';

/**
 * Read-only recap of the cart beside the checkout form: the rows, subtotal, shipping and total,
 * plus the "Place Order" button. It owns no data and calls no API.
 *
 *   <app-order-summary [lines]="data.products" [total]="data.totalCartPrice" [busy]="placing()" />
 *
 * The button only EMITS `placeOrder`; the checkout page then asks the shipping form to submit itself.
 */
@Component({
  imports: [DecimalPipe],
  selector: 'app-order-summary',
  styleUrl: './order-summary.component.css',
  templateUrl: './order-summary.component.html',
})
export class OrderSummaryComponent {
  readonly lines = input.required<readonly CartLine[]>();
  readonly total = input.required<number>();
  /** true while the order request is running: the button is disabled so it cannot be clicked twice. */
  readonly busy = input(false);

  /** Fired when the user clicks "Place Order". */
  readonly placeOrder = output<void>();

  /** TOTAL quantity (rows with count 5, 8, 1 → 14), the same idea as the navbar badge. */
  protected readonly itemCount = computed(() =>
    this.lines().reduce((sum, line) => sum + line.count, 0),
  );
}
