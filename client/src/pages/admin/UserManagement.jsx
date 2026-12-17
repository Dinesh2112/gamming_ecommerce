import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../context/UserContext';
import { Navigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import AdminNav from './AdminNav';
import './Dashboard.css';

const MOCK_USERS = [
  {
    id: 'user7',
    name: 'Dinesh Rajan',
    email: 'dineshrajan2112@gmail.com',
    phone: '+91 9876543210',
    role: 'ADMIN',
    createdAt: '2025-05-01T10:00:00Z',
    lastLogin: '2026-01-18T09:00:00Z',
    address: { addressLine1: 'Tech Park', city: 'Bengaluru', state: 'Karnataka', postalCode: '560103', country: 'India' },
    orders: [],
  },
];

const UserManagement = () => {
  const { user } = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/admin/users`, {
        headers: { 'x-auth-token': localStorage.getItem('token') },
        signal: AbortSignal.timeout(5000),
      });
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        if (response.ok) {
          setUsers(data);
          setApiAvailable(true);
          return;
        }
        throw new Error(data.message || 'Failed to fetch users');
      }
      throw new Error('Backend API returned non-JSON response');
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(`${err.message}. Showing sample mode.`);
      setApiAvailable(false);
      setUsers(MOCK_USERS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ADMIN') fetchUsers();
  }, [user]);

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateTotalSpent = (userOrders) =>
    (userOrders || []).reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const filteredUsers = !searchQuery.trim()
    ? users
    : users.filter((u) => {
        const q = searchQuery.toLowerCase();
        return (
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.role?.toLowerCase().includes(q) ||
          u.address?.city?.toLowerCase().includes(q)
        );
      });

  const stats = {
    total: users.length,
    regular: users.filter((u) => u.role === 'USER').length,
    admin: users.filter((u) => u.role === 'ADMIN').length,
  };

  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;

  return (
    <div className="admin-page container">
      <AdminNav />

      <header className="admin-header">
        <div>
          <h1>Users</h1>
          <p className="admin-subtitle">Inspect registered members and order activity.</p>
        </div>

        <div className="admin-toolbar">
          <input
            type="search"
            placeholder="Search name, email, role…"
            aria-label="Search users"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hd-input"
            style={{ width: '240px', minHeight: '38px' }}
          />
          <button type="button" className="btn-secondary admin-btn-sm" onClick={fetchUsers}>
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
          <div className="admin-stat-head"><span>Total accounts</span></div>
          <p className="admin-stat-value mono">{stats.total}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Members</span></div>
          <p className="admin-stat-value mono">{stats.regular}</p>
        </div>
        <div className="admin-stat-card surface-card">
          <div className="admin-stat-head"><span>Administrators</span></div>
          <p className="admin-stat-value mono">{stats.admin}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="hd-loading-center">
          <div className="hd-spinner" />
          <span>Loading users…</span>
        </div>
      ) : (
        <div className="admin-panel surface-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Total spent</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="admin-empty-cell">
                      No matching user accounts.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td className="admin-cell-sub">{u.email}</td>
                      <td>
                        <span className={`admin-badge ${(u.role || 'user').toLowerCase()}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="mono">{formatDate(u.createdAt)}</td>
                      <td className="mono">{u.orders ? u.orders.length : 0}</td>
                      <td className="mono">
                        ₹{calculateTotalSpent(u.orders).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary admin-btn-sm"
                          onClick={() => {
                            setSelectedUser(u);
                            setIsModalOpen(true);
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && selectedUser && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <header className="admin-modal-header">
              <h2>{selectedUser.name}</h2>
              <button
                type="button"
                className="astryx-icon-close"
                aria-label="Close user details"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </header>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <h3>Account</h3>
                  <p>{selectedUser.email}</p>
                  <p className="mono">{selectedUser.phone || 'No phone on file'}</p>
                  <span className={`admin-badge ${(selectedUser.role || 'user').toLowerCase()}`}>
                    {selectedUser.role}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <h3>Activity</h3>
                  <p>Joined: {formatDate(selectedUser.createdAt)}</p>
                  <p>Last active: {formatDate(selectedUser.lastLogin)}</p>
                  <p className="mono">
                    Total spent: ₹{calculateTotalSpent(selectedUser.orders).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {selectedUser.orders?.length > 0 && (
                <div className="admin-panel surface-card">
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Date</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedUser.orders.map((order) => (
                          <tr key={order.id}>
                            <td className="mono">#{order.id}</td>
                            <td className="mono">{formatDate(order.date || order.createdAt)}</td>
                            <td className="mono">
                              ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                            </td>
                            <td>
                              <span className={`admin-badge status-${(order.status || '').toLowerCase()}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
