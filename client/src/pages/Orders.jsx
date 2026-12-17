import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from '../axiosConfig';
import { UserContext } from '../context/UserContext';
import {
  History,
  ChevronDown,
  ChevronUp,
  Package,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import HardwareImage from '../components/ui/HardwareImage';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const { user } = useContext(UserContext);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get('/api/orders');
        setOrders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  if (!user) {
    return (
      <div className="orders-gate container">
        <div className="orders-gate-card surface-card">
          <h1>Sign in required</h1>
          <p>Sign in to view your past hardware orders and tracking details.</p>
          <Link to="/login" className="btn-primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="hd-loading-center">
        <div className="hd-spinner" />
        <span>Loading order history…</span>
      </div>
    );
  }

  return (
    <div className="orders-page container">
      <header className="orders-header">
        <div>
          <h1>Order history</h1>
          <p className="orders-count mono">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>
        <Link to="/products" className="btn-secondary">
          Browse catalog
        </Link>
      </header>

      {orders.length === 0 ? (
        <div className="orders-empty surface-card">
          <History size={36} strokeWidth={1.5} aria-hidden="true" />
          <h2>No orders yet</h2>
          <p>Completed purchases and hardware dispatches will appear here.</p>
          <Link to="/products" className="btn-primary">
            Browse hardware
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((op) => {
            const isOpen = Boolean(expanded[op.id]);
            const statusClass = (op.status || 'pending').toLowerCase();
            return (
              <article
                key={op.id}
                className={`order-card surface-card ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="order-summary-row"
                  aria-expanded={isOpen}
                  onClick={() => toggle(op.id)}
                >
                  <div className="order-id-col">
                    <span className="order-id mono">
                      #{String(op.id).substring(0, 8)}
                    </span>
                    <span className="order-date mono">
                      {new Date(op.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="order-meta-col">
                    <span className={`order-status-pill is-${statusClass}`}>
                      {op.status}
                    </span>
                    <span className="order-total mono">
                      ₹{Number(op.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                    {isOpen ? (
                      <ChevronUp size={18} strokeWidth={1.6} />
                    ) : (
                      <ChevronDown size={18} strokeWidth={1.6} />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="order-details-body">
                    <div className="order-items-block">
                      <h4>
                        <Package size={15} strokeWidth={1.6} aria-hidden="true" />
                        <span>Items</span>
                      </h4>
                      <div className="order-items-grid">
                        {(op.items || []).map((item) => (
                          <div key={item.id} className="order-line-item">
                            <HardwareImage product={item.product} alt={item.product?.name} />
                            <div>
                              <p className="order-item-name">
                                {item.product?.name || 'Hardware unit'}
                              </p>
                              <p className="order-item-qty mono">
                                {item.quantity} × ₹{Number(item.price || 0).toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="order-address-grid">
                      <div className="order-info-panel">
                        <h4>
                          <Truck size={15} strokeWidth={1.6} aria-hidden="true" />
                          <span>Shipping address</span>
                        </h4>
                        <p>{op.shippingAddress?.name || user.name}</p>
                        <p>
                          {[op.shippingAddress?.street, op.shippingAddress?.city]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                        <p>
                          {[op.shippingAddress?.state, op.shippingAddress?.zipCode]
                            .filter(Boolean)
                            .join(' ')}
                        </p>
                      </div>

                      <div className="order-info-panel">
                        <h4>
                          <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
                          <span>Payment</span>
                        </h4>
                        <p>Method: {op.paymentMethod || 'Standard checkout'}</p>
                        <p className="mono">Ref: {op.paymentId || 'Pending reference'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
