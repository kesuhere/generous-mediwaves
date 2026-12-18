import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Search, Filter, ChevronLeft, ChevronRight, Edit2, Trash2, Eye, MoreVertical, Loader2 } from 'lucide-react';
import { productsAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency, cn, debounce } from '../../utils/helpers';
import { TableSkeleton } from '../../components/Loading';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'name_desc', label: 'Name Z-A' },
  { value: 'price_asc', label: 'Price Low-High' },
  { value: 'price_desc', label: 'Price High-Low' }
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [deletingId, setDeletingId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await categoriesAPI.getAdmin();
      setCategories(res.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit,
          sort: sortBy
        };
        if (search) params.search = search;
        if (statusFilter) params.status = statusFilter === 'active' ? '1' : '0';
        if (categoryFilter) params.category = categoryFilter;

        const res = await productsAPI.getAdmin(params);
        setProducts(res.data.products);
        setTotal(res.data.total);
      } catch (error) {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    }, 300),
    [page, search, statusFilter, categoryFilter, sortBy]
  );

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (statusFilter) params.set('status', statusFilter);
    if (categoryFilter) params.set('category', categoryFilter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    setSearchParams(params, { replace: true });
    setPage(1);
  }, [search, statusFilter, categoryFilter, sortBy, setSearchParams]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;
    
    setDeletingId(id);
    try {
      await productsAPI.delete(id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkAction = async (action) => {
    // Would implement bulk actions
    toast.info(`Bulk ${action} coming soon`);
  };

  return (
    <div className="admin-products">
      <div className="data-table-header">
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px', alignItems: 'center', width: '100%' }}>
          <h2 className="data-table-title">Products ({total})</h2>
          <div className="data-table-actions">
            <Link to="/admin/products/new" className="btn btn-primary">
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add Product
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className={cn('card', filtersOpen && 'filters-expanded')} style={{ marginTop: '16px', padding: filtersOpen ? '20px' : '0 20px', maxHeight: filtersOpen ? 'none' : '0', overflow: 'hidden', transition: 'all 0.3s ease' }}>
          <button className="btn btn-outline" onClick={() => setFiltersOpen(!filtersOpen)} style={{ marginBottom: filtersOpen ? '16px' : '0', width: filtersOpen ? 'auto' : '100%', justifyContent: 'center' }}>
            <Filter size={18} style={{ marginRight: '8px' }} />
            {filtersOpen ? 'Hide Filters' : 'Show Filters'}
          </button>
          
          {filtersOpen && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div>
                <label className="form-label">Search</label>
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
                />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Category</label>
                <select className="form-input" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Sort By</label>
                <select className="form-input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary" onClick={fetchProducts}>
                  <Search size={18} style={{ marginRight: '8px' }} />
                  Apply
                </button>
                <button className="btn btn-outline" onClick={() => { setSearch(''); setStatusFilter(''); setCategoryFilter(''); setSortBy('newest'); }}>
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="data-table-container">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : products.length > 0 ? (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Image</th>
                    <th>Product</th>
                    <th style={{ width: '150px' }}>Category</th>
                    <th style={{ width: '120px' }}>Price</th>
                    <th style={{ width: '100px' }}>Stock</th>
                    <th style={{ width: '120px' }}>Status</th>
                    <th style={{ width: '100px' }}>Featured</th>
                    <th style={{ width: '160px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-thumb">
                          {product.thumbnail ? (
                            <img src={product.thumbnail} alt={product.name} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                              <Package size={20} style={{ color: 'var(--text-muted)' }} />
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="product-name-cell">{product.name}</div>
                        {product.sku && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {product.sku}</div>}
                      </td>
                      <td>{product.category_name || 'Uncategorized'}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{formatCurrency(product.sale_price || product.price)}</span>
                        {product.sale_price && product.sale_price < product.price && (
                          <span className="badge badge-accent" style={{ marginLeft: '8px', fontSize: '0.65rem' }}>
                            {Math.round(((product.price - product.sale_price) / product.price) * 100)}% OFF
                          </span>
                        )}
                      </td>
                      <td>
                        {product.stock === 0 ? (
                          <span className="badge badge-error">Out of Stock</span>
                        ) : product.stock <= 10 ? (
                          <span className="badge badge-warning">{product.stock} left</span>
                        ) : (
                          <span style={{ color: 'var(--success)' }}>{product.stock} in stock</span>
                        )}
                      </td>
                      <td>
                        <span className={cn('badge', product.is_active ? 'badge-success' : 'badge-error')}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <span className={cn('badge', product.is_featured ? 'badge-primary' : 'badge-outline')}>
                          {product.is_featured ? 'Featured' : 'Normal'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/products/edit/${product.id}`} className="action-btn" aria-label="Edit product" title="Edit">
                            <Edit2 size={18} />
                          </Link>
                          <Link to={`/product/${product.slug}`} target="_blank" className="action-btn" aria-label="View product" title="View">
                            <Eye size={18} />
                          </Link>
                          <button
                            className={cn('action-btn', deletingId === product.id && 'deleting')}
                            onClick={() => handleDelete(product.id, product.name)}
                            disabled={deletingId === product.id}
                            aria-label="Delete product"
                            title="Delete"
                          >
                            {deletingId === product.id ? <Loader2 size={18} className="loading-spinner" /> : <Trash2 size={18} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > limit && (
              <div className="pagination">
                <div className="pagination-info">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} products
                </div>
                <div className="pagination-controls">
                  <button 
                    className="pagination-btn" 
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  {Array.from({ length: Math.min(5, Math.ceil(total / limit)) }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        className={cn('pagination-btn', page === pageNum && 'active')}
                        onClick={() => setPage(pageNum)}
                        aria-label={`Page ${pageNum}`}
                        aria-current={page === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button 
                    className="pagination-btn" 
                    onClick={() => setPage(p => Math.min(Math.ceil(total / limit), p + 1))}
                    disabled={page >= Math.ceil(total / limit)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <Package size={64} style={{ color: 'var(--border)', marginBottom: '16px' }} />
            <h3>No products found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {search || statusFilter || categoryFilter ? 'Try adjusting your filters' : 'Get started by adding your first product'}
            </p>
            <Link to="/admin/products/new" className="btn btn-primary">
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add Product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

