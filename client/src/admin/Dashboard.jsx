import { useLoaderData } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Package, Tag, ShoppingCart, TrendingUp, AlertCircle, Clock, Users, DollarSign, Plus, ChevronRight, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { dashboardAPI } from '../utils/api';
import { formatCurrency, formatDate, cn, getStatusColor } from '../utils/helpers';
import { DashboardStatSkeleton, TableSkeleton } from '../components/Loading';

export async function loader() {
  const stats = await dashboardAPI.getStats();
  return { stats: stats.data };
}

export default function Dashboard() {
  const { stats } = useLoaderData();

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'primary',
      change: '+12%',
      changeType: 'positive',
      link: '/admin/products'
    },
    {
      title: 'Total Categories',
      value: stats.totalCategories,
      icon: Tag,
      color: 'secondary',
      change: '+3',
      changeType: 'positive',
      link: '/admin/categories'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'accent',
      change: '+8%',
      changeType: 'positive',
      link: '/admin/orders'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'success',
      change: '+15%',
      changeType: 'positive',
      link: '/admin/orders'
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'warning',
      change: 'Requires attention',
      changeType: stats.pendingOrders > 0 ? 'negative' : 'positive',
      link: '/admin/orders?status=pending'
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockProducts,
      icon: AlertCircle,
      color: 'error',
      change: 'Needs restocking',
      changeType: stats.lowStockProducts > 0 ? 'negative' : 'positive',
      link: '/admin/products?stock=low'
    }
  ];

  return (
    <div>
      <div className="dashboard-stats">
        {statCards.map((stat, index) => (
          <Link key={index} to={stat.link} className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className={cn('stat-icon', stat.color)}><stat.icon size={24} /></div>
            <div className="stat-info">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.title}</div>
              <div className={cn('stat-change', stat.changeType)}>
                {stat.changeType === 'positive' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                <span>{stat.change}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="dashboard-card-body">
            {stats.recentOrders && stats.recentOrders.length > 0 ? (
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map(order => (
                      <tr key={order.id}>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{order.id.slice(0, 8).toUpperCase()}</td>
                        <td>{order.user_name}</td>
                        <td>{order.items?.length || 0} items</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(order.total)}</td>
                        <td>
                          <span className={cn('badge', `badge-${getStatusColor(order.status)}`)}>{order.status}</span>
                        </td>
                        <td>{formatDate(order.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <ShoppingCart size={48} style={{ color: 'var(--border)', marginBottom: '16px' }} />
                <p>No recent orders</p>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Low Stock Alerts</h3>
            <Link to="/admin/products?stock=low" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="dashboard-card-body">
            <div className="low-stock-list">
              {stats.lowStockProducts > 0 ? (
                <>
                  <p style={{ padding: '16px 24px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-light)' }}>
                    {stats.lowStockProducts} products need restocking
                  </p>
                  {/*
                  {lowStockProducts.map(product => (
                    <div key={product.id} className="low-stock-item">
                      <div className="low-stock-info">
                        <div className="low-stock-image">
                          {product.thumbnail ? <img src={product.thumbnail} alt={product.name} /> : <Package size={24} style={{ color: 'var(--text-muted)' }} />}
                        </div>
                        <div className="low-stock-details">
                          <h4>{product.name}</h4>
                          <p>SKU: {product.sku || 'N/A'}</p>
                        </div>
                      </div>
                      <span className="low-stock-qty">{product.stock} left</span>
                    </div>
                  ))}
                  */}
                </>
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <CheckCircle size={48} style={{ color: 'var(--success)', marginBottom: '16px' }} />
                  <p>All products are well stocked!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '32px' }}>
        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ marginBottom: '24px' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <Link to="/admin/products/new" className="btn btn-primary">
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add New Product
            </Link>
            <Link to="/admin/categories" className="btn btn-outline">
              <Tag size={18} style={{ marginRight: '8px' }} />
              Manage Categories
            </Link>
            <Link to="/admin/pages" className="btn btn-outline">
              <FileText size={18} style={{ marginRight: '8px' }} />
              Edit Content Pages
            </Link>
            <Link to="/admin/settings" className="btn btn-outline">
              <Settings size={18} style={{ marginRight: '8px' }} />
              Site Settings
            </Link>
            <Link to="/admin/orders?status=pending" className="btn btn-accent">
              <Clock size={18} style={{ marginRight: '8px' }} />
              Process Pending Orders ({stats.pendingOrders})
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}