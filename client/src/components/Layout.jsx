import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X, Search, ShoppingCart, User, Heart, Truck, Shield, RotateCcw, Phone, Mail, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, cn } from '../utils/helpers';

function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const { getSetting, getColor } = useSettings();
  const { items, getItemCount } = useCart();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setSticky(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const itemCount = getItemCount();
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <header className={cn('header', sticky && 'header-sticky')}>
      <div className="header-top">
        <div className="container header-top-content">
          <div className="header-top-links">
            <span className="flex-center gap-2">
              <Phone size={14} />
              <a href={`tel:${getSetting('contact_phone', '+91 1800-123-4567')}`}>{getSetting('contact_phone', '+91 1800-123-4567')}</a>
            </span>
            <span className="flex-center gap-2">
              <Mail size={14} />
              <a href={`mailto:${getSetting('contact_email', 'support@generousmediwaves.com')}`}>{getSetting('contact_email', 'support@generousmediwaves.com')}</a>
            </span>
          </div>
          <div className="header-top-links">
            <Link href="/page/shipping" className="flex-center gap-2">
              <Truck size={14} />
              <span>Free shipping on orders over {getSetting('currency_symbol', '₹')}{getSetting('free_shipping_threshold', '500')}</span>
            </Link>
            <Link href="/page/returns" className="flex-center gap-2">
              <RotateCcw size={14} />
              <span>Easy Returns</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="header-main">
        <div className="container header-main-content">
          <Link to="/" className="logo" aria-label="Generous Mediwaves Home">
            <img 
              src={getSetting('site_logo', '/logo.webp')} 
              alt="Generous Mediwaves Logo" 
              className="logo-img"
              onError={(e) => { e.target.src = '/logo.webp'; }}
            />
            <div className="logo-text">
              <span className="logo-name">{getSetting('site_name', 'Generous Mediwaves')}</span>
              <span className="logo-tagline">{getSetting('site_tagline', 'Your Trusted Pharmacy Partner')}</span>
            </div>
          </Link>

          <div className="search-box">
            <form onSubmit={(e) => { e.preventDefault(); if (searchQuery.trim()) window.location.href = `/shop?q=${encodeURIComponent(searchQuery)}`; }}>
              <input
                type="search"
                className="search-input"
                placeholder="Search medicines, wellness products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
              <button type="submit" className="search-btn">Search</button>
            </form>
          </div>

          <div className="header-actions">
            <Link to="/page/track-order" className="icon-btn" title="Track Order">
              <Truck size={20} />
            </Link>
            
            <Link to="/wishlist" className="icon-btn" title="Wishlist">
              <Heart size={20} />
            </Link>

            {isAuthenticated ? (
              <Link to="/account" className="icon-btn" title="My Account">
                <User size={20} />
              </Link>
            ) : (
              <Link to="/login" className="icon-btn" title="Login / Register">
                <User size={20} />
              </Link>
            )}

            <Link to="/cart" className="icon-btn" title="Shopping Cart">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="badge-count">{itemCount > 99 ? '99+' : itemCount}</span>
              )}
            </Link>

            <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle Menu">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <nav className={cn('nav-menu', mobileMenuOpen && 'open')} role="navigation" aria-label="Main Navigation">
        <div className="container">
          <Link to="/shop" className={cn('nav-link', location.pathname === '/shop' && 'active')}>
            Shop All
          </Link>
          <Link to="/shop?category=prescription-medicines" className={cn('nav-link', location.pathname.includes('prescription') && 'active')}>
            Prescription Medicines
          </Link>
          <Link to="/shop?category=over-the-counter" className={cn('nav-link', location.pathname.includes('over-the-counter') && 'active')}>
            Over the Counter
          </Link>
          <Link to="/shop?category=health-wellness" className={cn('nav-link', location.pathname.includes('health-wellness') && 'active')}>
            Health & Wellness
          </Link>
          <Link to="/shop?category=personal-care" className={cn('nav-link', location.pathname.includes('personal-care') && 'active')}>
            Personal Care
          </Link>
          <Link to="/shop?category=medical-devices" className={cn('nav-link', location.pathname.includes('medical-devices') && 'active')}>
            Medical Devices
          </Link>
          <Link to="/shop?category=baby-mother-care" className={cn('nav-link', location.pathname.includes('baby-mother-care') && 'active')}>
            Baby & Mother Care
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  const { getSetting } = useSettings();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo" style={{ marginBottom: 16 }}>
              <img 
                src={getSetting('site_logo', '/logo.webp')} 
                alt="Generous Mediwaves Logo" 
                className="logo-img"
                onError={(e) => { e.target.src = '/logo.webp'; }}
              />
              <div className="logo-text">
                <span className="logo-name" style={{ color: 'white' }}>{getSetting('site_name', 'Generous Mediwaves')}</span>
                <span className="logo-tagline" style={{ color: 'var(--secondary)' }}>{getSetting('site_tagline', 'Your Trusted Pharmacy Partner')}</span>
              </div>
            </Link>
            <p>Your trusted online pharmacy for quality medicines and healthcare products. Licensed pharmacy with certified pharmacists.</p>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/page/about-us">About Us</Link></li>
              <li><Link to="/page/contact-us">Contact Us</Link></li>
              <li><Link to="/page/faq">FAQs</Link></li>
              <li><Link to="/page/shipping">Shipping Info</Link></li>
              <li><Link to="/page/returns">Returns Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Customer Care</h4>
            <ul className="footer-links">
              <li><Link to="/page/track-order">Track Order</Link></li>
              <li><Link to="/page/prescription">Upload Prescription</Link></li>
              <li><Link to="/page/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/page/terms-conditions">Terms & Conditions</Link></li>
              <li><Link to="/page/refund-policy">Refund Policy</Link></li>
              <li><Link to="/page/careers">Careers</Link></li>
            </ul>
          </div>

          <div className="footer-contact">
            <h4 className="footer-title">Contact Us</h4>
            <p><MapPin size={18} />{getSetting('contact_address', '123 Medical Plaza, Health City, HC 12345')}</p>
            <p><Phone size={18} /><a href={`tel:${getSetting('contact_phone', '+91 1800-123-4567')}`}>{getSetting('contact_phone', '+91 1800-123-4567')}</a></p>
            <p><Mail size={18} /><a href={`mailto:${getSetting('contact_email', 'support@generousmediwaves.com')}`}>{getSetting('contact_email', 'support@generousmediwaves.com')}</a></p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} {getSetting('site_name', 'Generous Mediwaves')}. All rights reserved.</p>
          <div className="footer-social">
            <a href="#" aria-label="Facebook"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
            <a href="#" aria-label="Twitter"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg></a>
            <a href="#" aria-label="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
            <a href="#" aria-label="LinkedIn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}