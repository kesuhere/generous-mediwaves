import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Package, Tag, ShoppingCart, FileText, Settings, LogOut, Menu, X, ChevronRight, User, Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const adminNavItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { id: 'products', label: 'Products', icon: Package, path: '/admin/products' },
  { id: 'categories', label: 'Categories', icon: Tag, path: '/admin/categories' },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, path: '/admin/orders' },
  { id: 'pages', label: 'Content Pages', icon: FileText, path: '/admin/pages' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/admin/settings' }
];

export default function AdminLayout() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const { getSetting } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated && location.pathname !== '/admin/login') {
      navigate('/admin/login', { replace: true });
    }
  }, [isAuthenticated, loading, location.pathname, navigate]);

  if (loading || !isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--background)' }}>
        <div className="Loading" style={{ textAlign: 'center' }}>
          <div className="loading-spinner" style={{ width: '40px', height: '40px', borderWidth: '3px', margin: '0 auto 16px' }} />
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/products?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={cn('admin-sidebar', sidebarOpen && 'open')}>
        <div className="admin-sidebar-header">
          <Link to="/admin/dashboard" className="admin-logo">
            <img 
              src={getSetting('site_logo', '/logo.webp')} 
              alt="Generous Mediwaves" 
              className="admin-logo-img"
              onError={(e) => { e.target.src = '/logo.webp'; }}
            />
            <span className="admin-logo-name">{getSetting('site_name', 'Generous Mediwaves')}</span>
          </Link>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <div className="admin-nav-section">
            <h4 className="admin-nav-title">Main</h4>
            <ul className="admin-nav-list">
              {adminNavItems.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || 
                  (item.path !== '/admin/dashboard' && location.pathname.startsWith(item.path));
                return (
                  <li key={item.id} className="admin-nav-item">
                    <Link 
                      to={item.path} 
                      className={cn('admin-nav-link', isActive && 'active')}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-user-avatar">{user?.name?.charAt(0).toUpperCase() || 'A'}</div>
            <div className="admin-user-details">
              <div className="admin-user-name">{user?.name || 'Admin'}</div>
              <div className="admin-user-role">Administrator</div>
            </div>
          </div>
          <button className="btn btn-outline btn-block" onClick={handleLogout}>
            <LogOut size={18} style={{ marginRight: '8px' }} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="modal-overlay" 
          onClick={() => setSidebarOpen(false)}
          style={{ background: 'transparent', zIndex: 45 }}
        />
      )}

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Header */}
        <header className="admin-header">
          <div className="admin-header-left">
            <button className="admin-menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Toggle menu">
              <Menu size={24} />
            </button>
            <h1 className="admin-page-title">
              {adminNavItems.find(item => 
                location.pathname === item.path || 
                (item.path !== '/admin/dashboard' && location.pathname.startsWith(item.path))
              )?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="admin-header-right">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="search"
                className="search-input-sm"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
            </form>
            
            <button className="icon-btn" aria-label="Notifications">
              <Bell size={20} />
            </button>
            
            <Link to="/" className="icon-btn" aria-label="View website">
              <Search size={20} />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content" role="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}