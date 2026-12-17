import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../context/UserContext';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Box,
  Users,
  TrendingUp,
  MessageSquare,
  ArrowUpRight,
  ClipboardList,
} from 'lucide-react';
import AdminNav from './AdminNav';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [data, setData] = useState({
    counts: { users: 0, orders: 0, products: 0, revenue: 0, chats: 0 },
    recentOrders: [],
    lowStockProducts: [],
  });
  const [loading, setLoading] = useState(true);
  const [offlineNotice, setOfflineNotice] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${backendUrl}/api/admin/dashboard-stats`, {
          headers: { 'x-auth-token': localStorage.getItem('token') },
        });
        if (res.ok) {
          const json = await res.json();
          setData({
            counts: json.counts || { users: 0, orders: 0, products: 0, revenue: 0, chats: 0 },
            recentOrders: json.recentOrders || [],
            lowStockProducts: json.lowStockProducts || json.lowStock || [],
          });
          setOfflineNotice(false);
        } else {
          setOfflineNotice(true);
        }
      } catch (e) {
        console.error(e);
        setOfflineNotice(true);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'ADMIN') {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;

  if (loading) {
    return (
      <div className="hd-loading-center">
        <div className="hd-spinner" />
        <span>Loading admin overview…</span>
      </div>
    );
  }

  return (
    <div className="admin-page container">
      <AdminNav />

      <header className="admin-header">
        <div>
          <h1>Admin overview</h1>
          <p className="admin-subtitle">
            Signed in as <span className="mono">{user.name}</span>
          </p>
        </div>
      </header>

      {offlineNotice && (
        <div className="admin-notice" role="status">
          <AlertTriangle size={16} strokeWidth={1.6} />
          <span>Dashboard metrics endpoint is unavailable. Showing zeroed fallback values.</span>
        </div>
      )}

      <div className="admin-metrics-grid">
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head">
            <span>Users</span>
            <Users size={16} strokeWidth={1.5} />
          </div>
          <p className="admin-stat-value mono">{data.counts.users}</p>
        </div>

        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head">
            <span>Orders</span>
            <Box size={16} strokeWidth={1.5} />
          </div>
          <p className="admin-stat-value mono">{data.counts.orders}</p>
        </div>

        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head">
            <span>Revenue</span>
            <TrendingUp size={16} strokeWidth={1.5} />
          </div>
          <p className="admin-stat-value mono">
            ₹{Number(data.counts.revenue || 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head">
            <span>Advisor sessions</span>
            <MessageSquare size={16} strokeWidth={1.5} />
          </div>
          <p className="admin-stat-value mono">{data.counts.chats}</p>
        </div>
      </div>

      <div className="admin-split-grid">
        <section className="admin-panel surface-card">
          <div className="admin-panel-head">
            <h2>Low stock alerts</h2>
            <AlertTriangle size={16} strokeWidth={1.6} className="admin-warn-icon" />
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.lowStockProducts && data.lowStockProducts.length > 0 ? (
                  data.lowStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td className="mono">{p.stock}</td>
                      <td>
                        <span className="admin-badge is-bad">Low</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="admin-empty-cell">
                      All tracked hardware has healthy inventory levels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-panel surface-card">
          <div className="admin-panel-head">
            <h2>Management shortcuts</h2>
          </div>

          <div className="admin-shortcuts">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="admin-shortcut-btn"
            >
              <span className="admin-shortcut-left">
                <Box size={17} strokeWidth={1.6} />
                <span>Manage hardware catalog</span>
              </span>
              <ArrowUpRight size={16} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/orders')}
              className="admin-shortcut-btn"
            >
              <span className="admin-shortcut-left">
                <ClipboardList size={17} strokeWidth={1.6} />
                <span>Review customer orders</span>
              </span>
              <ArrowUpRight size={16} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/users')}
              className="admin-shortcut-btn"
            >
              <span className="admin-shortcut-left">
                <Users size={17} strokeWidth={1.6} />
                <span>Inspect registered accounts</span>
              </span>
              <ArrowUpRight size={16} strokeWidth={1.6} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
