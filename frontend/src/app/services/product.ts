import { Service, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';
import { Product } from '../models/product';
import { API_URL } from '../api.config';

export function toReadableError(err: HttpErrorResponse): Error {
  console.error('API request failed', err);
  if (err.status === 0) {
    return new Error('Cannot reach the API. Is the backend running on port 3000?');
  }
  return new Error(err.error?.message ?? `Request failed with status ${err.status}`);
}

@Service()
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/products`;

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      retry(1),
      catchError(err => throwError(() => toReadableError(err)))
    );
  }

  searchProducts(term: string): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl, { params: { search: term } });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  addProduct(product: Omit<Product, 'id'>): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
