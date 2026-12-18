import { useState, useEffect } from 'react';
import { useParams, Outlet, Link, useNavigate } from 'react-router-dom';
import { User, Package, Heart, MapPin, CreditCard, Settings, LogOut, Bell, Shield, Edit2, Plus, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, cn } from '../utils/helpers';

const accountSections = [
  { id: 'dashboard', label: 'Dashboard', icon: User },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'settings', label: 'Account Settings', icon: Settings }
];

export default function Account() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const params = useParams();
  const [activeSection, setActiveSection] = useState(params.section || 'dashboard');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Sync with URL
  useEffect(() => {
    if (params.section) {
      setActiveSection(params.section);
    }
  }, [params.section]);

  const navigateToSection = (section) => {
    setActiveSection(section);
    navigate(`/account/${section}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="account-page">
      <div className="container">
        <div className="account-layout">
          {/* Sidebar */}
          <aside className="account-sidebar">
            <div className="account-user">
              <div className="account-avatar">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="account-name">{user?.name || 'User'}</div>
              <div className="account-email">{user?.email}</div>
            </div>

            <nav className="account-nav" aria-label="Account navigation">
              {accountSections.map(section => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <div key={section.id} className="account-nav-item">
                    <button
                      className={cn('account-nav-link', isActive && 'active')}
                      onClick={() => navigateToSection(section.id)}
                    >
                      <Icon size={20} />
                      <span>{section.label}</span>
                      {isActive && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
                    </button>
                  </div>
                );
              })}
            </nav>

            <div className="account-sidebar-footer">
              <div className="account-user-info">
                <div className="account-user-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
                <div className="account-user-details">
                  <div className="account-user-name">{user?.name}</div>
                  <div className="account-user-role">Customer</div>
                </div>
              </div>
              <button className="btn btn-outline btn-block" onClick={handleLogout}>
                <LogOut size={18} style={{ marginRight: '8px' }} />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Content */}
          <div className="account-content">
            {/* Dashboard */}
            <section id="dashboard" className={cn('account-section', activeSection === 'dashboard' && 'active')}>
              <h2>Dashboard</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Welcome back, {user?.name?.split(' ')[0] || 'there'}! Here's an overview of your account.</p>
              
              <div className="grid grid-4" style={{ gap: '24px', marginBottom: '40px' }}>
                <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ 
                    width: '56px', 
                    height: '56px', 
                    borderRadius: 'var(--radius)', 
                    background: 'rgba(0, 109, 119, 0.1)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    margin: '0 auto 16px',
                    color: 'var(--primary)'
                  }}>
                    <Package size={24} />
                  </div>
                  <div className="stat-value" style={{ fontSize: '2rem' }}>{orders.length || 0}</div>
                  <div className="stat-label">Total Orders</div>
                </div>
                <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ 
                    width: '56px', 
                    height: '56px', 
                    borderRadius: 'var(--radius)', 
                    background: 'rgba(131, 197, 190, 0.2)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    margin: '0 auto 16px',
                    color: 'var(--primary-dark)'
                  }}>
                    <Heart size={24} />
                  </div>
                  <div className="stat-value" style={{ fontSize: '2rem' }}>{wishlist.length || 0}</div>
                  <div className="stat-label">Wishlist Items</div>
                </div>
                <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ 
                    width: '56px', 
                    height: '56px', 
                    borderRadius: 'var(--radius)', 
                    background: 'rgba(226, 149, 120, 0.15)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    margin: '0 auto 16px',
                    color: '#B85C38'
                  }}>
                    <MapPin size={24} />
                  </div>
                  <div className="stat-value" style={{ fontSize: '2rem' }}>{addresses.length || 0}</div>
                  <div className="stat-label">Saved Addresses</div>
                </div>
                <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ 
                    width: '56px', 
                    height: '56px', 
                    borderRadius: 'var(--radius)', 
                    background: 'rgba(46, 125, 50, 0.1)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    margin: '0 auto 16px',
                    color: 'var(--success)'
                  }}>
                    <Shield size={24} />
                  </div>
                  <div className="stat-value" style={{ fontSize: '2rem' }}>Active</div>
                  <div className="stat-label">Account Status</div>
                </div>
              </div>

              <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Quick Actions</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                  <Link to="/shop" className="btn btn-primary">
                    <Plus size={18} style={{ marginRight: '8px' }} />
                    Shop Medicines
                  </Link>
                  <Link to="/cart" className="btn btn-outline">
                    <Package size={18} style={{ marginRight: '8px' }} />
                    View Cart
                  </Link>
                  <button className="btn btn-outline" onClick={() => navigateToSection('addresses')}>
                    <Plus size={18} style={{ marginRight: '8px' }} />
                    Add Address
                  </button>
                  <button className="btn btn-outline" onClick={() => navigateToSection('settings')}>
                    <Settings size={18} style={{ marginRight: '8px' }} />
                    Update Profile
                  </button>
                </div>
              </div>
            </section>

            {/* Orders */}
            <section id="orders" className={cn('account-section', activeSection === 'orders' && 'active')}>
              <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                <h2>My Orders</h2>
                <Link to="/shop" className="btn btn-primary">
                  <Plus size={18} style={{ marginRight: '8px' }} />
                  Order Again
                </Link>
              </div>

              {loadingOrders ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="card" style={{ padding: '24px' }}>
                      <Loading.Skeleton style={{ height: '20px', width: '30%', marginBottom: '16px' }} />
                      <Loading.Skeleton style={{ height: '16px', width: '50%' }} />
                    </div>
                  ))}
                </div>
              ) : orders.length > 0 ? (
                <div className="order-history">
                  {orders.map(order => (
                    <div key={order.id} className="order-card">
                      <div className="order-card-header">
                        <div className="order-info">
                          <div className="order-id">Order #{order.id.slice(0, 8).toUpperCase()}</div>
                          <div className="order-date">{formatDateTime(order.created_at)}</div>
                        </div>
                        <div className="order-status">
                          <span className={cn('status-badge', `status-${order.status}`)}>{order.status}</span>
                          <span className="order-total">{formatCurrency(order.total)}</span>
                        </div>
                      </div>
                      <div className="order-card-body">
                        <div className="order-items-preview">
                          {order.items?.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="order-item-mini" style={{ background: 'var(--border-light)' }} />
                          ))}
                          {order.items && order.items.length > 3 && (
                            <div className="order-item-mini" style={{ background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              +{order.items.length - 3}
                            </div>
                          )}
                        </div>
                        <div className="order-actions">
                          <Link to={`/order/${order.id}`} className="btn btn-outline btn-sm">View Details</Link>
                          <button className="btn btn-primary btn-sm">Reorder</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-cart" style={{ textAlign: 'center', padding: '80px 20px' }}>
                  <Package className="empty-cart-icon" size={48} />
                  <h2>No orders yet</h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    When you place orders, they'll appear here.
                  </p>
                  <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
                </div>
              )}
            </section>

            {/* Addresses */}
            <section id="addresses" className={cn('account-section', activeSection === 'addresses' && 'active')}>
              <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                <h2>Saved Addresses</h2>
                <button className="btn btn-primary" onClick={() => { setEditingAddress(null); setShowAddressForm(true); }}>
                  <Plus size={18} style={{ marginRight: '8px' }} />
                  Add New Address
                </button>
              </div>

              {addresses.length > 0 ? (
                <div className="address-list">
                  {addresses.map((address, index) => (
                    <div key={address.id || index} className={cn('address-card', address.isDefault && 'default')}>
                      <div className="address-header">
                        <div className="address-name">
                          {address.name}
                          {address.isDefault && <span className="default-badge">Default</span>}
                        </div>
                        <div className="address-actions">
                          <button className="action-btn" onClick={() => { setEditingAddress(address); setShowAddressForm(true); }} aria-label="Edit address">
                            <Edit2 size={18} />
                          </button>
                          <button className="action-btn delete" onClick={() => { /* delete address */ }} aria-label="Delete address">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      <div className="address-details">
                        <p>{address.phone}</p>
                        <p>{address.address}{address.landmark && `, ${address.landmark}`}</p>
                        <p>{address.city}, {address.state} - {address.pincode}</p>
                      </div>
                      <div className="address-actions">
                        {!address.isDefault && (
                          <button className="btn btn-outline btn-sm">Set as Default</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-cart" style={{ textAlign: 'center', padding: '80px 20px' }}>
                  <MapPin className="empty-cart-icon" size={48} />
                  <h2>No saved addresses</h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Save addresses for faster checkout.
                  </p>
                  <button className="btn btn-primary" onClick={() => { setEditingAddress(null); setShowAddressForm(true); }}>
                    <Plus size={18} style={{ marginRight: '8px' }} />
                    Add Your First Address
                  </button>
                </div>
              )}

              {/* Address Form Modal */}
              {(showAddressForm || editingAddress) && (
                <div className="modal-overlay" onClick={() => { setShowAddressForm(false); setEditingAddress(null); }} role="dialog" aria-modal="true" aria-labelledby="address-form-title">
                  <div className="modal" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3 id="address-form-title" className="modal-title">{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
                      <button className="modal-close" onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}>
                        <X size={24} />
                      </button>
                    </div>
                    <form className="modal-body" onSubmit={(e) => { e.preventDefault(); setShowAddressForm(false); setEditingAddress(null); toast.success('Address saved!'); }}>
                      <div className="form-grid" style={{ padding: '0 24px 24px' }}>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                          <label className="form-label">Full Name *</label>
                          <input type="text" className="form-input" defaultValue={editingAddress?.name || ''} required />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                          <label className="form-label">Phone Number *</label>
                          <input type="tel" className="form-input" defaultValue={editingAddress?.phone || ''} required />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                          <label className="form-label">Address *</label>
                          <textarea className="form-textarea" defaultValue={editingAddress?.address || ''} rows={2} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Landmark</label>
                          <input type="text" className="form-input" defaultValue={editingAddress?.landmark || ''} placeholder="Optional" />
                        </div>
                        <div className="form-group">
                          <label className="form-label">City *</label>
                          <input type="text" className="form-input" defaultValue={editingAddress?.city || ''} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">State *</label>
                          <input type="text" className="form-input" defaultValue={editingAddress?.state || ''} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">PIN Code *</label>
                          <input type="text" className="form-input" defaultValue={editingAddress?.pincode || ''} maxLength={6} pattern="[0-9]{6}" required />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                          <label className="checkbox-group">
                            <input type="checkbox" defaultChecked={editingAddress?.isDefault || false} />
                            <span>Set as default address</span>
                          </label>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save Address</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </section>

            {/* Wishlist */}
            <section id="wishlist" className={cn('account-section', activeSection === 'wishlist' && 'active')}>
              <h2>My Wishlist</h2>
              {wishlist.length > 0 ? (
                <div className="wishlist-grid">
                  {wishlist.map(item => (
                    <article key={item.id} className="product-card">
                      <div className="product-image" style={{ aspectRatio: '1' }}>
                        {item.thumbnail ? (
                          <img src={item.thumbnail} alt={item.name} loading="lazy" />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                            <Heart size={48} style={{ color: 'var(--text-muted)' }} />
                          </div>
                        )}
                      </div>
                      <div className="product-info">
                        <p className="product-category">{item.category_name || 'General'}</p>
                        <Link to={`/product/${item.slug}`} className="product-name" style={{ textDecoration: 'none', color: 'inherit' }}>
                          {item.name}
                        </Link>
                        <div className="product-price">
                          <span className="current-price">{formatCurrency(item.price)}</span>
                        </div>
                        <div className="product-actions">
                          <button className="btn btn-primary btn-sm">Add to Cart</button>
                          <button className="btn btn-ghost btn-sm btn-danger"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="wishlist-empty">
                  <Heart size={64} style={{ color: 'var(--border)', marginBottom: '16px' }} />
                  <h2>Your wishlist is empty</h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Save items you love for later.
                  </p>
                  <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
                </div>
              )}
            </section>

            {/* Settings */}
            <section id="settings" className={cn('account-section', activeSection === 'settings' && 'active')}>
              <h2>Account Settings</h2>
              
              <div className="card" style={{ padding: '32px', maxWidth: '600px' }}>
                <h3 style={{ marginBottom: '24px' }}>Profile Information</h3>
                <form>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-input" defaultValue={user?.name || ''} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-input" defaultValue={user?.email || ''} disabled />
                      <p className="form-help">Email cannot be changed. Contact support for changes.</p>
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Phone Number</label>
                      <input type="tel" className="form-input" placeholder="+91 98765 43210" />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Save Changes</button>
                  </div>
                </form>
              </div>

              <div className="card" style={{ padding: '32px', maxWidth: '600px', marginTop: '24px' }}>
                <h3 style={{ marginBottom: '24px', color: 'var(--error)' }}>Danger Zone</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="btn btn-danger">Delete Account</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}