import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { WishlistPage } from './pages/WishlistPage';
import { AboSampleCatalogPage } from './pages/AboSampleCatalogPage';
import { Order } from './types';
import { useAuth } from './context/AuthContext';
import {
  AppRole,
  AppView,
  getAuthorizedView,
  getPathForView,
  isAppView,
  resolveAppRoute,
} from './utils/appRouting';

const Application: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [initialRoute] = useState(() => resolveAppRoute(window.location.pathname));
  const [currentView, setCurrentView] = useState<AppView>(initialRoute.view);
  const [selectedProductId, setSelectedProductId] = useState<string>(initialRoute.productId || '');
  const [pendingRole, setPendingRole] = useState<AppRole | null>(null);
  const [catalogCategory, setCatalogCategory] = useState('All');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const role = user?.role || pendingRole;
  const visibleView = isLoading ? null : getAuthorizedView(currentView, role);

  const handleNavigate = (view: string, param?: string, authenticatedRole?: AppRole) => {
    const requestedView = isAppView(view) ? view : 'login';
    if (authenticatedRole) setPendingRole(authenticatedRole);
    const nextView = getAuthorizedView(requestedView, role || authenticatedRole || null);
    if (requestedView === 'product-detail' && param) {
      setSelectedProductId(param);
    }
    if (requestedView === 'catalog') {
      setCatalogCategory(param || 'All');
    }
    setCurrentView(nextView);
    window.history.pushState({}, '', getPathForView(nextView, nextView === requestedView ? param : undefined));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      const route = resolveAppRoute(window.location.pathname);
      setCurrentView(route.view);
      if (route.productId) setSelectedProductId(route.productId);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (user) setPendingRole(null);
  }, [user]);

  useEffect(() => {
    if (visibleView && visibleView !== currentView) {
      setCurrentView(visibleView);
      window.history.replaceState({}, '', getPathForView(visibleView));
    }
  }, [currentView, visibleView]);

  const handleOrderSuccess = (order: Order) => {
    setConfirmedOrder(order);
    handleNavigate('order-confirmation');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf8] text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {visibleView && user && (
        <>
          <Navbar currentView={visibleView} onNavigate={handleNavigate} />

          <CartDrawer
            onCheckout={() => handleNavigate('checkout')}
            onExplore={() => handleNavigate('catalog')}
          />
        </>
      )}

      <main className="flex-1">
        {visibleView === null && <div className="min-h-screen" aria-busy="true" />}

        {visibleView === 'home' && <HomePage onNavigate={handleNavigate} />}

        {visibleView === 'catalog' && (
          <CatalogPage
            initialCategory={catalogCategory}
            onNavigate={handleNavigate}
            onSelectProduct={(id) => handleNavigate('product-detail', id)}
          />
        )}

        {visibleView === 'abo-sample' && <AboSampleCatalogPage />}

        {visibleView === 'product-detail' && (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => handleNavigate('catalog')}
            onCheckout={() => handleNavigate('checkout')}
            onSelectProduct={(id) => handleNavigate('product-detail', id)}
          />
        )}

        {visibleView === 'cart' && <CartPage onNavigate={handleNavigate} />}

        {visibleView === 'wishlist' && <WishlistPage onNavigate={handleNavigate} />}

        {visibleView === 'checkout' && (
          <CheckoutPage
            onNavigate={handleNavigate}
            onOrderSuccess={handleOrderSuccess}
          />
        )}

        {visibleView === 'order-confirmation' && confirmedOrder && (
          <OrderConfirmationPage order={confirmedOrder} onNavigate={handleNavigate} />
        )}

        {visibleView === 'orders' && <OrderHistoryPage onNavigate={handleNavigate} />}

        {visibleView === 'login' && <LoginPage onNavigate={handleNavigate} />}

        {visibleView === 'register' && <RegisterPage onNavigate={handleNavigate} />}

        {visibleView === 'profile' && <ProfilePage onNavigate={handleNavigate} />}

        {visibleView === 'admin' && <AdminDashboard onNavigate={handleNavigate} />}
      </main>

      {visibleView && user && <Footer onNavigate={handleNavigate} />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Application />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
