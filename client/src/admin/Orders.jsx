import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronLeft, ChevronRight, Eye, Truck, CheckCircle, XCircle, Clock, Loader2, MoreVertical } from 'lucide-react';
import { ordersAPI } from '../../utils/api';
import { formatCurrency, formatDateTime, cn, getStatusColor, getPaymentStatusColor } from '../../utils/helpers';
import { TableSkeleton } from '../../components/Loading';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' }
];

const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'All Payment Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' }
];

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState(searchParams.get('payment_status') || '');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const params = { page, limit };
        if (statusFilter) params.status = statusFilter;
        if (paymentStatusFilter) params.payment_status = paymentStatusFilter;
        
        const res = await ordersAPI.getAdmin(params);
        setOrders(res.data.orders);
        setTotal(res.data.total);
      } catch (error) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    }, 300),
    [page, statusFilter, paymentStatusFilter]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (paymentStatusFilter) params.set('payment_status', paymentStatusFilter);
    setSearchParams(params, { replace: true });
    setPage(1);
  }, [statusFilter, paymentStatusFilter, setSearchParams]);

  const handleStatusChange = async (orderId, newStatus, newPaymentStatus) => {
    setUpdatingId(orderId);
    try {
      await ordersAPI.update(orderId, { status: newStatus, payment_status: newPaymentStatus });
      toast.success('Order updated successfully');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusOptions = (currentStatus) => {
    const flow = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = flow.indexOf(currentStatus);
    return flow.slice(0, currentIndex + 2).filter(s => s !== currentStatus);
  };

  return (
    <div>
      <div className="data-table-header">
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px', alignItems: 'center', width: '100%' }}>
          <h2 className="data-table-title">Orders ({total})</h2>
        </div>

        {/* Filters */}
        <div className="card" style={{ marginTop: '16px', padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'end' }}>
            <div style={{ minWidth: '180px' }}>
              <label className="form-label">Order Status</label>
              <select className="form-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div style={{ minWidth: '180px' }}>
              <label className="form-label">Payment Status</label>
              <select className="form-input" value={paymentStatusFilter} onChange={(e) => setPaymentStatusFilter(e.target.value)}>
                {PAYMENT_STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="data-table-container">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : orders.length > 0 ? (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '120px' }}>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th style={{ width: '140px' }}>Total</th>
                    <th style={{ width: '140px' }}>Order Status</th>
                    <th style={{ width: '140px' }}>Payment Status</th>
                    <th style={{ width: '140px' }}>Date</th>
                    <th style={{ width: '140px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{order.id.slice(0, 8).toUpperCase()}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{order.user_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.user_email}</div>
                      </td>
                      <td>
                        {order.items?.map((item, idx) => (
                          <div key={idx} style={{ fontSize: '0.85rem' }}>
                            {item.name} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(order.total)}</td>
                      <td>
                        <select
                          className="form-input"
                          style={{ width: 'auto', padding: '6px 32px 6px 12px', fontSize: '0.85rem' }}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value, order.payment_status)}
                          disabled={updatingId === order.id}
                        >
                          {STATUS_OPTIONS.filter(o => o.value).map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          className="form-input"
                          style={{ width: 'auto', padding: '6px 32px 6px 12px', fontSize: '0.85rem' }}
                          value={order.payment_status}
                          onChange={(e) => handleStatusChange(order.id, order.status, e.target.value)}
                          disabled={updatingId === order.id}
                        >
                          {PAYMENT_STATUS_OPTIONS.filter(o => o.value).map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </td>
                      <td>{formatDateTime(order.created_at)}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn" aria-label="View order details" title="View Details">
                            <Eye size={18} />
                          </button>
                          <button className="action-btn" aria-label="Print invoice" title="Print Invoice">
                            <Truck size={18} />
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
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} orders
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
            <Search size={64} style={{ color: 'var(--border)', marginBottom: '16px' }} />
            <h3>No orders found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {statusFilter || paymentStatusFilter ? 'Try adjusting your filters' : 'Orders will appear here when customers make purchases'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

