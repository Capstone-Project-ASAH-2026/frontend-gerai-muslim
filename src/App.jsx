import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CustomerAuthProvider } from './context/CustomerAuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import StorefrontLayout from './components/layout/StorefrontLayout.jsx';
import AdminRouteGuard from './components/layout/AdminRouteGuard.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import HomePage from './pages/storefront/HomePage.jsx';
import CatalogPage from './pages/storefront/CatalogPage.jsx';
import ProductDetailPage from './pages/storefront/ProductDetailPage.jsx';
import CartPage from './pages/storefront/CartPage.jsx';
import CheckoutPage from './pages/storefront/CheckoutPage.jsx';
import OrderStatusPage from './pages/storefront/OrderStatusPage.jsx';
import LoginPage from './pages/storefront/LoginPage.jsx';
import RegisterPage from './pages/storefront/RegisterPage.jsx';
import AccountPage from './pages/storefront/AccountPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminProductsPage from './pages/admin/AdminProductsPage.jsx';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage.jsx';
import AdminBannersPage from './pages/admin/AdminBannersPage.jsx';
import AdminOrdersPage from './pages/admin/AdminOrdersPage.jsx';
import EmptyState from './components/common/EmptyState.jsx';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <EmptyState
        title="Halaman tidak ditemukan (404)"
        description="Alamat yang Anda tuju tidak tersedia di Gerai Muslim."
        action={
          <Link
            to="/"
            className="rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover"
          >
            Kembali ke Beranda
          </Link>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CustomerAuthProvider>
          <CartProvider>
            <Routes>
              {/* Storefront Publik */}
              <Route element={<StorefrontLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/track-order" element={<OrderStatusPage />} />
                <Route path="/order/:orderCode" element={<OrderStatusPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Login Admin (akses langsung via URL /admin atau /admin/login) */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Dashboard Admin Terproteksi JWT */}
              <Route element={<AdminRouteGuard />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="banners" element={<AdminBannersPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                </Route>
              </Route>
            </Routes>
          </CartProvider>
        </CustomerAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
