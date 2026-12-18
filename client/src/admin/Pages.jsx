import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, Loader2, X, Eye, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { pagesAPI } from '../../utils/api';
import { cn, debounce } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Pages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      slug: '',
      content: '',
      meta_title: '',
      meta_description: '',
      is_active: true
    }
  });

  const watchedTitle = watch('title');

  // Generate slug from title
  useEffect(() => {
    if (watchedTitle && !watch('slug')) {
      const slug = watchedTitle
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setValue('slug', slug);
    }
  }, [watchedTitle, setValue]);

  const fetchPages = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const res = await pagesAPI.getAdmin();
        setPages(res.data);
      } catch (error) {
        toast.error('Failed to load pages');
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const onSubmit = async (data) => {
    try {
      if (editingPage) {
        await pagesAPI.update(editingPage.id, data);
        toast.success('Page updated successfully');
      } else {
        await pagesAPI.create(data);
        toast.success('Page created successfully');
      }
      closeForm();
      fetchPages();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save page');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) return;
    
    setDeletingId(id);
    try {
      await pagesAPI.delete(id);
      toast.success('Page deleted successfully');
      fetchPages();
    } catch (error) {
      toast.error('Failed to delete page');
    } finally {
      setDeletingId(null);
    }
  };

  const editPage = (page) => {
    setEditingPage(page);
    reset({
      title: page.title,
      slug: page.slug,
      content: page.content || '',
      meta_title: page.meta_title || '',
      meta_description: page.meta_description || '',
      is_active: page.is_active === 1
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingPage(null);
    reset();
  };

  const filteredPages = pages.filter(page => 
    page.title.toLowerCase().includes(search.toLowerCase()) ||
    page.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="data-table-header">
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px', alignItems: 'center', width: '100%' }}>
          <h2 className="data-table-title">Content Pages ({pages.length})</h2>
          <div className="data-table-actions">
            <button className="btn btn-primary" onClick={() => { setEditingPage(null); reset(); setShowForm(true); }}>
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add Page
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="card" style={{ marginTop: '16px', padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'end' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <label className="form-label">Search Pages</label>
              <input
                type="search"
                className="form-input"
                placeholder="Search by title or slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Page Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm} role="dialog" aria-modal="true" aria-labelledby="page-form-title">
          <div className="modal" style={{ maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="page-form-title" className="modal-title">{editingPage ? 'Edit Page' : 'Add New Page'}</h3>
              <button className="modal-close" onClick={closeForm}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="modal-body" style={{ padding: '0 24px 24px', maxHeight: '70vh', overflow: 'auto' }}>
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Page Title *</label>
                  <input
                    type="text"
                    className={cn('form-input', errors.title && 'form-input-error')}
                    placeholder="Enter page title"
                    {...register('title', { required: 'Title is required' })}
                  />
                  {errors.title && <p className="form-error">{errors.title.message}</p>}
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Slug *</label>
                  <input
                    type="text"
                    className={cn('form-input', errors.slug && 'form-input-error')}
                    placeholder="auto-generated-from-title"
                    {...register('slug', { required: 'Slug is required', pattern: { value: /^[a-z0-9-]+$/, message: 'Slug can only contain lowercase letters, numbers, and hyphens' } })}
                  />
                  {errors.slug && <p className="form-error">{errors.slug.message}</p>}
                  <p className="form-help">URL-friendly identifier. Auto-generated from title if left empty.</p>
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Content *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Enter page content (HTML allowed)"
                    rows={15}
                    {...register('content', { required: 'Content is required' })}
                  />
                  {errors.content && <p className="form-error">{errors.content.message}</p>}
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Meta Title</label>
                  <input type="text" className="form-input" placeholder="SEO title (max 60 chars)" maxLength={60} {...register('meta_title')} />
                  <p className="form-help">{watch('meta_title')?.length || 0}/60 characters</p>
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Meta Description</label>
                  <textarea className="form-textarea" placeholder="SEO description (max 160 chars)" rows={3} maxLength={160} {...register('meta_description')} />
                  <p className="form-help">{watch('meta_description')?.length || 0}/160 characters</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <label className="checkbox-group">
                    <input type="checkbox" {...register('is_active')} />
                    <span>Published (visible on website)</span>
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeForm}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <Loader2 size={18} className="loading-spinner" /> : (editingPage ? 'Update Page' : 'Create Page')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pages Table */}
      <div className="data-table-container">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <Loader2 className="loading-spinner" size={32} />
          </div>
        ) : filteredPages.length > 0 ? (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th style={{ width: '180px' }}>Slug</th>
                    <th style={{ width: '120px' }}>Status</th>
                    <th style={{ width: '160px' }}>Updated</th>
                    <th style={{ width: '140px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPages.map(page => (
                    <tr key={page.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{page.title}</div>
                        {page.meta_description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{page.meta_description}</div>}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{page.slug}</td>
                      <td>
                        <span className={cn('badge', page.is_active === 1 ? 'badge-success' : 'badge-error')}>
                          {page.is_active === 1 ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>{new Date(page.updated_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn" onClick={() => editPage(page)} aria-label="Edit page" title="Edit">
                            <Edit2 size={18} />
                          </button>
                          <button className="action-btn" onClick={() => window.open(`/page/${page.slug}`, '_blank')} aria-label="View page" title="View">
                            <Eye size={18} />
                          </button>
                          <button
                            className={cn('action-btn delete', deletingId === page.id && 'deleting')}
                            onClick={() => handleDelete(page.id, page.title)}
                            disabled={deletingId === page.id}
                            aria-label="Delete page"
                            title="Delete"
                          >
                            {deletingId === page.id ? <Loader2 size={18} className="loading-spinner" /> : <Trash2 size={18} />}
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
            <FileText size={64} style={{ color: 'var(--border)', marginBottom: '16px' }} />
            <h3>{search ? 'No pages found' : 'No content pages yet'}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {search ? 'Try adjusting your search' : 'Create pages for About Us, Contact, Privacy Policy, etc.'}
            </p>
            {!search && (
              <button className="btn btn-primary" onClick={() => { setEditingPage(null); reset(); setShowForm(true); }}>
                <Plus size={18} style={{ marginRight: '8px' }} />
                Add Page
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

