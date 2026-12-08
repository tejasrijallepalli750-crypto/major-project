import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAuthorizedView,
  getPathForView,
  getPostLoginView,
  getPostLogoutView,
  resolveAppRoute,
} from './appRouting';

test('the root route displays the existing login page', () => {
  assert.deepEqual(resolveAppRoute('/'), { view: 'login' });
  assert.deepEqual(resolveAppRoute('/login'), { view: 'login' });
});

test('unauthenticated visitors are redirected away from protected shopping and admin views', () => {
  for (const pathname of [
    '/shop',
    '/catalog',
    '/products/item-1',
    '/cart',
    '/wishlist',
    '/checkout',
    '/order-confirmation',
    '/orders',
    '/profile',
    '/admin',
  ]) {
    const route = resolveAppRoute(pathname);
    assert.equal(getAuthorizedView(route.view, null), 'login', pathname);
  }
});

test('customer and administrator login use their role-specific destinations', () => {
  assert.equal(getPostLoginView('customer'), 'home');
  assert.equal(getPathForView(getPostLoginView('customer')), '/shop');
  assert.equal(getPostLoginView('admin'), 'admin');
  assert.equal(getPathForView(getPostLoginView('admin')), '/admin');
});

test('customer sessions cannot access the admin dashboard', () => {
  assert.equal(getAuthorizedView('admin', 'customer'), 'home');
  assert.equal(getAuthorizedView('admin', 'admin'), 'admin');
});

test('logout returns to login and protected views remain unavailable', () => {
  const destination = getPostLogoutView();
  assert.equal(destination, 'login');
  assert.equal(getPathForView(destination), '/login');
  assert.equal(getAuthorizedView('orders', null), destination);
});
