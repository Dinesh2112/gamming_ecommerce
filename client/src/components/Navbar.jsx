import React, { useContext, useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import { UserContext } from '../context/UserContext';
import {
  ShoppingBag,
  Cpu,
  Menu,
  X,
  LogOut,
  ClipboardList,
  LayoutDashboard,
  ChevronDown,
  Search,
} from 'lucide-react';
import './Navbar.css';

const Navbar = ({ cartCount = 0 }) => {
  const { user, logout } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const desktopSearchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        desktopSearchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = useCallback(
    (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)),
    [location.pathname]
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      navigate('/products');
      return;
    }
    navigate(`/products?q=${encodeURIComponent(q)}`);
    setMenuOpen(false);
  };

  return (
    <header className={`hd-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="hd-nav-inner container">
        <div className="hd-nav-left">
          <Link to="/" className="hd-wordmark" aria-label="HyperDrive home">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="hd-mark"
            >
              <rect
                x="2.5"
                y="2.5"
                width="19"
                height="19"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M8 7.5V16.5M16 7.5V16.5M8 12H16"
                stroke="var(--color-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span>HyperDrive</span>
          </Link>

          <nav
            className={`hd-nav-links ${menuOpen ? 'is-open' : ''}`}
            aria-label="Primary navigation"
          >
            <Link to="/" className={`hd-nav-link ${isActive('/') ? 'is-active' : ''}`}>
              Storefront
            </Link>
            <Link
              to="/products"
              className={`hd-nav-link ${
                isActive('/products') || isActive('/product/') ? 'is-active' : ''
              }`}
            >
              All hardware
            </Link>
            <Link
              to="/products?category=GPUs"
              className="hd-nav-link"
            >
              GPUs
            </Link>
            <Link
              to="/products?category=Monitors"
              className="hd-nav-link"
            >
              Monitors
            </Link>
            <Link
              to="/ai-assistant"
              className={`hd-nav-link ${isActive('/ai-assistant') ? 'is-active' : ''}`}
            >
              <Cpu size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>AI builder</span>
            </Link>

            <form className="hd-mobile-search" onSubmit={handleHeaderSearch}>
              <Search size={15} strokeWidth={1.6} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search GPUs, monitors, mice…"
                aria-label="Search store"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>

            {!user && (
              <div className="hd-mobile-auth">
                <Link to="/login" className="btn-secondary">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-primary">
                  Create account
                </Link>
              </div>
            )}
          </nav>
        </div>

        <div className="hd-nav-actions">
          <form className="hd-header-search" onSubmit={handleHeaderSearch}>
            <Search size={15} strokeWidth={1.6} className="hd-search-ico" aria-hidden="true" />
            <input
              ref={desktopSearchRef}
              type="search"
              placeholder="Search gear…"
              aria-label="Search hardware catalog"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <kbd className="hd-search-kbd mono" aria-hidden="true">/</kbd>
          </form>

          <Link to="/cart" className="hd-cart-btn" aria-label={`Shopping cart, ${cartCount} items`}>
            <ShoppingBag size={18} strokeWidth={1.6} aria-hidden="true" />
            <span className="hd-cart-label">Cart</span>
            {cartCount > 0 && <span className="hd-cart-count mono">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="hd-account-wrap" ref={dropdownRef}>
              <button
                type="button"
                className="hd-account-trigger"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="hd-avatar mono">{user.name?.charAt(0).toUpperCase() || 'U'}</span>
                <span className="hd-account-name">{user.name?.split(' ')[0]}</span>
                <ChevronDown size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div className="hd-dropdown" role="menu">
                  <div className="hd-dropdown-meta">
                    <span className="hd-dropdown-user">{user.name}</span>
                    <span className="hd-dropdown-role mono">
                      {user.role === 'ADMIN' ? 'Administrator' : 'Member'}
                    </span>
                  </div>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin/dashboard"
                      className="hd-drop-item"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard size={15} strokeWidth={1.6} />
                      <span>Admin console</span>
                    </Link>
                  )}
                  <Link
                    to="/orders"
                    className="hd-drop-item"
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <ClipboardList size={15} strokeWidth={1.6} />
                    <span>Order history</span>
                  </Link>
                  <div className="hd-drop-sep" />
                  <button
                    type="button"
                    onClick={logout}
                    className="hd-drop-item is-danger"
                    role="menuitem"
                  >
                    <LogOut size={15} strokeWidth={1.6} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hd-auth-links">
              <Link to="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/signup" className="btn-primary hd-nav-cta">
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            className="hd-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} strokeWidth={1.6} /> : <Menu size={18} strokeWidth={1.6} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export async function fetchCartCountSafe() {
  try {
    const token = localStorage.getItem('token');
    if (!token) return 0;
    const res = await axios.get('/api/cart/my-cart');
    const items = res.data?.cartItems || [];
    return items.reduce((sum, i) => sum + (i.quantity || 1), 0);
  } catch {
    return 0;
  }
}

export default Navbar;
