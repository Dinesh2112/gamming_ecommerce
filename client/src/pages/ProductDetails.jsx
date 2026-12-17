import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from '../axiosConfig';
import { toast } from 'react-hot-toast';
import { UserContext } from '../context/UserContext';
import {
  ShieldCheck,
  RotateCcw,
  Truck,
  Minus,
  Plus,
  ShoppingBag,
  ChevronRight,
  Cpu,
  Layers,
} from 'lucide-react';
import SegmentedControl from '../components/ui/SegmentedControl';
import HardwareImage from '../components/ui/HardwareImage';
import { GamingSpecChips, HardwareTelemetryBars } from '../components/ui/HardwareTelemetry';
import './ProductDetails.css';

const ProductDetails = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [related, setRelated] = useState([]);
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/products/${productId}`);
        setProduct(res.data);
        setQuantity(1);
        const categoryValue =
          typeof res.data?.category === 'object' && res.data?.category !== null
            ? res.data.category.name
            : res.data?.category;
        if (categoryValue) {
          const relRes = await axios.get(
            `/api/products?category=${encodeURIComponent(categoryValue)}`
          );
          const relList = Array.isArray(relRes.data) ? relRes.data : [];
          setRelated(relList.filter((p) => p.id !== res.data.id).slice(0, 3));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [productId]);

  const handleAddToCart = async () => {
    if (!user) {
      toast('Sign in to add hardware to your cart');
      navigate('/login');
      return;
    }
    try {
      await axios.post('/api/cart/add', { productId, quantity });
      window.dispatchEvent(new Event('hd-cart-updated'));
      toast.success(`Added ${quantity} × ${product.name} to cart`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to cart');
    }
  };

  if (loading) {
    return (
      <div className="hd-loading-center">
        <div className="hd-spinner" />
        <span>Loading hardware specifications…</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="details-missing container">
        <h1>Product not found</h1>
        <p>This hardware unit is unavailable or has been removed from the catalog.</p>
        <Link to="/products" className="btn-primary">
          Return to catalog
        </Link>
      </div>
    );
  }

  const categoryName =
    typeof product.category === 'object' && product.category !== null
      ? product.category.name
      : product.category || 'Hardware';

  const specEntries = Object.entries(product.specifications || {});

  return (
    <div className="details-page container">
      <nav className="details-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
        <Link to={`/products?category=${encodeURIComponent(categoryName)}`}>
          {categoryName}
        </Link>
        <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="details-hero-grid">
        <div className="details-gallery">
          <div className="details-image-frame">
            <HardwareImage product={product} alt={product.name} loading="eager" />
          </div>
        </div>

        <div className="details-info">
          <div className="details-kicker-row">
            <span className="details-brand">{product.brand || categoryName}</span>
            <span className="details-serial mono">
              #HD-{String(product.id).substring(0, 6)}
            </span>
          </div>

          <h1>{product.name}</h1>

          <div className="details-price-band">
            <span className="details-price mono">
              ₹{Number(product.price || 0).toLocaleString('en-IN')}
            </span>
            <span
              className={`details-stock mono ${product.stock > 0 ? 'is-ok' : 'is-out'}`}
            >
              {product.stock > 0 ? `${product.stock} units ready` : 'Out of stock'}
            </span>
          </div>

          <p className="details-desc">{product.description}</p>

          <GamingSpecChips product={product} max={3} />

          <div className="details-purchase-row">
            <div className="details-qty" aria-label="Quantity selector">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Minus size={15} strokeWidth={1.7} />
              </button>
              <span className="mono">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                disabled={product.stock <= 0 || quantity >= product.stock}
              >
                <Plus size={15} strokeWidth={1.7} />
              </button>
            </div>

            <button
              type="button"
              className="btn-primary details-add-btn"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
            >
              <ShoppingBag size={16} strokeWidth={1.6} />
              <span>{product.stock > 0 ? 'Add to cart' : 'Out of stock'}</span>
            </button>
          </div>

          <dl className="details-assurances">
            <div>
              <dt>
                <Truck size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>48 h dispatch</span>
              </dt>
              <dd>Insured courier shipping</dd>
            </div>
            <div>
              <dt>
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>30-day returns</span>
              </dt>
              <dd>Unopened seal coverage</dd>
            </div>
            <div>
              <dt>
                <ShieldCheck size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>3-year warranty</span>
              </dt>
              <dd>Direct brand support</dd>
            </div>
          </dl>

          <HardwareTelemetryBars product={product} />
        </div>
      </div>

      {/* Interactive Specification & Overview Sheet */}
      <section className="details-tabs-section">
        <div className="details-tabs-head">
          <SegmentedControl
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Product information views"
            items={[
              { value: 'specs', label: 'Specifications', icon: Cpu },
              { value: 'intel', label: 'Overview & compatibility', icon: Layers },
            ]}
          />
        </div>

        <div className="details-tabs-panel surface-card">
          {activeTab === 'specs' ? (
            specEntries.length > 0 ? (
              <dl className="details-specs-dl">
                {specEntries.map(([k, v]) => (
                  <div key={k} className="details-spec-row">
                    <dt>
                      {k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1')}
                    </dt>
                    <dd className="mono">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="details-empty-specs">
                Detailed technical specifications are listed in the overview tab.
              </p>
            )
          ) : (
            <div className="details-overview-grid">
              <div>
                <h3>Architecture notes</h3>
                <p>
                  {product.detailedDescription ||
                    product.description ||
                    'No additional notes recorded for this component.'}
                </p>
              </div>
              {(product.features?.length > 0 || product.compatibleWith?.length > 0) && (
                <div className="details-tags-col">
                  {product.features?.length > 0 && (
                    <div>
                      <h4>Key capabilities</h4>
                      <div className="details-tag-list">
                        {product.features.map((f, idx) => (
                          <span key={idx} className="details-tag">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {product.compatibleWith?.length > 0 && (
                    <div>
                      <h4>Compatible platforms</h4>
                      <div className="details-tag-list">
                        {product.compatibleWith.map((c, idx) => (
                          <span key={idx} className="details-tag">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="details-related">
          <h2>Compatible &amp; similar hardware</h2>
          <div className="details-related-grid">
            {related.map((r) => (
              <article
                key={r.id}
                className="related-card"
                onClick={() => navigate(`/product/${r.id}`)}
              >
                <div className="related-media">
                  <HardwareImage product={r} alt={r.name} />
                </div>
                <div className="related-body">
                  <h3>{r.name}</h3>
                  <span className="mono">₹{Number(r.price || 0).toLocaleString('en-IN')}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
