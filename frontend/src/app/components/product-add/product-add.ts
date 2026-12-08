import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductService } from '../../services/product';
import { ProductForm, ProductFormValue } from '../product-form/product-form';
import { HasUnsavedChanges } from '../../guards/unsaved-changes-guard';

@Component({
  selector: 'app-product-add',
  imports: [ProductForm],
  templateUrl: './product-add.html',
  styleUrl: './product-add.css'
})
export class ProductAdd implements HasUnsavedChanges {
  private productService = inject(ProductService);
  private router = inject(Router);

  private form = viewChild.required(ProductForm);
  error = signal('');

  hasUnsavedChanges(): boolean {
    return this.form().isDirty();
  }

  onSave(value: ProductFormValue): void {
    this.productService.addProduct(value).subscribe({
      next: () => {
        this.form().markAsSaved();
        this.router.navigate(['/products']);
      },
      error: (err: HttpErrorResponse) => this.error.set(err.error?.message ?? 'Could not create the product.')
    });
  }
}
