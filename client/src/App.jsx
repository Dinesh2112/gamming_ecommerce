import React, { useEffect, useState, useContext, useCallback } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Navbar, { fetchCartCountSafe } from './components/Navbar';
import MobileDock from './components/ui/MobileDock';
import { UserContext } from './context/UserContext';
import './App.css';
import './components/Navbar.css';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Signup from './components/Signup';
import Login from './components/Login';
import AIAssistant from './pages/AIAssistant';
import {
  Dashboard,
  ProductManagement,
  OrderManagement,
  UserManagement,
} from './pages/admin';
import Home from './pages/Home';

const App = () => {
  const { user } = useContext(UserContext);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    const count = await fetchCartCountSafe();
    setCartCount(count);
  }, []);

  // Validate stored token format on startup
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        if (token.split('.').length !== 3) {
          localStorage.removeItem('token');
        }
      } catch {
        localStorage.removeItem('token');
      }
    }
  }, []);

  // Sync cart count when user logs in or cart actions occur
  useEffect(() => {
    refreshCartCount();
    const handler = () => refreshCartCount();
    window.addEventListener('hd-cart-updated', handler);
    return () => window.removeEventListener('hd-cart-updated', handler);
  }, [user, refreshCartCount]);

  return (
    <div className="app-shell">
      <Navbar cartCount={cartCount} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:productId" element={<ProductDetails />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/products" element={<ProductManagement />} />
          <Route path="/admin/orders" element={<OrderManagement />} />
          <Route path="/admin/users" element={<UserManagement />} />
        </Routes>
      </main>

      <footer className="hd-footer">
        <div className="container hd-footer-grid">
          <div className="hd-footer-brand">
            <span className="hd-footer-wordmark">HyperDrive</span>
            <p>Precision PC components, calibrated peripherals, and build telemetry.</p>
          </div>

          <div className="hd-footer-cols">
            <div className="hd-footer-col">
              <h4>Hardware</h4>
              <Link to="/products?category=GPUs">Graphics cards</Link>
              <Link to="/products?category=Monitors">Monitors</Link>
              <Link to="/products?category=Keyboards">Keyboards</Link>
              <Link to="/products?category=Laptops">Gaming laptops</Link>
            </div>
            <div className="hd-footer-col">
              <h4>Workspace</h4>
              <Link to="/ai-assistant">Build advisor</Link>
              <Link to="/cart">Shopping cart</Link>
              <Link to="/orders">Order history</Link>
              <Link to={user ? '/orders' : '/login'}>
                {user ? 'Account' : 'Sign in'}
              </Link>
            </div>
          </div>

          <div className="hd-footer-colophon">
            <p className="mono">&copy; {new Date().getFullYear()} HyperDrive Systems</p>
            <p className="hd-footer-note">Built in Bengaluru · Direct hardware dispatch</p>
          </div>
        </div>
      </footer>

      <MobileDock cartCount={cartCount} />
    </div>
  );
};

export default App;
