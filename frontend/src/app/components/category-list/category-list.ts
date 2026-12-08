import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CategoryService } from '../../services/category';
import { Category } from '../../models/category';

@Component({
  selector: 'app-category-list',
  imports: [RouterLink],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryList implements OnInit {
  private categoryService = inject(CategoryService);

  categories = signal<Category[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.categoryService.getCategories().subscribe({
      next: data => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      }
    });
  }

  deleteCategory(category: Category): void {
    if (confirm(`Delete the category "${category.name}"?`)) {
      this.error.set('');
      this.categoryService.deleteCategory(category.id).subscribe({
        next: () => this.loadCategories(),

        error: (err: HttpErrorResponse) => this.error.set(err.error?.message ?? 'Could not delete the category.')
      });
    }
  }
}
