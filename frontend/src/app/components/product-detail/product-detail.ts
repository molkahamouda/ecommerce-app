import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit {
  private productService = inject(ProductService);

  id = input.required<string>();

  product = signal<Product | null>(null);
  notFound = signal(false);

  ngOnInit(): void {
    this.productService.getProductById(Number(this.id())).subscribe({
      next: product => this.product.set(product),
      error: () => this.notFound.set(true)
    });
  }
}
