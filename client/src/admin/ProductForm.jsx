import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { Loader2, X, Plus, Image, Trash2, Save, ArrowLeft } from 'lucide-react';
import { productsAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency, cn, generateSKU } from '../../utils/helpers';
import toast from 'react-hot-toast';

const DOSAGE_OPTIONS = [
  'Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Ointment', 'Drops', 'Inhaler', 'Patch', 'Suppository', 'Powder', 'Other'
];

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [dragging, setDragging] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      short_description: '',
      price: 0,
      sale_price: '',
      sku: '',
      category_id: '',
      stock: 0,
      is_active: true,
      is_featured: false,
      requires_prescription: false,
      dosage: '',
      manufacturer: '',
      expiry_date: '',
      meta_title: '',
      meta_description: ''
    }
  });

  const watchedValues = watch();

  // Generate slug from name
  useEffect(() => {
    if (watchedValues.name && !watchedValues.slug) {
      const slug = watchedValues.name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setValue('slug', slug);
    }
  }, [watchedValues.name, setValue]);

  // Generate SKU from name
  useEffect(() => {
    if (watchedValues.name && !watchedValues.sku) {
      setValue('sku', generateSKU(watchedValues.name));
    }
  }, [watchedValues.name, setValue]);

  // Fetch categories
  useEffect(() => {
    categoriesAPI.getAdmin().then(res => setCategories(res.data));
  }, []);

  // Fetch product if editing
  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      productsAPI.getAdmin({ search: '', limit: 1 }).then(async () => {
        // We need a get by ID endpoint, for now we'll use the slug from URL
        // In a real app, you'd have a dedicated endpoint
        setLoading(false);
      });
    }
  }, [isEditing]);

  const handleImageUpload = (files) => {
    const newImages = Array.from(files).slice(0, 10 - uploadedImages.length - existingImages.length);
    const previews = newImages.map(file => URL.createObjectURL(file));
    setUploadedImages(prev => [...prev, ...newImages]);
    setExistingImages(prev => [...prev, ...previews]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleImageUpload(e.dataTransfer.files);
    }
  };

  const removeImage = (index, isExisting = false) => {
    if (isExisting) {
      setExistingImages(prev => prev.filter((_, i) => i !== index));
    } else {
      setUploadedImages(prev => prev.filter((_, i) => i !== index));
      setExistingImages(prev => prev.filter((_, i) => i !== index));
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      
      // Add all form fields
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null && key !== 'images') {
          formData.append(key, data[key]);
        }
      });

      // Add images
      uploadedImages.forEach(file => formData.append('images', file));
      if (isEditing) {
        formData.append('existing_images', JSON.stringify(existingImages.filter((_, i) => !uploadedImages[i])));
      }

      if (isEditing) {
        await productsAPI.update(id, formData);
        toast.success('Product updated successfully');
      } else {
        await productsAPI.create(formData);
        toast.success('Product created successfully');
      }
      
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <Loader2 className="loading-spinner" size={32} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>{isEditing ? 'Edit Product' : 'Add New Product'}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{isEditing ? 'Update product details' : 'Create a new product for your store'}</p>
        </div>
        <div className="flex-center gap-2">
          <Link to="/admin/products" className="btn btn-outline">
            <ArrowLeft size={18} style={{ marginRight: '8px' }} />
            Back to Products
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-card">
          {/* Basic Information */}
          <div className="form-card-header">
            <h3 className="form-card-title">Basic Information</h3>
            <p className="form-card-subtitle">Required fields are marked with *</p>
          </div>

          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Product Name *</label>
              <input
                type="text"
                className={cn('form-input', errors.name && 'form-input-error')}
                placeholder="Enter product name"
                {...register('name', { required: 'Product name is required' })}
              />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Slug *</label>
              <input
                type="text"
                className={cn('form-input', errors.slug && 'form-input-error')}
                placeholder="auto-generated-from-name"
                {...register('slug', { required: 'Slug is required', pattern: { value: /^[a-z0-9-]+$/, message: 'Slug can only contain lowercase letters, numbers, and hyphens' } })}
              />
              {errors.slug && <p className="form-error">{errors.slug.message}</p>}
              <p className="form-help">URL-friendly version of the name. Auto-generated from product name.</p>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Short Description</label>
              <textarea
                className="form-textarea"
                placeholder="Brief description for product cards (max 200 characters)"
                rows={2}
                maxLength={200}
                {...register('short_description')}
              />
              <p className="form-help">{watch('short_description')?.length || 0}/200 characters</p>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Full Description</label>
              <textarea
                className="form-textarea"
                placeholder="Detailed product description (HTML allowed)"
                rows={6}
                {...register('description')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" {...register('category_id')}>
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">SKU</label>
              <input
                type="text"
                className="form-input"
                placeholder="Auto-generated"
                {...register('sku')}
              />
              <p className="form-help">Stock Keeping Unit - auto-generated if left empty</p>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <h3 className="form-section-title">Pricing & Inventory</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Regular Price *</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                <input
                  type="number"
                  className={cn('form-input', errors.price && 'form-input-error')}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  style={{ paddingLeft: '32px' }}
                  {...register('price', { required: 'Price is required', valueAsNumber: true, min: { value: 0, message: 'Price must be positive' } })}
                />
              </div>
              {errors.price && <p className="form-error">{errors.price.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Sale Price</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  style={{ paddingLeft: '32px' }}
                  {...register('sale_price', { valueAsNumber: true })}
                />
              </div>
              <p className="form-help">Optional discounted price</p>
            </div>

            <div className="form-group">
              <label className="form-label">Stock Quantity *</label>
              <input
                type="number"
                className={cn('form-input', errors.stock && 'form-input-error')}
                placeholder="0"
                min="0"
                step="1"
                {...register('stock', { required: 'Stock is required', valueAsNumber: true, min: { value: 0, message: 'Stock cannot be negative' } })}
              />
              {errors.stock && <p className="form-error">{errors.stock.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Dosage Form</label>
              <select className="form-input" {...register('dosage')}>
                <option value="">Select Dosage</option>
                {DOSAGE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Manufacturer</label>
              <input type="text" className="form-input" placeholder="Manufacturer name" {...register('manufacturer')} />
            </div>

            <div className="form-group">
              <label className="form-label">Expiry Date</label>
              <input type="date" className="form-input" {...register('expiry_date')} />
            </div>
          </div>

          {/* Options */}
          <h3 className="form-section-title">Options</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center' }}>
            <label className="checkbox-group">
              <input type="checkbox" {...register('is_active')} />
              <span>Active (visible on storefront)</span>
            </label>
            <label className="checkbox-group">
              <input type="checkbox" {...register('is_featured')} />
              <span>Featured Product</span>
            </label>
            <label className="checkbox-group">
              <input type="checkbox" {...register('requires_prescription')} />
              <span>Requires Prescription</span>
            </label>
          </div>

          {/* Images */}
          <h3 className="form-section-title">Product Images</h3>
          <p className="form-help" style={{ marginBottom: '16px' }}>Drag and drop or click to upload. First image becomes the thumbnail. Maximum 10 images.</p>

          <div 
            className={cn('image-upload', dragging && 'dragover')}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('image-upload')?.click()}
          >
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              multiple
              max={10}
              onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
              style={{ display: 'none' }}
            />
            <Image className="image-upload-icon" size={64} />
            <p className="image-upload-text">{dragging ? 'Drop images here...' : 'Click or drag to upload images'}</p>
            <p className="image-upload-hint">PNG, JPG, WebP up to 10MB each. Max 10 images.</p>
          </div>

          {(uploadedImages.length + existingImages.length) > 0 && (
            <div className="uploaded-images">
              {existingImages.map((preview, index) => (
                <div key={index} className="uploaded-image">
                  <img src={preview} alt={`Product image ${index + 1}`} />
                  <button type="button" className="remove-image" onClick={() => removeImage(index, index >= uploadedImages.length)} aria-label="Remove image">
                    <X size={16} />
                  </button>
                  {index === 0 && <span style={{ position: 'absolute', bottom: '6px', left: '6px', background: 'var(--primary)', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>Thumbnail</span>}
                </div>
              ))}
            </div>
          )}

          {/* SEO */}
          <h3 className="form-section-title">SEO Settings</h3>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Meta Title</label>
              <input type="text" className="form-input" placeholder="Product name - Generous Mediwaves" maxLength={60} {...register('meta_title')} />
              <p className="form-help">{watch('meta_title')?.length || 0}/60 characters</p>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Meta Description</label>
              <textarea className="form-textarea" placeholder="Brief description for search engines" rows={3} maxLength={160} {...register('meta_description')} />
              <p className="form-help">{watch('meta_description')?.length || 0}/160 characters</p>
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <Link to="/admin/products" className="btn btn-outline">
              <ArrowLeft size={18} style={{ marginRight: '8px' }} />
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="loading-spinner" size={18} style={{ marginRight: '8px' }} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} style={{ marginRight: '8px' }} />
                  {isEditing ? 'Update Product' : 'Create Product'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

