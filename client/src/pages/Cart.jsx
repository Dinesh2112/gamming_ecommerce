import React, { useEffect, useState, useContext } from 'react';
import axios from '../axiosConfig';
import { UserContext } from '../context/UserContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import HardwareImage from '../components/ui/HardwareImage';
import './Cart.css';

const Cart = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [shipping, setShipping] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/cart/my-cart');
      const cartItems = res.data.cartItems || [];
      setItems(cartItems);
      setTotal(
        cartItems.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0)
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
      if (user.name) setShipping((s) => ({ ...s, name: user.name }));
    } else {
      setLoading(false);
    }
  }, [user]);

  const updateQty = async (id, q) => {
    if (q < 1) return;
    try {
      await axios.put(`/api/cart/update/${id}`, { quantity: q });
      window.dispatchEvent(new Event('hd-cart-updated'));
      fetchCart();
    } catch {
      toast.error('Could not update quantity');
    }
  };

  const removeItem = async (id) => {
    try {
      await axios.delete(`/api/cart/remove/${id}`);
      window.dispatchEvent(new Event('hd-cart-updated'));
      toast.success('Item removed');
      fetchCart();
    } catch {
      toast.error('Could not remove item');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!shipping.name.trim() || !shipping.phone.trim() || !shipping.street.trim()) {
      toast.error('Please fill recipient name, phone, and street address');
      return;
    }
    try {
      setSubmitting(true);
      await axios.post('/api/cart/checkout', { shippingAddress: shipping });
      window.dispatchEvent(new Event('hd-cart-updated'));
      toast.success('Order placed');
      navigate('/orders');
    } catch {
      toast.error('Checkout could not be completed. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="cart-gate container">
        <div className="cart-gate-card surface-card">
          <h1>Sign in required</h1>
          <p>Sign in to view your saved hardware cart and place an order.</p>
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
        <span>Loading your cart…</span>
      </div>
    );
  }

  return (
    <div className="cart-page container">
      <header className="cart-header">
        <div>
          <h1>Shopping cart</h1>
          <p className="cart-sub mono">
            {items.length} {items.length === 1 ? 'item' : 'items'} selected
          </p>
        </div>
        <Link to="/products" className="btn-secondary">
          Continue shopping
        </Link>
      </header>

      {items.length === 0 ? (
        <div className="cart-empty surface-card">
          <ShoppingBag size={36} strokeWidth={1.5} aria-hidden="true" />
          <h2>Your cart is empty</h2>
          <p>Add hardware from the catalog or ask the AI build advisor for recommendations.</p>
          <Link to="/products" className="btn-primary">
            Browse catalog
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            {items.map((item) => (
              <article key={item.id} className="cart-item surface-card">
                <div
                  className="cart-item-media"
                  onClick={() => navigate(`/product/${item.product?.id}`)}
                >
                  <HardwareImage product={item.product} alt={item.product?.name} />
                </div>

                <div className="cart-item-info">
                  <h3 onClick={() => navigate(`/product/${item.product?.id}`)}>
                    {item.product?.name}
                  </h3>
                  <span className="cart-item-unit mono">
                    ₹{Number(item.product?.price || 0).toLocaleString('en-IN')} each
                  </span>

                  <div className="cart-item-controls">
                    <div className="cart-qty">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.product?.name}`}
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={14} strokeWidth={1.7} />
                      </button>
                      <span className="mono">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.product?.name}`}
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                      >
                        <Plus size={14} strokeWidth={1.7} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      aria-label={`Remove ${item.product?.name}`}
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 size={16} strokeWidth={1.6} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                <div className="cart-item-subtotal mono">
                  ₹{Number((item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}
                </div>
              </article>
            ))}
          </div>

          <aside className="cart-summary surface-card">
            <h2>Order summary</h2>

            <dl className="cart-summary-dl">
              <div>
                <dt>Subtotal</dt>
                <dd className="mono">₹{total.toLocaleString('en-IN')}</dd>
              </div>
              <div>
                <dt>Insured shipping</dt>
                <dd className="mono">Free</dd>
              </div>
              <div className="cart-summary-total">
                <dt>Total</dt>
                <dd className="mono">₹{total.toLocaleString('en-IN')}</dd>
              </div>
            </dl>

            {!showCheckout ? (
              <button
                type="button"
                className="btn-primary cart-checkout-btn"
                onClick={() => setShowCheckout(true)}
              >
                <span>Proceed to checkout</span>
                <ArrowRight size={16} strokeWidth={1.6} />
              </button>
            ) : (
              <form className="cart-shipping-form" onSubmit={handleCheckout}>
                <h3>Shipping details</h3>

                <div className="cart-field">
                  <label htmlFor="ship-name">Recipient name</label>
                  <input
                    id="ship-name"
                    type="text"
                    className="hd-input"
                    autoComplete="name"
                    value={shipping.name}
                    onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                    required
                  />
                </div>

                <div className="cart-field">
                  <label htmlFor="ship-phone">Phone number</label>
                  <input
                    id="ship-phone"
                    type="tel"
                    className="hd-input"
                    autoComplete="tel"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    required
                  />
                </div>

                <div className="cart-field">
                  <label htmlFor="ship-street">Street address</label>
                  <input
                    id="ship-street"
                    type="text"
                    className="hd-input"
                    autoComplete="street-address"
                    value={shipping.street}
                    onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                    required
                  />
                </div>

                <div className="cart-field-row">
                  <div className="cart-field">
                    <label htmlFor="ship-city">City</label>
                    <input
                      id="ship-city"
                      type="text"
                      className="hd-input"
                      autoComplete="address-level2"
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    />
                  </div>
                  <div className="cart-field">
                    <label htmlFor="ship-zip">Postal code</label>
                    <input
                      id="ship-zip"
                      type="text"
                      className="hd-input"
                      autoComplete="postal-code"
                      value={shipping.zipCode}
                      onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary cart-checkout-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Placing order…' : 'Place order'}
                </button>
                <button
                  type="button"
                  className="btn-ghost cart-cancel-btn"
                  onClick={() => setShowCheckout(false)}
                >
                  Cancel
                </button>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
