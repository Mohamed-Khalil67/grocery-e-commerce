import { Component, ElementRef, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { ShippingAddress } from '../../../orders/models/order.interface';

/**
 * Where to deliver: city, street address, phone.
 * It never calls the API: when the form is submitted and every rule passes, it EMITS the address
 * and the checkout page decides what to do with it (cash order or online payment).
 *
 *   <app-shipping-form (submitted)="onAddress($event)" />
 *
 * A parent that holds this component (viewChild) can call `submit()`: it runs the same path as pressing
 * Enter in a field (validation, then the `submitted` event).
 */
@Component({
  imports: [FormField, FormRoot],
  selector: 'app-shipping-form',
  styleUrl: './shipping-form.component.css',
  templateUrl: './shipping-form.component.html',
})
export class ShippingFormComponent {
  /** The valid address, emitted when the form is submitted. */
  readonly submitted = output<ShippingAddress>();

  private readonly formEl = viewChild.required<ElementRef<HTMLFormElement>>('f');

  /** Submit from outside. requestSubmit() fires a real `submit` event, so [formRoot] validates first. */
  submit(): void {
    this.formEl().nativeElement.requestSubmit();
  }

  protected readonly model = signal({ city: '', details: '', phone: '' });

  protected readonly shippingForm = form(
    this.model,
    (path) => {
      required(path.city, { message: 'Please enter your city' });
      required(path.details, { message: 'Please enter your street address' });

      required(path.phone, { message: 'Please enter your phone number' });
      pattern(path.phone, /^01[0125]\d{8}$/, { message: 'Enter a valid Egyptian mobile number' });
    },
    {
      // [formRoot] calls this only if every rule passes (after marking all fields as touched)
      submission: {
        action: async () => this.submitted.emit({ ...this.model() }),
      },
    },
  );
}
