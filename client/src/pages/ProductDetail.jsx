import { useState, useEffect } from 'react';
import { useParams, useLoaderData, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, Truck, Shield, RotateCcw, Headphones, Pill, Package, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { productsAPI } from '../utils/api';
import { formatCurrency, cn, getInitials } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/Loading';
import toast from 'react-hot-toast';

export async function loader({ params }) {
  const product = await productsAPI.getBySlug(params.slug);
  return { product: product.data };
}

export default function ProductDetail() {
  const { product } = useLoaderData();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const images = product.images && product.images.length > 0 ? product.images : [product.thumbnail].filter(Boolean);
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0;
  const currentPrice = product.sale_price || product.price;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }

    if (product.requires_prescription) {
      toast.error('This product requires a valid prescription. Please upload your prescription first.', { duration: 5000 });
      return;
    }

    if (product.stock === 0) {
      toast.error('This product is out of stock');
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      return;
    }

    setAddingToCart(true);
    try {
      addItem(product, quantity);
      toast.success(`${product.name} added to cart!`, { 
        duration: 3000,
        icon: '🛒'
      });
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    toast.success('Added to wishlist');
  };

  return (
    <div className="product-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="breadcrumb-separator">/</span>
          <Link to="/shop">Shop</Link>
          {product.category_slug && (
            <>
              <span className="breadcrumb-separator">/</span>
              <Link to={`/shop?category=${product.category_slug}`}>{product.category_name}</Link>
            </>
          )}
          <span className="breadcrumb-separator">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        {product.requires_prescription && (
          <div className="alert alert-warning" style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px', background: '#FFF8E1', border: '1px solid #FFECB3', borderRadius: 'var(--radius)', color: '#F57F17' }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Prescription Required:</strong> This medication requires a valid doctor's prescription. Please upload your prescription before ordering.
            </div>
          </div>
        )}

        <div className="product-detail">
          {/* Product Gallery */}
          <div className="product-gallery">
            <div className="main-image">
              {images[selectedImage] ? (
                <img 
                  src={images[selectedImage]} 
                  alt={`${product.name} - Image ${selectedImage + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                  <Pill size={64} style={{ color: 'var(--text-muted)' }} />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="thumbnail-grid" role="list" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    key={index}
                    className={cn('thumbnail', selectedImage === index && 'active')}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-current={selectedImage === index ? 'true' : 'false'}
                    role="listitem"
                  >
                    <img src={image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-detail-info">
            <p className="product-category">{product.category_name || 'General'}</p>
            <h1>{product.name}</h1>

            <div className="product-meta">
              {product.manufacturer && (
                <span><Package size={16} /> {product.manufacturer}</span>
              )}
              {product.sku && (
                <span>SKU: {product.sku}</span>
              )}
              <span>
                {product.stock > 10 ? (
                  <span style={{ color: 'var(--success)' }}><CheckCircle size={16} /> In Stock ({product.stock} available)</span>
                ) : product.stock > 0 ? (
                  <span style={{ color: 'var(--warning)' }}><AlertCircle size={16} /> Only {product.stock} left in stock</span>
                ) : (
                  <span style={{ color: 'var(--error)' }}><AlertCircle size={16} /> Out of Stock</span>
                )}
              </span>
            </div>

            <div className="rating">
              <div className="rating-stars">
                {[1,2,3,4,5].map(star => (
                  <Star key={star} size={18} fill="currentColor" />
                ))}
              </div>
              <span className="rating-count">(0 reviews) | Write a review</span>
            </div>

            <div className="price-block">
              <span className="current-price">{formatCurrency(currentPrice)}</span>
              {hasDiscount && (
                <>
                  <span className="original-price">{formatCurrency(product.price)}</span>
                  <span className="discount-badge">{discountPercent}% OFF</span>
                </>
              )}
            </div>

            {product.short_description && (
              <div className="description-block" style={{ marginBottom: '24px' }}>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>{product.short_description}</p>
              </div>
            )}

            {product.dosage && (
              <div className="product-details-list" style={{ marginBottom: '24px' }}>
                <div className="detail-row">
                  <span className="detail-label"><Pill size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Dosage</span>
                  <span className="detail-value">{product.dosage}</span>
                </div>
                {product.manufacturer && (
                  <div className="detail-row">
                    <span className="detail-label"><Package size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Manufacturer</span>
                    <span className="detail-value">{product.manufacturer}</span>
                  </div>
                )}
                {product.expiry_date && (
                  <div className="detail-row">
                    <span className="detail-label">Expiry Date</span>
                    <span className="detail-value">{new Date(product.expiry_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                  </div>
                )}
              </div>
            )}

            {/* Quantity Selector */}
            <div className="quantity-selector">
              <label style={{ fontWeight: 500 }}>Quantity:</label>
              <div className="quantity-input">
                <button 
                  className="quantity-btn" 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <ChevronLeft size={20} />
                </button>
                <input
                  type="number"
                  min="1"
                  max={product.stock || 99}
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    setQuantity(Math.min(Math.max(1, val), product.stock || 99));
                  }}
                  readOnly
                />
                <button 
                  className="quantity-btn" 
                  onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                  disabled={quantity >= (product.stock || 99)}
                  aria-label="Increase quantity"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
              {product.stock > 0 && product.stock <= 10 && (
                <span style={{ color: 'var(--warning)', fontSize: '0.85rem' }}>Only {product.stock} left in stock</span>
              )}
            </div>

            {/* Action Buttons */}
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart || product.requires_prescription}
            >
              {addingToCart ? (
                <>
                  <Loading size="sm" style={{ color: 'white' }} />
                  Adding...
                </>
              ) : product.stock === 0 ? (
                'Out of Stock'
              ) : product.requires_prescription ? (
                'Prescription Required'
              ) : (
                'Add to Cart'
              )}
            </button>

            <button className="wishlist-btn" onClick={handleWishlist}>
              <Star size={20} />
              Add to Wishlist
            </button>

            {/* Trust Badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-light)' }}>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Truck size={18} style={{ color: 'var(--primary)' }} />
                <span>Free shipping on orders over ₹500</span>
              </div>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Shield size={18} style={{ color: 'var(--primary)' }} />
                <span>100% Genuine Products</span>
              </div>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <RotateCcw size={18} style={{ color: 'var(--primary)' }} />
                <span>Easy 7-day Returns</span>
              </div>
              <div className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Headphones size={18} style={{ color: 'var(--primary)' }} />
                <span>24/7 Customer Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <div className="product-tabs">
          <nav className="tabs-nav" role="tablist" aria-label="Product information">
            <button 
              role="tab" 
              aria-selected={activeTab === 'description'}
              aria-controls="tab-description"
              id="tab-btn-description"
              className={cn('tab-btn', activeTab === 'description' && 'active')}
              onClick={() => setActiveTab('description')}
            >
              <Info size={18} style={{ marginRight: '8px' }} />
              Description
            </button>
            <button 
              role="tab" 
              aria-selected={activeTab === 'specifications'}
              aria-controls="tab-specifications"
              id="tab-btn-specifications"
              className={cn('tab-btn', activeTab === 'specifications' && 'active')}
              onClick={() => setActiveTab('specifications')}
            >
              <Package size={18} style={{ marginRight: '8px' }} />
              Specifications
            </button>
            <button 
              role="tab" 
              aria-selected={activeTab === 'usage'}
              aria-controls="tab-usage"
              id="tab-btn-usage"
              className={cn('tab-btn', activeTab === 'usage' && 'active')}
              onClick={() => setActiveTab('usage')}
            >
              <Pill size={18} style={{ marginRight: '8px' }} />
              Usage & Safety
            </button>
            <button 
              role="tab" 
              aria-selected={activeTab === 'reviews'}
              aria-controls="tab-reviews"
              id="tab-btn-reviews"
              className={cn('tab-btn', activeTab === 'reviews' && 'active')}
              onClick={() => setActiveTab('reviews')}
            >
              <Star size={18} style={{ marginRight: '8px' }} />
              Reviews (0)
            </button>
          </nav>

          <div 
            role="tabpanel" 
            id="tab-description" 
            aria-labelledby="tab-btn-description"
            className={cn('tab-panel', activeTab === 'description' && 'active')}
            hidden={activeTab !== 'description'}
          >
            <h3>Product Description</h3>
            <div dangerouslySetInnerHTML={{ __html: product.description || '<p>No description available.</p>' }} />
          </div>

          <div 
            role="tabpanel" 
            id="tab-specifications" 
            aria-labelledby="tab-btn-specifications"
            className={cn('tab-panel', activeTab === 'specifications' && 'active')}
            hidden={activeTab !== 'specifications'}
          >
            <h3>Specifications</h3>
            <table className="spec-table">
              <tbody>
                <tr><th>Product Name</th><td>{product.name}</td></tr>
                <tr><th>Category</th><td>{product.category_name || 'General'}</td></tr>
                {product.manufacturer && <tr><th>Manufacturer</th><td>{product.manufacturer}</td></tr>}
                {product.dosage && <tr><th>Dosage</th><td>{product.dosage}</td></tr>}
                {product.sku && <tr><th>SKU</th><td>{product.sku}</td></tr>}
                {product.expiry_date && <tr><th>Expiry Date</th><td>{new Date(product.expiry_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</td></tr>}
                <tr><th>Requires Prescription</th><td>{product.requires_prescription ? 'Yes' : 'No'}</td></tr>
                <tr><th>Stock Status</th><td>{product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}</td></tr>
              </tbody>
            </table>
          </div>

          <div 
            role="tabpanel" 
            id="tab-usage" 
            aria-labelledby="tab-btn-usage"
            className={cn('tab-panel', activeTab === 'usage' && 'active')}
            hidden={activeTab !== 'usage'}
          >
            <h3>Usage Instructions & Safety Information</h3>
            <div style={{ lineHeight: '1.8', color: 'var(--text-secondary)' }}>
              <h4 style={{ marginTop: '24px', marginBottom: '12px', color: 'var(--text-primary)' }}>How to Use</h4>
              <p>Follow the dosage instructions provided by your healthcare professional or as directed on the packaging. Do not exceed the recommended dose.</p>
              
              <h4 style={{ marginTop: '24px', marginBottom: '12px', color: 'var(--text-primary)' }}>Safety Information</h4>
              <ul style={{ marginLeft: '20px', marginBottom: '16px' }}>
                <li>Keep out of reach of children</li>
                <li>Store in a cool, dry place away from direct sunlight</li>
                <li>Do not use if the seal is broken or tampered with</li>
                <li>Check expiry date before use</li>
                <li>Consult your doctor before use if pregnant, nursing, or taking other medications</li>
              </ul>

              <h4 style={{ marginTop: '24px', marginBottom: '12px', color: 'var(--text-primary)' }}>Disclaimer</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                This product information is for reference only. Always read the label, warnings, and directions before use. 
                Consult your healthcare professional for medical advice. Generous Mediwaves is not responsible for any adverse effects 
                from the use of this product.
              </p>
            </div>
          </div>

          <div 
            role="tabpanel" 
            id="tab-reviews" 
            aria-labelledby="tab-btn-reviews"
            className={cn('tab-panel', activeTab === 'reviews' && 'active')}
            hidden={activeTab !== 'reviews'}
          >
            <h3>Customer Reviews</h3>
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <Star size={48} style={{ color: 'var(--border)', marginBottom: '16px' }} />
              <p>No reviews yet. Be the first to review this product!</p>
              <button className="btn btn-primary" style={{ marginTop: '16px' }}>Write a Review</button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section style={{ marginTop: '80px' }}>
          <div className="flex-between" style={{ marginBottom: '32px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.8rem' }}>You May Also Like</h2>
            <Link to="/shop" className="btn btn-outline">View All Products</Link>
          </div>
          <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {/* Related products would be loaded here */}
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              Related products coming soon...
            </div>
          </div>
        </section>
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="modal-overlay" onClick={() => setShowLoginPrompt(false)} role="dialog" aria-modal="true" aria-labelledby="login-prompt-title">
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="login-prompt-title" className="modal-title">Login Required</h3>
              <button className="modal-close" onClick={() => setShowLoginPrompt(false)}><X size={24} /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              <p style={{ marginBottom: '16px' }}>Please login to add items to your cart or wishlist.</p>
            </div>
            <div className="modal-footer">
              <Link to="/login" className="btn btn-primary btn-block" onClick={() => setShowLoginPrompt(false)}>Login</Link>
              <Link to="/register" className="btn btn-outline btn-block" onClick={() => setShowLoginPrompt(false)}>Create Account</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}