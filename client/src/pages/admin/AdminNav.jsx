import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Box, ClipboardList, Users, ArrowLeft } from 'lucide-react';

export default function AdminNav() {
  const { pathname } = useLocation();

  const links = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/products', label: 'Products', icon: Box },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { to: '/admin/users', label: 'Users', icon: Users },
  ];

  return (
    <div className="admin-topbar">
      <nav className="admin-nav-tabs no-scrollbar" aria-label="Admin sections">
        {links.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`admin-nav-tab ${active ? 'is-active' : ''}`}
            >
              <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <Link to="/" className="btn-ghost admin-store-link">
        <ArrowLeft size={15} strokeWidth={1.6} />
        <span>Storefront</span>
      </Link>
    </div>
  );
}
