import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product';
import { Product } from '../models/product';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;
  const url = 'http://localhost:3000/api/products';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getProducts() envoie GET /api/products', () => {
    const data: Product[] = [{ id: 1, name: 'Laptop Pro', price: 1200, description: '', category: 'Computers' }];
    service.getProducts().subscribe(products => expect(products).toEqual(data));
    const req = http.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(data);
  });

  it('addProduct() envoie POST avec le corps JSON', () => {
    const body = { name: 'USB-C Hub', price: 39.9, description: '7-in-1 hub', category: 'Accessories' };
    service.addProduct(body).subscribe();
    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({ id: 4, ...body });
  });

  it('deleteProduct(3) envoie DELETE /api/products/3', () => {
    service.deleteProduct(3).subscribe();
    const req = http.expectOne(`${url}/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('searchProducts() ajoute le paramètre ?search=', () => {
    service.searchProducts('mouse').subscribe();
    const req = http.expectOne(r => r.url === url && r.params.get('search') === 'mouse');
    req.flush([]);
  });
});
