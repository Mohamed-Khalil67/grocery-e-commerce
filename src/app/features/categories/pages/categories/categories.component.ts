import {Component, inject, OnInit, signal} from '@angular/core';
import {PageHeaderComponent} from '../../../../shared/ui/page-header/page-header.component';
import {Product} from '../../../../core/models/product.interface';
import {Category} from '../../../../core/models/category.interface';
import {CategoryService} from '../../services/category.service';
import {rxResource} from '@angular/core/rxjs-interop';
import {CategoryCardComponent} from '../../components/category-card/category-card.component';

/** Categories (route /categories): a grid of category cards, each linking to /categories/:id. */
@Component({
  imports: [
    PageHeaderComponent,
    CategoryCardComponent
  ],
  selector: 'app-categories',
  styleUrl: './categories.component.css',
  templateUrl: './categories.component.html',
})
export class CategoriesComponent{
  private readonly categoryService = inject(CategoryService);

  // rxResource replaces the manual signal, ngOnInit, and .subscribe()
  protected readonly categories = rxResource({
    stream: () => this.categoryService.getCategories(),
  });

}

