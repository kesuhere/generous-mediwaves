import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CreditCard, Truck, Shield, RotateCcw, Headphones, Lock, User, Mail, MapPin, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, cn } from '../utils/helpers';
import { ordersAPI } from '../utils/api';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order', icon: '💵' },
  { id: 'upi', label: 'UPI / Net Banking', desc: 'Instant payment via UPI or net banking', icon: '📱' },
  { id: 'card', label: 'Credit / Debit Card', desc: 'Secure card payment via Razorpay', icon: '💳' },
  { id: 'wallet', label: 'Wallet', desc: 'Pay using your wallet balance', icon: '👛' }
];

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getSubtotal, getCartItems, clearCart, hasPrescriptionItems } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [step, setStep] = useState('shipping');
  const [processing, setProcessing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('cod');
  const [prescriptionFiles, setPrescriptionFiles] = useState([]);

  const subtotal = getSubtotal();
  const tax = subtotal * 0.18;
  const shipping = subtotal >= 500 ? 0 : 50;
  const total = subtotal + tax + shipping;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: isAuthenticated && user ? {
      email: user.email,
      name: user.name,
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      landmark: ''
    } : {}
  });

  const watchedValues = watch();

  // Pre-fill address if user has one saved (would come from API)
  useEffect(() => {
    if (isAuthenticated && user) {
      // Could fetch saved addresses here
    }
  }, [isAuthenticated, user]);

  const validateStep = () => {
    if (step === 'shipping') {
      const required = ['name', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
      return required.every(field => watchedValues[field]?.trim());
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step === 'shipping') setStep('payment');
      else if (step === 'payment') setStep('review');
    } else {
      toast.error('Please fill in all required fields');
    }
  };

  const handleBack = () => {
    if (step === 'payment') setStep('shipping');
    else if (step === 'review') setStep('payment');
  };

  const handleSubmitOrder = async (data) => {
    if (hasPrescriptionItems() && prescriptionFiles.length === 0) {
      toast.error('Prescription required for some items. Please upload prescription.', { duration: 5000 });
      return;
    }

    setProcessing(true);
    try {
      const orderData = {
        items: getCartItems(),
        user_email: data.email,
        user_name: data.name,
        user_phone: data.phone,
        user_address: `${data.address}, ${data.landmark ? data.landmark + ', ' : ''}${data.city}, ${data.state} - ${data.pincode}`,
        payment_method: selectedPayment,
        notes: data.notes || ''
      };

      const res = await ordersAPI.create(orderData);
      clearCart();
      navigate(`/order-success/${res.data.id}`);
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div className="empty-cart-icon" style={{ margin: '0 auto 24px' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Add some products before checking out.</p>
          <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  const progressSteps = [
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'review', label: 'Review', icon: CheckCircle }
  ];

  return (
    <div className="checkout-page">
      <div className="container">
        {/* Progress Steps */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '14px', left: '0', right: '0', height: '2px', background: 'var(--border)', zIndex: 1 }} />
            {progressSteps.map((stepItem, index) => {
              const isActive = progressSteps.findIndex(s => s.id === step) >= index;
              const isCurrent = step === stepItem.id;
              return (
                <div key={stepItem.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2, flex: 1 }}>
                  <div className={cn(
                    'flex-center',
                    'w-10 h-10 rounded-full',
                    'transition-all duration-300',
                    isActive ? 'bg-primary text-white border-primary' : 'bg-surface text-text-muted border-border',
                    isCurrent && 'ring-4 ring-primary/20'
                  )} style={{ 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: '50%', 
                    border: '2px solid',
                    background: isActive ? 'var(--primary)' : 'var(--surface)',
                    color: isActive ? 'white' : 'var(--text-muted)',
                    borderColor: isActive ? 'var(--primary)' : 'var(--border)'
                  }}>
                    <stepItem.icon size={isCurrent ? 22 : 20} />
                  </div>
                  <span style={{ marginTop: '8px', fontSize: '0.85rem', fontWeight: isCurrent ? 600 : 400, color: isActive ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {stepItem.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="checkout-layout">
          {/* Form Section */}
          <div>
            <form onSubmit={handleSubmit(handleSubmitOrder)}>
              {/* Shipping Step */}
              {step === 'shipping' && (
                <div className="form-card" style={{ animation: 'fadeIn 0.3s ease' }}>
                  <div className="form-card-header">
                    <h2 className="form-card-title">Shipping Information</h2>
                    <p className="form-card-subtitle">Enter your delivery address</p>
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Full Name <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="text"
                        className={cn('form-input', errors.name && 'form-input-error')}
                        placeholder="John Doe"
                        {...register('name', { required: 'Name is required' })}
                      />
                      {errors.name && <p className="form-error">{errors.name.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="email"
                        className={cn('form-input', errors.email && 'form-input-error')}
                        placeholder="john@example.com"
                        {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email address' } })}
                      />
                      {errors.email && <p className="form-error">{errors.email.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="tel"
                        className={cn('form-input', errors.phone && 'form-input-error')}
                        placeholder="+91 98765 43210"
                        {...register('phone', { required: 'Phone is required' })}
                      />
                      {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Address <span style={{ color: 'var(--error)' }}>*</span></label>
                      <textarea
                        className={cn('form-textarea', errors.address && 'form-input-error')}
                        placeholder="House/Building number, Street name, Area"
                        rows={2}
                        {...register('address', { required: 'Address is required' })}
                      />
                      {errors.address && <p className="form-error">{errors.address.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">City <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="text"
                        className={cn('form-input', errors.city && 'form-input-error')}
                        placeholder="Mumbai"
                        {...register('city', { required: 'City is required' })}
                      />
                      {errors.city && <p className="form-error">{errors.city.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">State <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="text"
                        className={cn('form-input', errors.state && 'form-input-error')}
                        placeholder="Maharashtra"
                        {...register('state', { required: 'State is required' })}
                      />
                      {errors.state && <p className="form-error">{errors.state.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">PIN Code <span style={{ color: 'var(--error)' }}>*</span></label>
                      <input
                        type="text"
                        className={cn('form-input', errors.pincode && 'form-input-error')}
                        placeholder="400001"
                        maxLength={6}
                        {...register('pincode', { required: 'PIN code is required', pattern: { value: /^\d{6}$/, message: 'Invalid PIN code' } })}
                      />
                      {errors.pincode && <p className="form-error">{errors.pincode.message}</p>}
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Landmark (Optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Near XYZ Hospital, Opposite ABC Mall"
                        {...register('landmark')}
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={handleBack} disabled={step === 'shipping'}>
                      <ArrowLeft size={18} style={{ marginRight: '8px' }} />
                      Back
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      Continue to Payment
                      <ChevronRight size={18} style={{ marginLeft: '8px' }} />
                    </button>
                  </div>
                </div>
              )}

              {/* Payment Step */}
              {step === 'payment' && (
                <div className="form-card" style={{ animation: 'fadeIn 0.3s ease' }}>
                  <div className="form-card-header">
                    <h2 className="form-card-title">Payment Method</h2>
                    <p className="form-card-subtitle">Choose how you'd like to pay</p>
                  </div>

                  <div className="payment-methods">
                    {PAYMENT_METHODS.map(method => (
                      <label 
                        key={method.id} 
                        className={cn('payment-option', selectedPayment === method.id && 'selected')}
                      >
                        <input
                          type="radio"
                          name="payment_method"
                          value={method.id}
                          checked={selectedPayment === method.id}
                          onChange={() => setSelectedPayment(method.id)}
                        />
                        <span className="payment-option-icon" style={{ fontSize: '1.5rem' }}>{method.icon}</span>
                        <div className="payment-option-label">
                          <span className="payment-option-title">{method.label}</span>
                          <span className="payment-option-desc">{method.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="form-group" style={{ marginTop: '24px' }}>
                    <label className="form-label">Order Notes (Optional)</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Special delivery instructions, prescription details, etc."
                      rows={3}
                      {...register('notes')}
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={handleBack}>
                      <ArrowLeft size={18} style={{ marginRight: '8px' }} />
                      Back
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      Continue to Review
                      <ChevronRight size={18} style={{ marginLeft: '8px' }} />
                    </button>
                  </div>
                </div>
              )}

              {/* Review Step */}
              {step === 'review' && (
                <div className="form-card" style={{ animation: 'fadeIn 0.3s ease' }}>
                  <div className="form-card-header">
                    <h2 className="form-card-title">Review Your Order</h2>
                    <p className="form-card-subtitle">Please verify all details before placing your order</p>
                  </div>

                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Shipping Address</h3>
                    <div style={{ background: 'var(--border-light)', borderRadius: 'var(--radius)', padding: '20px' }}>
                      <p style={{ fontWeight: 600, marginBottom: '8px' }}>{watchedValues.name}</p>
                      <p style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>{watchedValues.email}</p>
                      <p style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>{watchedValues.phone}</p>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                        {watchedValues.address}
                        {watchedValues.landmark && <> <br /> {watchedValues.landmark} </>}
                        <br />
                        {watchedValues.city}, {watchedValues.state} - {watchedValues.pincode}
                      </p>
                    </div>
                  </div>

                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Payment Method</h3>
                    <div className="card" style={{ padding: '20px' }}>
                      {PAYMENT_METHODS.map(m => (
                        <div key={m.id} className={cn('flex-center gap-3', selectedPayment === m.id && 'text-primary')}>
                          <span style={{ fontSize: '1.5rem' }}>{m.icon}</span>
                          <div>
                            <p style={{ fontWeight: 500 }}>{m.label}</p>
                            <p className="payment-option-desc">{m.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Order Items</h3>
                    <div className="order-items">
                      {items.map(item => (
                        <div key={item.product_id} className="order-item">
                          <div className="order-item-image">
                            {item.thumbnail ? (
                              <img src={item.thumbnail} alt={item.name} />
                            ) : (
                              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="12" y1="8" x2="12" y2="16" />
                                  <line x1="8" y1="12" x2="16" y2="12" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="order-item-details">
                            <p className="order-item-name">{item.name}</p>
                            <div className="order-item-qty-price">
                              <span>Qty: {item.quantity}</span>
                              <span>{formatCurrency(item.price * item.quantity)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {hasPrescriptionItems() && (
                    <div className="alert alert-warning" style={{ marginBottom: '24px' }}>
                      <AlertCircle size={20} style={{ flexShrink: 0 }} />
                      <div>
                        <strong>Prescription Required:</strong> Some items in your order require a valid prescription. 
                        Please upload your prescription after placing the order or email it to prescriptions@generousmediwaves.com
                        with your order number.
                      </div>
                    </div>
                  )}

                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={handleBack}>
                      <ArrowLeft size={18} style={{ marginRight: '8px' }} />
                      Back
                    </button>
                    <button type="submit" className="btn btn-primary place-order-btn" disabled={processing}>
                      {processing ? (
                        <>
                          <Loading size="sm" style={{ color: 'white' }} />
                          Placing Order...
                        </>
                      ) : (
                        `Place Order - ${formatCurrency(total)}`
                      )}
                    </button>
                  </div>

                  <div className="secure-checkout">
                    <Lock size={16} />
                    <span>Your order is secured with 256-bit SSL encryption</span>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="order-summary">
            <h3>Order Summary</h3>
            
            <div className="order-items">
              {items.map(item => (
                <div key={item.product_id} className="order-item">
                  <div className="order-item-image">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.name} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-light)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="16" />
                          <line x1="8" y1="12" x2="16" y2="12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="order-item-details">
                    <p className="order-item-name">{item.name}</p>
                    <div className="order-item-qty-price">
                      <span>Qty: {item.quantity}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="order-total-row">
                <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="order-total-row">
                <span>Tax (18% GST)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="order-total-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="highlight">FREE</span> : formatCurrency(shipping)}</span>
              </div>
              <div className="order-total-row final">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-light)' }}>
              <h4 style={{ marginBottom: '16px', fontSize: '0.9rem' }}>Why shop with us?</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <li className="flex-center gap-2"><CheckCircle size={16} style={{ color: 'var(--success)' }} /> 100% Genuine Products</li>
                <li className="flex-center gap-2"><Truck size={16} style={{ color: 'var(--primary)' }} /> Free Shipping on ₹500+</li>
                <li className="flex-center gap-2"><Shield size={16} style={{ color: 'var(--primary)' }} /> Secure Payments</li>
                <li className="flex-center gap-2"><RotateCcw size={16} style={{ color: 'var(--primary)' }} /> Easy 7-Day Returns</li>
                <li className="flex-center gap-2"><Headphones size={16} style={{ color: 'var(--primary)' }} /> 24/7 Support</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}