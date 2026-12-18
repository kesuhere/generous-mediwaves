import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, X, ChevronDown, Grid, List, Truck, Shield, RotateCcw } from 'lucide-react';
import { productsAPI, categoriesAPI } from '../utils/api';
import { formatCurrency, cn, debounce } from '../utils/helpers';
import { ProductCardSkeleton } from '../components/Loading';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' }
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [inStockOnly, setInStockOnly] = useState(false);
  const [prescriptionFilter, setPrescriptionFilter] = useState('all'); // all, required, not-required

  const ITEMS_PER_PAGE = 20;

  // Fetch categories
  useEffect(() => {
    categoriesAPI.getAll().then(res => {
      setCategories(res.data);
      setLoadingCategories(false);
    });
  }, []);

  // Fetch products
  const fetchProducts = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const params = {
          limit: ITEMS_PER_PAGE,
          offset: (currentPage - 1) * ITEMS_PER_PAGE,
          sort: sortBy
        };
        
        if (selectedCategory) params.category = selectedCategory;
        if (searchQuery) params.search = searchQuery;
        
        const res = await productsAPI.getAll(params);
        setProducts(res.data);
        // For total count, we'd need a separate endpoint or estimate
        // For now, we'll use the length to determine if there are more pages
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    }, 300),
    [currentPage, selectedCategory, searchQuery, sortBy]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery) params.set('q', searchQuery);
    if (sortBy !== 'featured') params.set('sort', sortBy);
    setSearchParams(params, { replace: true });
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortBy, setSearchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(e.target.elements.search.value);
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setSortBy('featured');
    setPriceRange({ min: '', max: '' });
    setInStockOnly(false);
    setPrescriptionFilter('all');
  };

  const hasActiveFilters = selectedCategory || searchQuery || priceRange.min || priceRange.max || inStockOnly || prescriptionFilter !== 'all';

  return (
    <div className="shop-page">
      <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
        {/* Page Header */}
        <div className="section-header" style={{ textAlign: 'left', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{selectedCategory ? categories.find(c => c.slug === selectedCategory)?.name || 'Products' : 'All Products'}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {totalProducts > 0 ? `${totalProducts} products found` : 'Browse our complete range of healthcare products'}
          </p>
        </div>

        <div className="flex" style={{ gap: '32px' }}>
          {/* Sidebar Filters */}
          <aside className={cn(filtersOpen && 'filters-open')} style={{ 
            width: '280px', 
            flexShrink: 0,
            position: 'sticky',
            top: '100px',
            height: 'fit-content'
          }}>
            <div className="card" style={{ padding: '0' }}>
              <div className="card-header flex-between">
                <h3 style={{ fontSize: '1.1rem' }}>Filters</h3>
                <button 
                  className="btn btn-ghost btn-sm" 
                  onClick={() => setFiltersOpen(false)}
                  style={{ display: 'none' }}
                >
                  <X size={16} />
                </button>
              </div>
              <div className="card-body" style={{ padding: '24px' }}>
                {/* Search */}
                <form onSubmit={handleSearch} className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Search Products</label>
                  <input
                    type="search"
                    name="search"
                    className="form-input"
                    placeholder="Search medicines..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                  />
                </form>

                {/* Categories */}
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Categories</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label className={cn('checkbox-group', !selectedCategory && 'active')}>
                      <input
                        type="radio"
                        name="category"
                        value=""
                        checked={!selectedCategory}
                        onChange={() => setSelectedCategory('')}
                      />
                      <span>All Categories</span>
                    </label>
                    {categories.map(cat => (
                      <label key={cat.id} className={cn('checkbox-group', selectedCategory === cat.slug && 'active')}>
                        <input
                          type="radio"
                          name="category"
                          value={cat.slug}
                          checked={selectedCategory === cat.slug}
                          onChange={() => setSelectedCategory(cat.slug)}
                        />
                        <span>{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Price Range</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                      style={{ width: '80px' }}
                    />
                    <span>–</span>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                      style={{ width: '80px' }}
                    />
                  </div>
                </div>

                {/* Availability */}
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Availability</label>
                  <label className="checkbox-group">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                    />
                    <span>In Stock Only</span>
                  </label>
                </div>

                {/* Prescription Filter */}
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Prescription</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['all', 'not-required', 'required'].map(opt => (
                      <label key={opt} className={cn('checkbox-group', prescriptionFilter === opt && 'active')}>
                        <input
                          type="radio"
                          name="prescription"
                          value={opt}
                          checked={prescriptionFilter === opt}
                          onChange={() => setPrescriptionFilter(opt)}
                        />
                        <span>{opt === 'all' ? 'All Products' : opt === 'required' ? 'Prescription Required' : 'No Prescription Needed'}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                {hasActiveFilters && (
                  <button className="btn btn-outline btn-block" onClick={clearFilters}>
                    <X size={16} />
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Toolbar */}
            <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              <div className="flex-center gap-2">
                <button 
                  className={cn('btn', filtersOpen ? 'btn-primary' : 'btn-outline')}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                  style={{ display: 'none' }}
                >
                  <Filter size={18} />
                  <span>Filters</span>
                  {hasActiveFilters && <span className="badge badge-accent" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>*</span>}
                </button>
              </div>

              <div className="flex-center gap-3">
                <select
                  className="form-input"
                  style={{ width: 'auto', minWidth: '200px', padding: '10px 40px 10px 16px' }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <div className="flex-center gap-2" role="group" aria-label="View mode">
                  <button
                    className={cn('icon-btn', viewMode === 'grid' && 'active', { 'bg-primary text-white': viewMode === 'grid' })}
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    aria-pressed={viewMode === 'grid'}
                  >
                    <Grid size={20} />
                  </button>
                  <button
                    className={cn('icon-btn', viewMode === 'list' && 'active', { 'bg-primary text-white': viewMode === 'list' })}
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    aria-pressed={viewMode === 'list'}
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Products */}
            {loading ? (
              <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
                {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className={cn('product-grid', viewMode === 'list' && 'product-list')} style={{ 
                  gridTemplateColumns: viewMode === 'list' ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))' 
                }}>
                  {products.map((product) => (
                    <article key={product.id} className={cn('product-card', viewMode === 'list' && 'product-card-list')}>
                      <div className="product-image" style={{ aspectRatio: viewMode === 'list' ? 'auto' : '1', maxHeight: viewMode === 'list' ? '120px' : undefined }}>
                        <Link to={`/product/${product.slug}`}>
                          {product.thumbnail ? (
                            <img src={product.thumbnail} alt={product.name} loading="lazy" style={{ 
                              objectFit: viewMode === 'list' ? 'contain' : 'cover',
                              width: viewMode === 'list' ? 'auto' : '100%',
                              height: viewMode === 'list' ? '120px' : '100%'
                            }} />
                          ) : (
                            <div style={{ 
                              width: '100%', 
                              height: '100%', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center',
                              background: 'var(--border-light)'
                            }}>
                              <span style={{ fontSize: '3rem', color: 'var(--text-muted)' }}>💊</span>
                            </div>
                          )}
                        </Link>
                      </div>
                      <div className={cn('product-badges')}>
                        {product.is_featured && <span className="badge badge-primary">Featured</span>}
                        {product.sale_price && product.sale_price < product.price && (
                          <span className="badge badge-accent">
                            {Math.round(((product.price - product.sale_price) / product.price) * 100)}% OFF
                          </span>
                        )}
                        {product.requires_prescription && <span className="badge badge-warning">Rx Required</span>}
                        {product.stock > 0 && product.stock <= 10 && <span className="badge badge-warning">Low Stock</span>}
                        {product.stock === 0 && <span className="badge badge-error">Out of Stock</span>}
                      </div>
                      <div className="product-info" style={{ padding: viewMode === 'list' ? '20px' : '20px', display: 'flex', flexDirection: viewMode === 'list' ? 'row' : 'column', alignItems: viewMode === 'list' ? 'center' : 'flex-start', gap: viewMode === 'list' ? '24px' : 0, flexWrap: 'wrap' }}>
                        <div style={{ flex: viewMode === 'list' ? '1 1 300px' : 1, minWidth: viewMode === 'list' ? '200px' : 0 }}>
                          <p className="product-category">{product.category_name || 'General'}</p>
                          <Link to={`/product/${product.slug}`} className="product-name" style={{ textDecoration: 'none', color: 'inherit' }}>
                            {product.name}
                          </Link>
                          {product.short_description && (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: viewMode === 'list' ? 3 : 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {product.short_description}
                            </p>
                          )}
                        </div>
                        <div className="product-price" style={{ marginBottom: viewMode === 'list' ? 0 : '12px', marginTop: viewMode === 'list' ? 0 : undefined, flexShrink: 0 }}>
                          <span className="current-price" style={{ fontSize: viewMode === 'list' ? '1.25rem' : '1.25rem' }}>{formatCurrency(product.sale_price || product.price)}</span>
                          {product.sale_price && product.sale_price < product.price && (
                            <span className="original-price">{formatCurrency(product.price)}</span>
                          )}
                          {product.requires_prescription && (
                            <span className="badge badge-warning" style={{ marginLeft: '8px', fontSize: '0.7rem' }}>Rx</span>
                          )}
                        </div>
                        <div className="product-actions" style={{ 
                          width: viewMode === 'list' ? 'auto' : '100%', 
                          marginTop: viewMode === 'list' ? 0 : '12px',
                          flexShrink: 0
                        }}>
                          <Link to={`/product/${product.slug}`} className={cn('btn btn-outline btn-sm', viewMode === 'list' && 'btn-sm')}>
                            View Details
                          </Link>
                          <button 
                            className={cn('btn btn-primary btn-sm', viewMode === 'list' && 'btn-sm', product.stock === 0 && 'btn-disabled')}
                            disabled={product.stock === 0}
                            aria-label={`Add ${product.name} to cart`}
                          >
                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                <div className="pagination">
                  <div className="pagination-info">
                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalProducts || currentPage * ITEMS_PER_PAGE)} of {totalProducts || 'many'} products
                  </div>
                  <div className="pagination-controls">
                    <button 
                      className="pagination-btn" 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                    >
                      <ChevronDown size={18} style={{ transform: 'rotate(-90deg)' }} />
                    </button>
                    {Array.from({ length: Math.min(5, Math.ceil((totalProducts || 100) / ITEMS_PER_PAGE)) }).map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          className={cn('pagination-btn', currentPage === pageNum && 'active')}
                          onClick={() => setCurrentPage(pageNum)}
                          aria-label={`Page ${pageNum}`}
                          aria-current={currentPage === pageNum ? 'page' : undefined}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button 
                      className="pagination-btn" 
                      onClick={() => setCurrentPage(p => p + 1)}
                      aria-label="Next page"
                    >
                      <ChevronDown size={18} style={{ transform: 'rotate(90deg)' }} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-cart" style={{ gridColumn: '1 / -1', padding: '80px 20px' }}>
                <div className="empty-cart-icon" style={{ background: 'var(--border-light)', borderRadius: '50%', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                  <span style={{ fontSize: '3rem' }}>🔍</span>
                </div>
                <h2>No products found</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Try adjusting your filters or search terms
                </p>
                <button className="btn btn-primary" onClick={clearFilters}>
                  <X size={16} />
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {filtersOpen && (
        <div className="modal-overlay" onClick={() => setFiltersOpen(false)}>
          <div className="modal" style={{ maxWidth: '320px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Filters</h3>
              <button className="modal-close" onClick={() => setFiltersOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="card" style={{ padding: '24px' }}>
                <form onSubmit={handleSearch} className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Search Products</label>
                  <input
                    type="search"
                    name="search"
                    className="form-input"
                    placeholder="Search medicines..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Categories</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label className={cn('checkbox-group', !selectedCategory && 'active')}>
                      <input
                        type="radio"
                        name="category"
                        value=""
                        checked={!selectedCategory}
                        onChange={() => setSelectedCategory('')}
                      />
                      <span>All Categories</span>
                    </label>
                    {categories.map(cat => (
                      <label key={cat.id} className={cn('checkbox-group', selectedCategory === cat.slug && 'active')}>
                        <input
                          type="radio"
                          name="category"
                          value={cat.slug}
                          checked={selectedCategory === cat.slug}
                          onChange={() => setSelectedCategory(cat.slug)}
                        />
                        <span>{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Price Range</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                    />
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="checkbox-group">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                    />
                    <span>In Stock Only</span>
                  </label>
                </div>

                <div className="form-group">
                  <label className="form-label">Prescription</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['all', 'not-required', 'required'].map(opt => (
                      <label key={opt} className={cn('checkbox-group', prescriptionFilter === opt && 'active')}>
                        <input
                          type="radio"
                          name="prescription"
                          value={opt}
                          checked={prescriptionFilter === opt}
                          onChange={() => setPrescriptionFilter(opt)}
                        />
                        <span>{opt === 'all' ? 'All Products' : opt === 'required' ? 'Prescription Required' : 'No Prescription Needed'}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary btn-block" onClick={() => setFiltersOpen(false)}>Apply Filters</button>
              {hasActiveFilters && (
                <button className="btn btn-outline btn-block" onClick={clearFilters}>Clear All</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}