import { Component, OnInit, effect, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category';

export type ProductFormValue = Omit<Product, 'id'>;

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);

  product = input<Product | null>(null);
  submitLabel = input('Save');
  submitClass = input('btn-success');

  saved = output<ProductFormValue>();

  categories = signal<Category[]>([]);

  productForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required],
    description: ['']
  });

  constructor() {

    effect(() => {
      const product = this.product();
      if (product) {
        this.productForm.patchValue(product);
        this.productForm.markAsPristine();
      }
    });
  }

  ngOnInit(): void {

    this.categoryService.getCategories().subscribe({
      next: categories => this.categories.set(categories),
      error: () => this.categories.set([])
    });
  }

  isDirty(): boolean {
    return this.productForm.dirty;
  }

  markAsSaved(): void {
    this.productForm.markAsPristine();
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.saved.emit(this.productForm.getRawValue());
    } else {
      this.productForm.markAllAsTouched();
    }
  }
}
