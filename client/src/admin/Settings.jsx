import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Save, Image, X, CheckCircle } from 'lucide-react';
import { settingsAPI } from '../../utils/api';
import { cn } from '../../utils/helpers';
import toast from 'react-hot-toast';

const SETTING_GROUPS = {
  general: { label: 'General Settings', icon: '🏪' },
  appearance: { label: 'Appearance', icon: '🎨' },
  contact: { label: 'Contact Information', icon: '📞' },
  commerce: { label: 'Commerce Settings', icon: '💰' },
  seo: { label: 'SEO & Analytics', icon: '🔍' }
};

export default function Settings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [logoPreview, setLogoPreview] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: {}
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await settingsAPI.getAdmin();
      const settingsObj = {};
      res.data.forEach(s => {
        if (s.type === 'json') {
          settingsObj[s.key] = JSON.parse(s.value || '{}');
        } else {
          settingsObj[s.key] = s.value;
        }
      });
      setSettings(settingsObj);
      reset(settingsObj);
      if (settingsObj.site_logo) setLogoPreview(settingsObj.site_logo);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setLogoPreview(preview);
      setValue('site_logo', file);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      // Handle file upload separately
      const logoFile = data.site_logo instanceof File ? data.site_logo : null;
      const settingsToSave = { ...data };
      delete settingsToSave.site_logo;

      // Save regular settings
      for (const [key, value] of Object.entries(settingsToSave)) {
        const type = typeof value === 'boolean' ? 'boolean' : 
                     typeof value === 'number' ? 'number' : 'string';
        await settingsAPI.update(key, value, type);
      }

      // Upload logo if changed
      if (logoFile) {
        await settingsAPI.uploadLogo(logoFile);
      }

      toast.success('Settings saved successfully');
      fetchSettings();
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const renderSettingField = (key, setting, group) => {
    const { type = 'string', label, description, options } = setting;
    const error = errors[key];

    const commonProps = {
      id: key,
      name: key,
      disabled: loading,
      'aria-describedby': description ? `${key}-help` : undefined,
      'aria-invalid': !!error
    };

    switch (type) {
      case 'boolean':
        return (
          <label key={key} className="checkbox-group">
            <input type="checkbox" {...register(key)} {...commonProps} />
            <span>{label}</span>
          </label>
        );
      case 'number':
        return (
          <div key={key}>
            <label htmlFor={key} className="form-label">{label} {setting.required && <span style={{ color: 'var(--error)' }}>*</span>}</label>
            <input type="number" className={cn('form-input', error && 'form-input-error')} {...register(key, { valueAsNumber: true })} {...commonProps} />
            {error && <p className="form-error">{error.message}</p>}
            {description && <p id={`${key}-help`} className="form-help">{description}</p>}
          </div>
        );
      case 'json':
        return (
          <div key={key} style={{ gridColumn: '1 / -1' }}>
            <label htmlFor={key} className="form-label">{label} {setting.required && <span style={{ color: 'var(--error)' }}>*</span>}</label>
            <textarea className={cn('form-textarea', error && 'form-input-error')} {...register(key)} {...commonProps} rows={5} placeholder="Enter valid JSON" />
            {error && <p className="form-error">{error.message}</p>}
            {description && <p id={`${key}-help`} className="form-help">{description}</p>}
          </div>
        );
      case 'select':
        return (
          <div key={key}>
            <label htmlFor={key} className="form-label">{label} {setting.required && <span style={{ color: 'var(--error)' }}>*</span>}</label>
            <select className={cn('form-input', error && 'form-input-error')} {...register(key)} {...commonProps}>
              {options?.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            {error && <p className="form-error">{error.message}</p>}
            {description && <p id={`${key}-help`} className="form-help">{description}</p>}
          </div>
        );
      case 'image':
        return (
          <div key={key} style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">{label}</label>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="image-upload" onClick={() => document.getElementById(key)?.click()} style={{ width: '120px', height: '120px', minWidth: '120px', padding: '8px' }}>
                <input id={key} type="file" accept="image/*" onChange={handleLogoChange} style={{ display: 'none' }} />
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
                ) : (
                  <>
                    <Image className="image-upload-icon" size={32} />
                    <p className="image-upload-text" style={{ fontSize: '0.8rem' }}>Upload</p>
                  </>
                )}
              </div>
              {logoPreview && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLogoPreview(null); setValue(key, ''); }}>
                  <X size={16} style={{ marginRight: '6px' }} />
                  Remove
                </button>
              )}
            </div>
            {description && <p className="form-help">{description}</p>}
          </div>
        );
      case 'color':
        return (
          <div key={key}>
            <label htmlFor={key} className="form-label">{label}</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input type="color" id={key} className="color-input" {...register(key)} {...commonProps} />
              <input type="text" className="form-input" style={{ flex: 1, textTransform: 'uppercase' }} value={watch(key) || ''} onChange={(e) => setValue(key, e.target.value)} placeholder="#000000" />
            </div>
            {description && <p className="form-help">{description}</p>}
          </div>
        );
      default: // text, textarea, email, url
        return (
          <div key={key}>
            <label htmlFor={key} className="form-label">{label} {setting.required && <span style={{ color: 'var(--error)' }}>*</span>}</label>
            {type === 'textarea' ? (
              <textarea className={cn('form-textarea', error && 'form-input-error')} {...register(key)} {...commonProps} rows={3} />
            ) : (
              <input type={type} className={cn('form-input', error && 'form-input-error')} {...register(key)} {...commonProps} />
            )}
            {error && <p className="form-error">{error.message}</p>}
            {description && <p id={`${key}-help`} className="form-help">{description}</p>}
          </div>
        );
    }
  };

  // Define setting schemas for each group
  const settingSchemas = {
    general: [
      { key: 'site_name', type: 'text', label: 'Site Name', required: true, description: 'Your pharmacy name displayed across the site' },
      { key: 'site_tagline', type: 'text', label: 'Site Tagline', description: 'Short tagline shown under the logo' },
      { key: 'site_logo', type: 'image', label: 'Site Logo', description: 'Logo displayed in header and emails (recommended: 200x200px)' }
    ],
    appearance: [
      { key: 'primary_color', type: 'color', label: 'Primary Color', description: 'Main brand color for buttons, links, etc.' },
      { key: 'secondary_color', type: 'color', label: 'Secondary Color', description: 'Secondary brand color for accents' },
      { key: 'accent_color', type: 'color', label: 'Accent Color', description: 'Accent color for highlights and CTAs' },
      { key: 'background_color', type: 'color', label: 'Background Color', description: 'Main page background color' },
      { key: 'text_color', type: 'color', label: 'Text Color', description: 'Primary text color' }
    ],
    contact: [
      { key: 'contact_phone', type: 'tel', label: 'Phone Number', required: true, description: 'Customer support phone number' },
      { key: 'contact_email', type: 'email', label: 'Email Address', required: true, description: 'Customer support email' },
      { key: 'contact_address', type: 'textarea', label: 'Physical Address', required: true, description: 'Business address for contact page' }
    ],
    commerce: [
      { key: 'free_shipping_threshold', type: 'number', label: 'Free Shipping Threshold', required: true, description: 'Minimum order amount for free shipping (in base currency)' },
      { key: 'currency_symbol', type: 'text', label: 'Currency Symbol', required: true, description: 'Currency symbol displayed with prices' },
      { key: 'tax_rate', type: 'number', label: 'Tax Rate (%)', required: true, description: 'Tax percentage applied to orders', step: '0.01' }
    ],
    seo: [
      { key: 'meta_title_template', type: 'text', label: 'Meta Title Template', description: 'Template for page titles. Use {page} for page title, {site} for site name' },
      { key: 'meta_description_default', type: 'textarea', label: 'Default Meta Description', description: 'Default description for pages without custom meta' },
      { key: 'google_analytics_id', type: 'text', label: 'Google Analytics ID', description: 'GA4 Measurement ID (G-XXXXXXXXXX)' },
      { key: 'facebook_pixel_id', type: 'text', label: 'Facebook Pixel ID', description: 'Meta Pixel ID for tracking' }
    ]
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
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>Settings</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Configure your pharmacy website settings</p>
        </div>
        <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={saving || !isDirty}>
          {saving ? (
            <>
              <Loader2 className="loading-spinner" size={18} style={{ marginRight: '8px' }} />
              Saving...
            </>
          ) : (
            <>
              <Save size={18} style={{ marginRight: '8px' }} />
              Save Changes
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Settings Tabs */}
        <nav className="settings-tabs" role="tablist" aria-label="Settings categories">
          {Object.entries(SETTING_GROUPS).map(([key, group]) => (
            <button
              key={key}
              role="tab"
              aria-selected={activeTab === key}
              aria-controls={`panel-${key}`}
              id={`tab-${key}`}
              className={cn('settings-tab', activeTab === key && 'active')}
              onClick={() => setActiveTab(key)}
            >
              <span style={{ marginRight: '8px' }}>{group.icon}</span>
              {group.label}
            </button>
          ))}
        </nav>

        {/* Tab Panels */}
        {Object.entries(SETTING_GROUPS).map(([key, group]) => (
          <div
            key={key}
            role="tabpanel"
            id={`panel-${key}`}
            aria-labelledby={`tab-${key}`}
            className={cn('settings-panel', activeTab === key && 'active')}
            hidden={activeTab !== key}
          >
            <div className="setting-group">
              <h3 className="setting-group-title">{group.icon} {group.label}</h3>
              <div className="form-grid">
                {settingSchemas[key].map(setting => renderSettingField(setting.key, setting, group))}
              </div>
            </div>
          </div>
        ))}

        {/* Save Button at Bottom */}
        <div className="form-actions" style={{ marginTop: '32px', position: 'sticky', bottom: '0', background: 'var(--surface)', padding: '24px 0 0', borderTop: '1px solid var(--border-light)' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving || !isDirty} style={{ minWidth: '200px' }}>
            {saving ? (
              <>
                <Loader2 className="loading-spinner" size={18} style={{ marginRight: '8px' }} />
                Saving All Settings...
              </>
            ) : (
              <>
                <Save size={18} style={{ marginRight: '8px' }} />
                Save All Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

