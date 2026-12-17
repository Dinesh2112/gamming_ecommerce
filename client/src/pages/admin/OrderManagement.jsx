import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../context/UserContext';
import { Navigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import AdminNav from './AdminNav';
import './Dashboard.css';

const MOCK_ORDERS = [
  {
    id: '1',
    user: { id: 'user1', name: 'Rahul Sharma', email: 'rahul.sharma@example.com', phone: '+91 9876543210' },
    products: [
      { id: 'prod1', name: 'Gaming Laptop XR5000', price: 89999.99, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302' },
    ],
    totalAmount: 89999.99,
    status: 'delivered',
    paymentMethod: 'Credit Card',
    paymentStatus: 'paid',
    createdAt: '2026-01-15T10:30:00Z',
    shippingAddress: { addressLine1: '123 Vikaspuri', city: 'New Delhi', state: 'Delhi', postalCode: '110018', country: 'India' },
    trackingNumber: 'IND12345678901',
    deliveryNotes: 'Leave at reception if unavailable',
  },
];

const OrderManagement = () => {
  const { user } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/admin/orders`, {
        headers: { 'x-auth-token': localStorage.getItem('token') },
        signal: AbortSignal.timeout(5000),
      });
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        if (response.ok) {
          setOrders(data);
          setApiAvailable(true);
          return;
        }
        throw new Error(data.message || 'Failed to fetch orders');
      }
      throw new Error('Backend API returned non-JSON response');
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(`${err.message}. Showing sample mode.`);
      setApiAvailable(false);
      setOrders(MOCK_ORDERS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ADMIN') fetchOrders();
  }, [user]);

  const updateOrderStatus = async (orderId, newStatus) => {
    if (!apiAvailable) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status: newStatus });
      return;
    }

    try {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
        body: JSON.stringify({ status: newStatus }),
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        fetchOrders();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update order status');
      }
    } catch (err) {
      setError(`${err.message}. Switched to local sample state.`);
      setApiAvailable(false);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    }
  };

  const getFilteredOrders = () =>
    filterStatus === 'all' ? orders : orders.filter((o) => o.status === filterStatus);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const stats = {
    total: orders.length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    processing: orders.filter((o) => o.status === 'processing').length,
    pending: orders.filter((o) => o.status === 'pending').length,
    totalRevenue: orders.reduce(
      (sum, o) => (o.paymentStatus === 'paid' ? sum + (o.totalAmount || 0) : sum),
      0
    ),
  };

  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;

  const filteredOrders = getFilteredOrders();

  return (
    <div className="admin-page container">
      <AdminNav />

      <header className="admin-header">
        <div>
          <h1>Orders</h1>
          <p className="admin-subtitle">Track dispatches and update fulfillment status.</p>
        </div>

        <div className="admin-toolbar">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="hd-select admin-select-sm"
            aria-label="Filter orders by status"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>

          <button type="button" className="btn-secondary admin-btn-sm" onClick={fetchOrders}>
            <RefreshCw size={14} strokeWidth={1.6} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {!apiAvailable && error && (
        <div className="admin-notice" role="status">
          <AlertTriangle size={16} strokeWidth={1.6} />
          <span>{error}</span>
        </div>
      )}

      <div className="admin-metrics-grid">
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Total orders</span></div>
          <p className="admin-stat-value mono">{stats.total}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Paid revenue</span></div>
          <p className="admin-stat-value mono">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Delivered</span></div>
          <p className="admin-stat-value mono">{stats.delivered}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Processing</span></div>
          <p className="admin-stat-value mono">{stats.processing}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Pending</span></div>
          <p className="admin-stat-value mono">{stats.pending}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="hd-loading-center">
          <div className="hd-spinner" />
          <span>Loading orders…</span>
        </div>
      ) : (
        <div className="admin-panel surface-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="admin-empty-cell">
                      No orders match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="mono">#{String(order.id).substring(0, 8)}</td>
                      <td>
                        <div>{order.user?.name || 'Customer'}</div>
                        <div className="admin-cell-sub">{order.user?.email}</div>
                      </td>
                      <td className="mono">{formatDate(order.createdAt)}</td>
                      <td className="mono">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</td>
                      <td>
                        <div>{order.paymentMethod || 'Standard'}</div>
                        <span className={`admin-badge ${order.paymentStatus || ''}`}>
                          {order.paymentStatus || 'pending'}
                        </span>
                      </td>
                      <td>
                        <span className={`admin-badge status-${(order.status || '').toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions-cell">
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsModalOpen(true);
                            }}
                          >
                            Details
                          </button>
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className="hd-select admin-select-sm"
                            aria-label={`Update status for order ${order.id}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && selectedOrder && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <header className="admin-modal-header">
              <h2>Order #{String(selectedOrder.id).substring(0, 8)}</h2>
              <button
                type="button"
                className="astryx-icon-close"
                aria-label="Close order details"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </header>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <h3>Customer</h3>
                  <p>{selectedOrder.user?.name}</p>
                  <p>{selectedOrder.user?.email}</p>
                  <p className="mono">{selectedOrder.user?.phone}</p>
                </div>

                <div className="admin-detail-box">
                  <h3>Shipping address</h3>
                  <p>{selectedOrder.shippingAddress?.addressLine1 || selectedOrder.shippingAddress?.street}</p>
                  <p>
                    {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                    {selectedOrder.shippingAddress?.postalCode || selectedOrder.shippingAddress?.zipCode}
                  </p>
                  <p>{selectedOrder.shippingAddress?.country}</p>
                </div>

                <div className="admin-detail-box">
                  <h3>Payment</h3>
                  <p>Method: {selectedOrder.paymentMethod}</p>
                  <p>Status: {selectedOrder.paymentStatus}</p>
                  <p className="mono">
                    Total: ₹{Number(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="admin-panel surface-card">
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Qty</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedOrder.products || selectedOrder.items || []).map((product, idx) => (
                        <tr key={product.id || idx}>
                          <td>{product.name || product.product?.name}</td>
                          <td className="mono">₹{Number(product.price || 0).toLocaleString('en-IN')}</td>
                          <td className="mono">{product.quantity}</td>
                          <td className="mono">
                            ₹{Number((product.price || 0) * (product.quantity || 1)).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
