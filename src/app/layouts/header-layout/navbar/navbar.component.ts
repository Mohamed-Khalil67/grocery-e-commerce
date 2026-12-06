import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { CartService } from '../../../features/cart/services/cart.service';
import { WishlistService } from '../../../features/wishlist/services/wishlist.service';
import { CategoryService } from '../../../features/categories/services/category.service';
import { rxResource } from '@angular/core/rxjs-interop';

interface NavLink {
  readonly label: string;
  readonly path: string;
}

/** One row of the account dropdown. `icon` is a Font Awesome class. */
interface AccountLink {
  readonly label: string;
  readonly path: string;
  readonly icon: string;
}

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
  host: {
    // a click anywhere closes the account dropdown (its own button stops the click, see toggleAccount)
    '(document:click)': 'closeAccount()',
    '(document:keydown.escape)': 'closeAccount()',
  },
})
export class NavbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly wishlist = inject(WishlistService);
  private readonly categoryService = inject(CategoryService);
  private readonly router = inject(Router);

  /** Mobile drawer open/closed. */
  protected readonly menuOpen = signal(false);

  /** Account dropdown (desktop, logged in) open/closed. */
  protected readonly accountOpen = signal(false);

  protected readonly links: readonly NavLink[] = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/products' },
  ];

  protected readonly accountLinks: readonly AccountLink[] = [
    { label: 'My Profile', path: '/profile', icon: 'fa-regular fa-user' },
    { label: 'My Orders', path: '/profile/orders', icon: 'fa-solid fa-box' },
    { label: 'My Wishlist', path: '/wishlist', icon: 'fa-regular fa-heart' },
    { label: 'Addresses', path: '/profile/addresses', icon: 'fa-regular fa-address-book' },
    { label: 'Settings', path: '/profile/settings', icon: 'fa-solid fa-gear' },
  ];

  /** Categories dropdown: GET /categories, loaded once. */
  protected readonly categories = rxResource({
    stream: () => this.categoryService.getCategories(),
  });

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** The button's click must NOT reach the document, or the host listener would close the dropdown right away. */
  protected toggleAccount(event: Event): void {
    event.stopPropagation();
    this.accountOpen.update((open) => !open);
  }

  protected closeAccount(): void {
    this.accountOpen.set(false);
  }

  /** Search box → /products?keyword=… (TODO(products) reads the `keyword` query param). */
  protected search(event: Event, keyword: string): void {
    event.preventDefault();
    this.closeMenu();
    this.router.navigate(['/products'], { queryParams: { keyword } });
  }

  protected signOut(): void {
    this.closeMenu();
    this.auth.signOut();
  }
}
