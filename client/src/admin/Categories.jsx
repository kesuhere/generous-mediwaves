import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, Loader2, X, Image, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { categoriesAPI } from '../../utils/api';
import { cn, debounce } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      sort_order: 0,
      is_active: true,
      image: null
    }
  });

  const fetchCategories = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const res = await categoriesAPI.getAdmin();
        setCategories(res.data);
        setTotal(res.data.length);
      } catch (error) {
        toast.error('Failed to load categories');
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setValue('image', file);
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    try {
      if (editingCategory) {
        await categoriesAPI.update(editingCategory.id, formData);
        toast.success('Category updated successfully');
      } else {
        await categoriesAPI.create(formData);
        toast.success('Category created successfully');
      }
      closeForm();
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save category');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;
    
    setDeletingId(id);
    try {
      await categoriesAPI.delete(id);
      toast.success('Category deleted successfully');
      fetchCategories();
    } catch (error) {
      toast.error('Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  const editCategory = (category) => {
    setEditingCategory(category);
    reset({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      sort_order: category.sort_order || 0,
      is_active: category.is_active === 1,
      image: null
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCategory(null);
    reset();
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(search.toLowerCase()) ||
    cat.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="data-table-header">
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px', alignItems: 'center', width: '100%' }}>
          <h2 className="data-table-title">Categories ({total})</h2>
          <div className="data-table-actions">
            <button className="btn btn-primary" onClick={() => { setEditingCategory(null); reset(); setShowForm(true); }}>
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add Category
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="card" style={{ marginTop: '16px', padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'end' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <label className="form-label">Search Categories</label>
              <input
                type="search"
                className="form-input"
                placeholder="Search by name or slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm} role="dialog" aria-modal="true" aria-labelledby="category-form-title">
          <div className="modal" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="category-form-title" className="modal-title">{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
              <button className="modal-close" onClick={closeForm}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="modal-body">
              <div className="form-grid" style={{ padding: '0 24px 24px' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className={cn('form-input', errors.name && 'form-input-error')}
                    placeholder="Category name"
                    {...register('name', { required: 'Name is required' })}
                  />
                  {errors.name && <p className="form-error">{errors.name.message}</p>}
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Slug *</label>
                  <input
                    type="text"
                    className={cn('form-input', errors.slug && 'form-input-error')}
                    placeholder="auto-generated"
                    {...register('slug', { required: 'Slug is required', pattern: { value: /^[a-z0-9-]+$/, message: 'Slug can only contain lowercase letters, numbers, and hyphens' } })}
                  />
                  {errors.slug && <p className="form-error">{errors.slug.message}</p>}
                  <p className="form-help">URL-friendly identifier. Auto-generated from name if left empty.</p>
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Category description"
                    rows={3}
                    {...register('description')}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input type="number" className="form-input" min="0" {...register('sort_order', { valueAsNumber: true })} />
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <label className="checkbox-group">
                    <input type="checkbox" {...register('is_active')} />
                    <span>Active</span>
                  </label>
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Category Image</label>
                  <div className="image-upload" onClick={() => document.getElementById('category-image')?.click()}>
                    <input id="category-image" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                    <Image className="image-upload-icon" size={48} />
                    <p className="image-upload-text">Click to upload image</p>
                    <p className="image-upload-hint">PNG, JPG, WebP up to 10MB</p>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeForm}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <Loader2 size={18} className="loading-spinner" /> : (editingCategory ? 'Update Category' : 'Create Category')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Table */}
      <div className="data-table-container">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <Loader2 className="loading-spinner" size={32} />
          </div>
        ) : filteredCategories.length > 0 ? (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Image</th>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Products</th>
                    <th style={{ width: '100px' }}>Sort Order</th>
                    <th style={{ width: '100px' }}>Status</th>
                    <th style={{ width: '140px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map(category => (
                    <tr key={category.id}>
                      <td>
                        <div className="product-thumb" style={{ background: category.image_url ? `url(${category.image_url})` : 'var(--border-light)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                          {!category.image_url && <Tag size={20} style={{ color: 'var(--text-muted)' }} />}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{category.name}</div>
                        {category.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{category.description}</div>}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{category.slug}</td>
                      <td>0 products</td>
                      <td>{category.sort_order}</td>
                      <td>
                        <span className={cn('badge', category.is_active === 1 ? 'badge-success' : 'badge-error')}>
                          {category.is_active === 1 ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn" onClick={() => editCategory(category)} aria-label="Edit category" title="Edit">
                            <Edit2 size={18} />
                          </button>
                          <button
                            className={cn('action-btn delete', deletingId === category.id && 'deleting')}
                            onClick={() => handleDelete(category.id, category.name)}
                            disabled={deletingId === category.id}
                            aria-label="Delete category"
                            title="Delete"
                          >
                            {deletingId === category.id ? <Loader2 size={18} className="loading-spinner" /> : <Trash2 size={18} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <Tag size={64} style={{ color: 'var(--border)', marginBottom: '16px' }} />
            <h3>{search ? 'No categories found' : 'No categories yet'}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {search ? 'Try adjusting your search' : 'Create your first category to organize products'}
            </p>
            {!search && (
              <button className="btn btn-primary" onClick={() => { setEditingCategory(null); reset(); setShowForm(true); }}>
                <Plus size={18} style={{ marginRight: '8px' }} />
                Add Category
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

