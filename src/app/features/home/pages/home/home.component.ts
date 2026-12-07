import { Component } from '@angular/core';
import { CategorySliderComponent } from '../../components/category-slider/category-slider.component';
import { FeaturedProductsComponent } from '../../components/featured-products/featured-products.component';
import { HeroSliderComponent } from '../../components/hero-slider/hero-slider.component';
import { NewsletterSectionComponent } from '../../components/newsletter-section/newsletter-section.component';
import { PromoBannersComponent } from '../../components/promo-banners/promo-banners.component';

/** Homepage: hero slider, category slider, promo banners, featured products and newsletter, in that order. */
@Component({
  imports: [
    HeroSliderComponent,
    CategorySliderComponent,
    PromoBannersComponent,
    FeaturedProductsComponent,
    NewsletterSectionComponent,
  ],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent {}
