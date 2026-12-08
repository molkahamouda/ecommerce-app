import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';

type SortOrder = 'none' | 'asc' | 'desc';

@Component({
  selector: 'app-product-list',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private router = inject(Router);

  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal('');

  count = computed(() => this.products().length);
  totalValue = computed(() => this.products().reduce((sum, p) => sum + p.price, 0));

  searchTerm = signal('');

  sortOrder = signal<SortOrder>('none');

  filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.products().filter(p => p.name.toLowerCase().includes(term));
    const order = this.sortOrder();
    if (order === 'none') return list;
    return [...list].sort((a, b) => (order === 'asc' ? a.price - b.price : b.price - a.price));
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');
    this.productService.getProducts().subscribe({
      next: data => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Cannot reach the API. Is the backend running on port 3000?');
        this.loading.set(false);
      }
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  toggleSort(): void {
    this.sortOrder.update(order => (order === 'asc' ? 'desc' : 'asc'));
  }

  editProduct(id: number): void {
    this.router.navigate(['/products/edit', id]);
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
    }
  }
}
