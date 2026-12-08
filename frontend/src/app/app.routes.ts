import { Routes } from '@angular/router';
import { ProductList } from './components/product-list/product-list';
import { ProductAdd } from './components/product-add/product-add';
import { ProductEdit } from './components/product-edit/product-edit';
import { ProductDetail } from './components/product-detail/product-detail';
import { CategoryList } from './components/category-list/category-list';
import { CategoryForm } from './components/category-form/category-form';
import { About } from './components/about/about';
import { NotFound } from './components/not-found/not-found';
import { unsavedChangesGuard } from './guards/unsaved-changes-guard';

export const routes: Routes = [
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: 'products', component: ProductList, title: 'Products' },
  { path: 'products/add', component: ProductAdd, title: 'Add product', canDeactivate: [unsavedChangesGuard] },
  { path: 'products/edit/:id', component: ProductEdit, title: 'Edit product', canDeactivate: [unsavedChangesGuard] },
  { path: 'products/:id', component: ProductDetail, title: 'Product details' },
  { path: 'categories', component: CategoryList, title: 'Categories' },
  { path: 'categories/add', component: CategoryForm, title: 'Add category' },
  { path: 'categories/edit/:id', component: CategoryForm, title: 'Edit category' },
  { path: 'about', component: About, title: 'About' },
  { path: '**', component: NotFound, title: 'Page not found' }
];
