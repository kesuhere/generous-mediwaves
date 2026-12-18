import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Plus, Minus, Trash2, ArrowLeft, Heart, Shield, Truck, RotateCcw, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, cn } from '../utils/helpers';
import { Loading } from '../components/Loading';
import toast from 'react-hot-toast';

export default function Cart() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, getSubtotal, clearCart, hasPrescriptionItems } = useCart();
  const [updating, setUpdating] = useState(null);

  const subtotal = getSubtotal();
  const tax = subtotal * 0.18;
  const shipping = subtotal >= 500 ? 0 : 50;
  const total = subtotal + tax + shipping;
  const savings = items.reduce((sum, item) => {
    if (item.original_price && item.original_price > item.price) {
      return sum + (item.original_price - item.price) * item.quantity;
    }
    return sum;
  }, 0);

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdating(productId);
    // Simulate API call
    setTimeout(() => {
      updateQuantity(productId, newQuantity);
      setUpdating(null);
    }, 200);
  };

  const handleRemove = (productId, name) => {
    removeItem(productId);
    toast.success(`${name} removed from cart`);
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      clearCart();
      toast.success('Cart cleared');
    }
  };

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any products yet.</p>
            <Link to="/shop" className="btn btn-primary btn-lg" style={{ marginTop: '24px' }}>
              <ArrowLeft size={20} style={{ marginRight: '8px' }} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 style={{ fontSize: '2rem', marginBottom: '32px' }}>Shopping Cart</h1>

        <div className="cart-layout">
          {/* Cart Items */}
          <div>
            <div className="cart-items">
              {items.map((item) => (
                <article key={item.product_id} className="cart-item">
                  <Link to={`/product/${item.product_id}`} className="cart-item-image" aria-label={`${item.name} - ${formatCurrency(item.price)}`}>
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.name} loading="lazy" />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="16" />
                          <line x1="8" y1="12" x2="16" y2="12" />
                        </svg>
                      </div>
                    )}
                  </Link>

                  <div className="cart-item-details">
                    <Link to={`/product/${item.product_id}`} className="cart-item-name" style={{ textDecoration: 'none', color: 'inherit' }}>
                      {item.name}
                    </Link>
                    <div className="cart-item-meta">
                      {item.requires_prescription && (
                        <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          Rx Required
                        </span>
                      )}
                      {item.original_price && item.original_price > item.price && (
                        <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>
                          {Math.round(((item.original_price - item.price) / item.original_price) * 100)}% OFF
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="cart-item-price">
                    {formatCurrency(item.price)}
                    {item.original_price && item.original_price > item.price && (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '8px' }}>
                        {formatCurrency(item.original_price)}
                      </span>
                    )}
                  </div>

                  <div className="cart-item-quantity">
                    <button
                      className="quantity-btn"
                      onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updating === item.product_id}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={18} />
                    </button>
                    <span style={{ minWidth: '40px', textAlign: 'center', fontWeight: 500 }}>{item.quantity}</span>
                    <button
                      className="quantity-btn"
                      onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                      disabled={updating === item.product_id}
                      aria-label="Increase quantity"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className="cart-item-actions">
                    <Link to={`/product/${item.product_id}`} className="btn btn-ghost btn-sm">
                      <Heart size={16} style={{ marginRight: '6px' }} />
                      Save for Later
                    </Link>
                    <button
                      className="btn btn-ghost btn-sm btn-danger"
                      onClick={() => handleRemove(item.product_id, item.name)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={16} style={{ marginRight: '6px' }} />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {items.length > 1 && (
              <button className="btn btn-ghost" onClick={handleClearCart} style={{ marginTop: '16px' }}>
                <Trash2 size={18} style={{ marginRight: '8px' }} />
                Clear Cart
              </button>
            )}

            {/* Trust Indicators */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-light)' }}>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Shield size={20} style={{ color: 'var(--primary)' }} />
                <span>100% Genuine Products</span>
              </div>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Truck size={20} style={{ color: 'var(--primary)' }} />
                <span>Free shipping on orders over ₹500</span>
              </div>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <RotateCcw size={20} style={{ color: 'var(--primary)' }} />
                <span>Easy Returns</span>
              </div>
            </div>
          </div>

          {/* Cart Summary */}
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            
            <div className="summary-row">
              <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            
            {savings > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Savings</span>
                <span>-{formatCurrency(savings)}</span>
              </div>
            )}
            
            <div className="summary-row">
              <span>Estimated Tax (18% GST)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping</span>
              <span>
                {shipping === 0 ? (
                  <span className="highlight">FREE</span>
                ) : (
                  <>
                    {formatCurrency(shipping)}
                    {subtotal < 500 && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                        (Free over ₹500)
                      </span>
                    )}
                  </>
                )}
              </span>
            </div>
            
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

            {subtotal < 500 && (
              <div style={{ 
                background: 'var(--warning-light)', 
                border: '1px solid #FFECB3', 
                borderRadius: 'var(--radius)', 
                padding: '12px', 
                marginTop: '16px',
                fontSize: '0.85rem',
                color: 'var(--warning)'
              }}>
                <div className="flex-center gap-2">
                  <AlertCircle size={16} />
                  <span>Add {formatCurrency(500 - subtotal)} more for FREE shipping!</span>
                </div>
              </div>
            )}

            {hasPrescriptionItems() && (
              <div style={{ 
                background: 'var(--error-light)', 
                border: '1px solid #FFCDD2', 
                borderRadius: 'var(--radius)', 
                padding: '12px', 
                marginTop: '16px',
                fontSize: '0.85rem',
                color: 'var(--error)'
              }}>
                <div className="flex-center gap-2">
                  <AlertCircle size={16} />
                  <span>Prescription items require valid prescription upload</span>
                </div>
              </div>
            )}

            <Link to="/checkout" className="btn btn-primary checkout-btn checkout-btn">
              Proceed to Checkout
            </Link>

            <Link to="/shop" className="continue-shopping">
              <ArrowLeft size={16} style={{ marginRight: '6px' }} />
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}