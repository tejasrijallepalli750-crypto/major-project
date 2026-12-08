export type AppView =
  | 'home'
  | 'catalog'
  | 'abo-sample'
  | 'product-detail'
  | 'cart'
  | 'wishlist'
  | 'checkout'
  | 'order-confirmation'
  | 'orders'
  | 'login'
  | 'register'
  | 'profile'
  | 'admin';

export type AppRole = 'customer' | 'admin';

export interface AppRoute {
  view: AppView;
  productId?: string;
}

const viewPaths: Record<Exclude<AppView, 'product-detail'>, string> = {
  home: '/shop',
  catalog: '/catalog',
  'abo-sample': '/abo-sample',
  cart: '/cart',
  wishlist: '/wishlist',
  checkout: '/checkout',
  'order-confirmation': '/order-confirmation',
  orders: '/orders',
  login: '/login',
  register: '/register',
  profile: '/profile',
  admin: '/admin',
};

const knownViews = new Set<AppView>([
  'home',
  'catalog',
  'abo-sample',
  'product-detail',
  'cart',
  'wishlist',
  'checkout',
  'order-confirmation',
  'orders',
  'login',
  'register',
  'profile',
  'admin',
]);

export const isAppView = (view: string): view is AppView => knownViews.has(view as AppView);

export const resolveAppRoute = (pathname: string): AppRoute => {
  if (pathname === '/' || pathname === '/login') return { view: 'login' };
  if (pathname === '/home') return { view: 'home' };

  const productMatch = pathname.match(/^\/products\/([^/]+)$/);
  if (productMatch) {
    try {
      return { view: 'product-detail', productId: decodeURIComponent(productMatch[1]) };
    } catch {
      return { view: 'login' };
    }
  }

  const matchingView = Object.entries(viewPaths).find(([, path]) => path === pathname)?.[0];
  return matchingView ? { view: matchingView as AppView } : { view: 'login' };
};

export const getPathForView = (view: AppView, param?: string): string => {
  if (view === 'product-detail' && param) return `/products/${encodeURIComponent(param)}`;
  if (view === 'product-detail') return '/catalog';
  return viewPaths[view];
};

export const getAuthorizedView = (view: AppView, role: AppRole | null): AppView => {
  if (view === 'login' || view === 'register') return view;
  if (!role) return 'login';
  if (view === 'admin' && role !== 'admin') return 'home';
  return view;
};

export const getPostLoginView = (role: AppRole): AppView => role === 'admin' ? 'admin' : 'home';

export const getPostLogoutView = (): AppView => 'login';
