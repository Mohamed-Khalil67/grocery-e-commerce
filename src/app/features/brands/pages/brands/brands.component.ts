import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/ui/pagination/pagination.component';
import { BrandCardComponent } from '../../components/brand-card/brand-card.component';
import { BrandService } from '../../services/brand.service';
import {RouterLink} from '@angular/router';

/** Brands (route /brands): a paginated grid of brand cards, each linking to /brands/:id. */
@Component({
  imports: [PageHeaderComponent, PaginationComponent, BrandCardComponent],
  selector: 'app-brands',
  styleUrl: './brands.component.css',
  templateUrl: './brands.component.html',
})
export class BrandsComponent {
  private readonly brandService = inject(BrandService);

  readonly page = input<string>();   // raw text from the URL, or undefined

  protected readonly brands = rxResource({
    params: () => Number(this.page() ?? 1),   // "2" → 2, undefined → 1
    stream: ({ params }) => this.brandService.getBrands(params),
  });
}
