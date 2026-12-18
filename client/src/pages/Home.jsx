import { Link, useLoaderData } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight, Truck, Shield, RotateCcw, Headphones, Star, Tag, Pill, HeartPulse } from 'lucide-react';
import { productsAPI, categoriesAPI } from '../utils/api';
import { formatCurrency, cn } from '../utils/helpers';
import { CategoryCardSkeleton, ProductCardSkeleton } from '../components/Loading';

export async function loader() {
  const [featuredProducts, categories] = await Promise.all([
    productsAPI.getAll({ featured: 'true', limit: 8 }),
    categoriesAPI.getAll()
  ]);
  return { featuredProducts: featuredProducts.data, categories: categories.data };
}

export default function Home() {
  const { featuredProducts, categories } = useLoaderData();
  const [loadedCategories, setLoadedCategories] = useState([]);
  const [loadedProducts, setLoadedProducts] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    setLoadedCategories(categories);
    setLoadingCategories(false);
  }, [categories]);

  useEffect(() => {
    setLoadedProducts(featuredProducts);
    setLoadingProducts(false);
  }, [featuredProducts]);

  const features = [
    { icon: Truck, title: 'Free Delivery', desc: `On orders over ₹500` },
    { icon: Shield, title: 'Genuine Products', desc: '100% authentic medicines' },
    { icon: RotateCcw, title: 'Easy Returns', desc: 'Hassle-free return policy' },
    { icon: Headphones, title: '24/7 Support', desc: 'Dedicated customer care' }
  ];

  const categoryIcons = {
    'prescription-medicines': Pill,
    'over-the-counter': Star,
    'health-wellness': HeartPulse,
    'personal-care': Tag,
    'medical-devices': Shield,
    'baby-mother-care': HeartPulse
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <div className="hero-content">
            <h1 id="hero-title">Your Health, Our Priority</h1>
            <p>Get genuine medicines and healthcare products delivered to your doorstep. Licensed pharmacy with certified pharmacists.</p>
            <div className="hero-buttons">
              <Link to="/shop" className="btn btn-primary btn-lg">
                Shop Medicines
                <ArrowRight size={20} />
              </Link>
              <Link to="/page/upload-prescription" className="btn btn-outline btn-lg" style={{ borderColor: 'white', color: 'white' }}>
                Upload Prescription
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">5000+</div>
                <div className="stat-label">Products</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Happy Customers</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">100%</div>
                <div className="stat-label">Genuine Products</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Support Available</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="container" style={{ padding: '40px 20px', maxWidth: '1280px', margin: '0 auto -40px', position: 'relative', zIndex: 10 }}>
        <div className="grid grid-4" style={{ gap: '24px' }}>
          {features.map((feature, index) => (
            <Link
              key={index}
              to={index === 0 ? '/shop' : index === 1 ? '/page/about-us' : index === 2 ? '/page/returns' : '/page/contact-us'}
              className="card"
              style={{ 
                padding: '24px', 
                textAlign: 'center', 
                textDecoration: 'none', 
                color: 'inherit',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                background: 'var(--surface)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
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
                <feature.icon size={24} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{feature.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{feature.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="category-banner" aria-labelledby="categories-title">
        <div className="container">
          <div className="section-header">
            <h2 id="categories-title">Shop by Category</h2>
            <p>Find the right healthcare products for your needs</p>
          </div>
          <div className="category-grid">
            {loadingCategories ? (
              Array.from({ length: 6 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            ) : (
              loadedCategories.map((category) => (
                <Link
                  key={category.id}
                  to={`/shop?category=${category.slug}`}
                  className="category-card"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {category.image_url ? (
                    <img 
                      src={category.image_url} 
                      alt={category.name} 
                      className="category-image"
                      loading="lazy"
                    />
                  ) : (
                    <div className="category-image" style={{ 
                      background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {(() => {
                        const Icon = categoryIcons[category.slug] || Pill;
                        return <Icon size={60} style={{ color: 'white', opacity: 0.3 }} />;
                      })()}
                    </div>
                  )}
                  <div className="category-overlay">
                    <h3 className="category-name">{category.name}</h3>
                    <p className="category-count">{category.description || 'Explore products'}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link to="/shop" className="btn btn-outline btn-lg">View All Categories</Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-products" aria-labelledby="featured-title">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '32px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <div>
              <h2 id="featured-title" style={{ fontSize: '2rem' }}>Featured Products</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Handpicked by our pharmacists</p>
            </div>
            <Link to="/shop" className="btn btn-primary">View All Products</Link>
          </div>
          <div className="product-grid">
            {loadingProducts ? (
              Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            ) : loadedProducts.length > 0 ? (
              loadedProducts.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-image">
                    <Link to={`/product/${product.slug}`}>
                      {product.thumbnail ? (
                        <img 
                          src={product.thumbnail} 
                          alt={product.name} 
                          loading="lazy"
                        />
                      ) : (
                        <div style={{ 
                          width: '100%', 
                          height: '100%', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          background: 'var(--border-light)'
                        }}>
                          <Pill size={48} style={{ color: 'var(--text-muted)' }} />
                        </div>
                      )}
                    </Link>
                  </div>
                  <div className="product-badges">
                    {product.is_featured && <span className="badge badge-primary">Featured</span>}
                    {product.sale_price && product.sale_price < product.price && (
                      <span className="badge badge-accent">
                        {Math.round(((product.price - product.sale_price) / product.price) * 100)}% OFF
                      </span>
                    )}
                    {product.requires_prescription && <span className="badge badge-warning">Rx Required</span>}
                  </div>
                  <div className="product-info">
                    <p className="product-category">{product.category_name || 'General'}</p>
                    <Link to={`/product/${product.slug}`} className="product-name" style={{ textDecoration: 'none', color: 'inherit' }}>
                      {product.name}
                    </Link>
                    <div className="product-price">
                      <span className="current-price">{formatCurrency(product.sale_price || product.price)}</span>
                      {product.sale_price && product.sale_price < product.price && (
                        <span className="original-price">{formatCurrency(product.price)}</span>
                      )}
                    </div>
                    <div className="product-actions">
                      <Link to={`/product/${product.slug}`} className="btn btn-outline btn-sm">View Details</Link>
                      <button className="btn btn-primary btn-sm" aria-label={`Add ${product.name} to cart`}>
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-cart" style={{ gridColumn: '1 / -1' }}>
                <Pill className="empty-cart-icon" size={48} />
                <h2>No featured products yet</h2>
                <p>Check back soon for our pharmacist picks</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section style={{ padding: '80px 0', background: 'var(--surface)' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '48px' }}>
            <h2>Why Choose Generous Mediwaves?</h2>
            <p>We're committed to making healthcare accessible and affordable for everyone</p>
          </div>
          <div className="grid grid-3" style={{ gap: '32px' }}>
            <div className="card" style={{ padding: '32px', textAlign: 'center', height: '100%' }}>
              <div style={{ 
                width: '72px', 
                height: '72px', 
                borderRadius: 'var(--radius-lg)', 
                background: 'rgba(0, 109, 119, 0.1)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 24px',
                color: 'var(--primary)'
              }}>
                <Shield size={32} />
              </div>
              <h3 style={{ marginBottom: '12px' }}>Licensed Pharmacy</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                Fully licensed and regulated pharmacy with certified pharmacists on staff to answer your questions.
              </p>
            </div>
            <div className="card" style={{ padding: '32px', textAlign: 'center', height: '100%' }}>
              <div style={{ 
                width: '72px', 
                height: '72px', 
                borderRadius: 'var(--radius-lg)', 
                background: 'rgba(131, 197, 190, 0.2)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 24px',
                color: 'var(--primary-dark)'
              }}>
                <Pill size={32} />
              </div>
              <h3 style={{ marginBottom: '12px' }}>Genuine Products</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                We source directly from authorized distributors and manufacturers. Every product is 100% authentic.
              </p>
            </div>
            <div className="card" style={{ padding: '32px', textAlign: 'center', height: '100%' }}>
              <div style={{ 
                width: '72px', 
                height: '72px', 
                borderRadius: 'var(--radius-lg)', 
                background: 'rgba(226, 149, 120, 0.15)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 24px',
                color: '#B85C38'
              }}>
                <Truck size={32} />
              </div>
              <h3 style={{ marginBottom: '12px' }}>Fast Delivery</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                Express delivery across India. Track your order in real-time from dispatch to doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', color: 'white' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '700px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Need a Prescription Filled?</h2>
          <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '32px' }}>
            Upload your prescription and our pharmacists will prepare your order for delivery or pickup.
          </p>
          <Link to="/page/upload-prescription" className="btn btn-lg" style={{ background: 'var(--accent)', color: 'white', padding: '16px 40px', fontSize: '1.1rem' }}>
            Upload Prescription Now
          </Link>
        </div>
      </section>
    </div>
  );
}