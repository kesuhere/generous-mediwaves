import { useLoaderData, Link } from 'react-router-dom';
import { CheckCircle, Truck, Package, Mail, Phone, ArrowLeft, Download } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/helpers';

export async function loader({ params }) {
  // In a real app, you'd fetch order details from API
  // For now, we'll use mock data based on the order ID
  return { orderId: params.id };
}

export default function OrderSuccess() {
  const { orderId } = useLoaderData();

  return (
    <div style={{ padding: '60px 20px', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ maxWidth: '600px', width: '100%', padding: '48px', textAlign: 'center' }}>
        <div style={{ 
          width: '100px', 
          height: '100px', 
          borderRadius: '50%', 
          background: 'var(--success-light)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          margin: '0 auto 24px',
          color: 'var(--success)'
        }}>
          <CheckCircle size={48} />
        </div>

        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Order Placed Successfully!</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Thank you for your order. We've sent a confirmation email with your order details.
        </p>

        <div className="card" style={{ background: 'var(--border-light)', textAlign: 'left', marginBottom: '32px' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Package size={20} />
              Order Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Order ID</p>
                <p style={{ fontWeight: 600, fontFamily: 'monospace' }}>{orderId}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Order Date</p>
                <p style={{ fontWeight: 600 }}>{formatDateTime(new Date().toISOString())}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status</p>
                <p style={{ fontWeight: 600 }}>
                  <span className="badge badge-primary">Confirmed</span>
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Payment</p>
                <p style={{ fontWeight: 600 }}>
                  <span className="badge badge-warning">Pending</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', marginBottom: '32px' }}>
          <Link to="/account/orders" className="btn btn-primary">
            <Package size={18} style={{ marginRight: '8px' }} />
            View Order Details
          </Link>
          <Link to="/" className="btn btn-outline">
            <ArrowLeft size={18} style={{ marginRight: '8px' }} />
            Continue Shopping
          </Link>
        </div>

        <div style={{ 
          background: 'rgba(0, 109, 119, 0.05)', 
          border: '1px solid rgba(0, 109, 119, 0.1)', 
          borderRadius: 'var(--radius)', 
          padding: '24px',
          textAlign: 'left'
        }}>
          <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={20} />
            What happens next?
          </h4>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <li className="flex-center gap-2">
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>1</span>
              <span>We'll confirm your order via email and SMS</span>
            </li>
            <li className="flex-center gap-2">
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--border-light)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>2</span>
              <span>Our pharmacy team will verify and prepare your order</span>
            </li>
            <li className="flex-center gap-2">
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--border-light)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>3</span>
              <span>You'll receive tracking info once shipped</span>
            </li>
            <li className="flex-center gap-2">
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--border-light)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>4</span>
              <span>Delivery within 2-5 business days</span>
            </li>
          </ul>
        </div>

        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-light)' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Need help with your order?</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center' }}>
            <a href="mailto:support@generousmediwaves.com" className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <Mail size={18} /> support@generousmediwaves.com
            </a>
            <a href="tel:+9118001234567" className="flex-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <Phone size={18} /> +91 1800-123-4567
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}