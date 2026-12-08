import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';
import { ProductForm, ProductFormValue } from '../product-form/product-form';
import { HasUnsavedChanges } from '../../guards/unsaved-changes-guard';

@Component({
  selector: 'app-product-edit',
  imports: [ProductForm],
  templateUrl: './product-edit.html',
  styleUrl: './product-edit.css'
})
export class ProductEdit implements OnInit, HasUnsavedChanges {
  private productService = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private form = viewChild(ProductForm);

  productId = 0;
  product = signal<Product | null>(null);
  loaded = signal(false);
  error = signal('');

  ngOnInit(): void {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getProductById(this.productId).subscribe({
      next: product => {
        this.product.set(product);
        this.loaded.set(true);
      },
      error: () => this.router.navigate(['/products'])
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form()?.isDirty() ?? false;
  }

  onSave(value: ProductFormValue): void {
    this.productService.updateProduct(this.productId, value).subscribe({
      next: () => {
        this.form()?.markAsSaved();
        this.router.navigate(['/products']);
      },
      error: (err: HttpErrorResponse) => this.error.set(err.error?.message ?? 'Could not update the product.')
    });
  }
}
