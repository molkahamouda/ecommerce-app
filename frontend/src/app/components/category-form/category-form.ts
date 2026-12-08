import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-category-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css'
})
export class CategoryForm implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  categoryId: number | null = null;
  loaded = signal(true);
  error = signal('');

  categoryForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['']
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.categoryId = Number(id);
      this.loaded.set(false);
      this.categoryService.getCategoryById(this.categoryId).subscribe({
        next: category => {
          this.categoryForm.patchValue(category);
          this.loaded.set(true);
        },
        error: () => this.router.navigate(['/categories'])
      });
    }
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) return;
    const value = this.categoryForm.getRawValue();
    const request$ = this.categoryId
      ? this.categoryService.updateCategory(this.categoryId, value)
      : this.categoryService.addCategory(value);
    request$.subscribe({
      next: () => this.router.navigate(['/categories']),
      error: (err: HttpErrorResponse) => this.error.set(err.error?.message ?? 'Could not save the category.')
    });
  }
}
