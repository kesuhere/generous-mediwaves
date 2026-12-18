import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useSettings } from './context/SettingsContext';
import Layout from './components/Layout';
import AdminLayout from './admin/AdminLayout';
import Loading from './components/Loading';

// Public pages
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const PageView = lazy(() => import('./pages/PageView'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

// Account pages (protected)
const Account = lazy(() => import('./pages/Account'));

// Admin pages (protected)
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/Dashboard'));
const AdminProducts = lazy(() => import('./admin/Products'));
const AdminProductForm = lazy(() => import('./admin/ProductForm'));
const AdminCategories = lazy(() => import('./admin/Categories'));
const AdminOrders = lazy(() => import('./admin/Orders'));
const AdminPages = lazy(() => import('./admin/Pages'));
const AdminSettings = lazy(() => import('./admin/Settings'));

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <Loading fullscreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loading fullscreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const { getSetting, getColor } = useSettings();

  // Apply dynamic theme colors
  const style = {
    '--primary': getColor('primary_color', '#006D77'),
    '--primary-light': getColor('primary_color', '#006D77'),
    '--primary-dark': getColor('primary_color', '#006D77'),
    '--secondary': getColor('secondary_color', '#83C5BE'),
    '--accent': getColor('accent_color', '#E29578'),
    '--background': getColor('background_color', '#F4F4F4'),
    '--text-primary': getColor('text_color', '#2C2C2C')
  };

  return (
    <div style={style}>
      <Suspense fallback={<Loading fullscreen />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="product/:slug" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success/:id" element={<OrderSuccess />} />
            <Route path="page/:slug" element={<PageView />} />
            <Route path="login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
            
            {/* Protected User Routes */}
            <Route path="account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
            <Route path="account/*" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="login" element={<AdminLogin />} />
            <Route
              path="dashboard"
              element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>}
            />
            <Route
              path="products"
              element={<ProtectedRoute adminOnly><AdminProducts /></ProtectedRoute>}
            />
            <Route
              path="products/new"
              element={<ProtectedRoute adminOnly><AdminProductForm /></ProtectedRoute>}
            />
            <Route
              path="products/edit/:id"
              element={<ProtectedRoute adminOnly><AdminProductForm /></ProtectedRoute>}
            />
            <Route
              path="categories"
              element={<ProtectedRoute adminOnly><AdminCategories /></ProtectedRoute>}
            />
            <Route
              path="orders"
              element={<ProtectedRoute adminOnly><AdminOrders /></ProtectedRoute>}
            />
            <Route
              path="pages"
              element={<ProtectedRoute adminOnly><AdminPages /></ProtectedRoute>}
            />
            <Route
              path="settings"
              element={<ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>}
            />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;