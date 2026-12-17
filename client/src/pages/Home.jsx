import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import { toast } from 'react-hot-toast';
import { UserContext } from '../context/UserContext';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Crosshair,
  Eye,
  Monitor,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wifi,
  Zap,
} from 'lucide-react';
import SegmentedControl from '../components/ui/SegmentedControl';
import QuickInspectDrawer from '../components/ui/QuickInspectDrawer';
import HardwareImage from '../components/ui/HardwareImage';
import { GamingSpecChips } from '../components/ui/HardwareTelemetry';
import InteractiveRigLab from '../components/ui/InteractiveRigLab';
import Reveal from '../components/ui/Reveal';
import { getCategoryName } from '../utils/productMedia';
import './Home.css';

const SETUP_PROFILES = [
  {
    id: 'fps',
    label: 'Competitive FPS',
    icon: Zap,
    headline: '240 Hz clarity & ultralight tracking',
    summary: 'Low-latency OLED visuals, hyper-magnetic switches, and sub-65g wireless tracking.',
    categories: ['Monitors', 'Mice', 'Keyboards'],
  },
  {
    id: 'ultra',
    label: '4K Ultra & AI',
    icon: Cpu,
    headline: 'Maximum rasterization & VRAM headroom',
    summary: 'Flagship desktop silicon paired with high-resolution panels for 4K gaming and local AI.',
    categories: ['GPUs', 'Laptops', 'Monitors'],
  },
  {
    id: 'desk',
    label: 'Wireless Desk',
    icon: Monitor,
    headline: 'Zero-cable precision peripherals',
    summary: 'Low-profile wireless mechanical input, spatial audio, and tournament-grade optical sensors.',
    categories: ['Keyboards', 'Mice', 'Headsets'],
  },
];

const PLAYSTYLE_FILTERS = [
  { value: 'all', label: 'All gear', icon: Monitor },
  { value: 'esports', label: '240 Hz Esports', icon: Crosshair },
  { value: '4k', label: '4K Ray Tracing', icon: Cpu },
  { value: 'wireless', label: 'Wireless Pro', icon: Wifi },
];

const Home = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeSetupId, setActiveSetupId] = useState('fps');
  const [playstyleFilter, setPlaystyleFilter] = useState('all');
  const [excludedIds, setExcludedIds] = useState(new Set());
  const [addingBundle, setAddingBundle] = useState(false);
  const [inspectProduct, setInspectProduct] = useState(null);
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/products');
        const list = Array.isArray(response.data) ? response.data : [];
        setProducts(list);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const heroSlides = useMemo(() => {
    if (products.length === 0) return [];
    const sorted = [...products].sort((a, b) => {
      const aStock = (a.stock || 0) > 0 ? 1 : 0;
      const bStock = (b.stock || 0) > 0 ? 1 : 0;
      if (aStock !== bStock) return bStock - aStock;
      return (b.price || 0) - (a.price || 0);
    });
    return sorted.slice(0, 4);
  }, [products]);

  useEffect(() => {
    if (heroSlides.length <= 1 || carouselPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, carouselPaused]);

  const visualCategories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const name = getCategoryName(p);
      if (!name) return;
      if (!map.has(name)) {
        map.set(name, { name, count: 1 });
      } else {
        map.get(name).count += 1;
      }
    });
    return Array.from(map.values()).slice(0, 6);
  }, [products]);

  const activeProfile =
    SETUP_PROFILES.find((s) => s.id === activeSetupId) || SETUP_PROFILES[0];

  const setupItems = useMemo(() => {
    if (products.length === 0) return [];
    const picked = [];
    const usedIds = new Set();

    activeProfile.categories.forEach((cat) => {
      const match = products.find(
        (p) =>
          !usedIds.has(p.id) &&
          getCategoryName(p).toLowerCase() === cat.toLowerCase() &&
          (p.stock || 0) > 0
      );
      if (match) {
        picked.push(match);
        usedIds.add(match.id);
      }
    });

    for (const p of products) {
      if (picked.length >= 3) break;
      if (!usedIds.has(p.id) && (p.stock || 0) > 0) {
        picked.push(p);
        usedIds.add(p.id);
      }
    }
    return picked;
  }, [products, activeProfile]);

  const selectedSetupItems = setupItems.filter((item) => !excludedIds.has(item.id));
  const bundleTotal = selectedSetupItems.reduce((sum, i) => sum + (i.price || 0), 0);

  const storefrontProducts = useMemo(() => {
    let list = [...products];
    if (playstyleFilter === 'esports') {
      list = list.filter((p) => {
        const cat = getCategoryName(p).toLowerCase();
        return (
          (p.refreshRate && p.refreshRate >= 144) ||
          cat.includes('monitor') ||
          cat.includes('mouse') ||
          cat.includes('mice') ||
          cat.includes('keyboard')
        );
      });
    } else if (playstyleFilter === '4k') {
      list = list.filter((p) => {
        const cat = getCategoryName(p).toLowerCase();
        return (
          p.rayTracingSupport ||
          (p.vram && p.vram >= 10) ||
          cat.includes('gpu') ||
          cat.includes('cpu') ||
          cat.includes('laptop') ||
          cat.includes('desktop')
        );
      });
    } else if (playstyleFilter === 'wireless') {
      list = list.filter((p) => {
        const conn = String(p.connectionType || p.specifications?.connectionType || '').toLowerCase();
        const desc = String(p.description || '').toLowerCase();
        return conn.includes('wireless') || desc.includes('wireless') || desc.includes('lightspeed');
      });
    }
    return (list.length > 0 ? list : products).slice(0, 8);
  }, [products, playstyleFilter]);

  const handleAddToCart = async (productId) => {
    if (!user) {
      toast('Sign in to add hardware to your cart');
      navigate('/login');
      return;
    }
    try {
      await axios.post('/api/cart/add', { productId, quantity: 1 });
      window.dispatchEvent(new Event('hd-cart-updated'));
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to cart');
    }
  };

  const handleAddBundle = async () => {
    if (selectedSetupItems.length === 0) return;
    if (!user) {
      toast('Sign in to add this setup to your cart');
      navigate('/login');
      return;
    }
    try {
      setAddingBundle(true);
      await Promise.all(
        selectedSetupItems.map((item) =>
          axios.post('/api/cart/add', { productId: item.id, quantity: 1 })
        )
      );
      window.dispatchEvent(new Event('hd-cart-updated'));
      toast.success(`Added ${selectedSetupItems.length} setup items to cart`);
    } catch {
      toast.error('Could not add all bundle items');
    } finally {
      setAddingBundle(false);
    }
  };

  const toggleSetupItem = (id) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeSlide = heroSlides[heroIndex] || null;

  return (
    <div className="store-home">
      {/* 1. FLAGSHIP PRODUCT HERO CAROUSEL */}
      <section
        className="store-hero"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
      >
        <div className="container">
          {loading ? (
            <div className="hero-skeleton surface-panel">
              <div className="hd-spinner" />
              <span>Loading flagship hardware…</span>
            </div>
          ) : activeSlide ? (
            <>
              <div className="hero-stage-grid">
                <div className="hero-offer-col">
                  <div className="hero-meta-line">
                    <span className="hero-brand-pill">{activeSlide.brand || 'Flagship'}</span>
                    <span className="hero-cat-text mono">{getCategoryName(activeSlide)}</span>
                  </div>

                  <h1>{activeSlide.name}</h1>

                  <p className="hero-desc">{activeSlide.description}</p>

                  <GamingSpecChips product={activeSlide} max={3} />

                  <div className="hero-price-strip">
                    <div>
                      <span className="hero-price-label">Price</span>
                      <p className="hero-price-val mono">
                        ₹{Number(activeSlide.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <span
                      className={`hero-stock-tag mono ${
                        activeSlide.stock > 0 ? 'is-ok' : 'is-out'
                      }`}
                    >
                      {activeSlide.stock > 0
                        ? `${activeSlide.stock} ready to ship`
                        : 'Out of stock'}
                    </span>
                  </div>

                  <div className="hero-cta-row">
                    <button
                      type="button"
                      className="btn-primary hero-buy-btn"
                      disabled={activeSlide.stock <= 0}
                      onClick={() => handleAddToCart(activeSlide.id)}
                    >
                      <ShoppingBag size={16} strokeWidth={1.7} />
                      <span>Add to cart</span>
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => navigate(`/product/${activeSlide.id}`)}
                    >
                      <span>View specs</span>
                      <ArrowUpRight size={16} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                <div className="hero-visual-col">
                  <div
                    className="hero-media-card"
                    onClick={() => navigate(`/product/${activeSlide.id}`)}
                  >
                    <HardwareImage
                      key={activeSlide.id}
                      product={activeSlide}
                      alt={activeSlide.name}
                      loading="eager"
                      className="hero-media-img"
                    />
                    <div className="hero-media-overlay" />

                    {/* Machined optical corner registration ticks */}
                    <span className="hero-reticle is-tl" aria-hidden="true" />
                    <span className="hero-reticle is-tr" aria-hidden="true" />
                    <span className="hero-reticle is-bl" aria-hidden="true" />
                    <span className="hero-reticle is-br" aria-hidden="true" />

                    <button
                      type="button"
                      className="hero-quick-view"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectProduct(activeSlide);
                      }}
                    >
                      <Eye size={14} strokeWidth={1.6} />
                      <span>Quick inspect</span>
                    </button>

                    {heroSlides.length > 1 && (
                      <div
                        className="hero-slide-arrows"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label="Previous flagship product"
                          onClick={() =>
                            setHeroIndex(
                              (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                            )
                          }
                        >
                          <ArrowLeft size={16} strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next flagship product"
                          onClick={() =>
                            setHeroIndex((prev) => (prev + 1) % heroSlides.length)
                          }
                        >
                          <ArrowRight size={16} strokeWidth={1.6} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {heroSlides.length > 1 && (
                <div className="hero-switcher-bar">
                  <div className="hero-thumbs no-scrollbar" role="tablist" aria-label="Featured flagship slides">
                    {heroSlides.map((slide, idx) => {
                      const active = idx === heroIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`hero-thumb-btn ${active ? 'is-active' : ''}`}
                          onClick={() => {
                            setHeroIndex(idx);
                            setCarouselPaused(true);
                          }}
                        >
                          <HardwareImage product={slide} alt="" />
                          <div className="hero-thumb-text">
                            <span className="hero-thumb-name">{slide.name}</span>
                            <span className="hero-thumb-price mono">
                              ₹{Number(slide.price || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="hero-pause-btn"
                    aria-label={carouselPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    onClick={() => setCarouselPaused((p) => !p)}
                  >
                    {carouselPaused ? <Play size={14} strokeWidth={1.6} /> : <Pause size={14} strokeWidth={1.6} />}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="hero-skeleton surface-panel">
              <h1>Precision gaming hardware</h1>
              <button type="button" className="btn-primary" onClick={() => navigate('/products')}>
                Browse catalog
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. VISUAL CATEGORY GRID / MOBILE SWIPE RAIL (4:3 Dark-Studio Photography) */}
      {visualCategories.length > 0 && (
        <section className="store-section">
          <div className="container">
            <div className="store-section-head">
              <div>
                <h2>Shop by category</h2>
                <p>Explore tested hardware across every build tier.</p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => navigate('/products')}
              >
                <span>All hardware</span>
                <ArrowUpRight size={16} strokeWidth={1.6} />
              </button>
            </div>

            <div className="category-visual-rail no-scrollbar">
              {visualCategories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  className="category-visual-card"
                  onClick={() =>
                    navigate(`/products?category=${encodeURIComponent(cat.name)}`)
                  }
                >
                  <div className="category-visual-img">
                    <HardwareImage category={cat.name} alt={cat.name} preferStudio />
                    <div className="category-visual-scrim" />
                  </div>
                  <div className="category-visual-foot">
                    <div>
                      <span className="category-visual-name">{cat.name}</span>
                      <span className="category-visual-count mono">
                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.6} className="category-visual-ico" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. SHOP-BY-SETUP INTERACTIVE CONFIGURATOR */}
      {setupItems.length > 0 && (
        <section className="store-section store-setup-band">
          <div className="container">
            <Reveal>
              <div className="setup-header-row">
                <div>
                  <h2>Shop by setup</h2>
                  <p>Pick your playstyle, customize parts, and add the whole loadout in one click.</p>
                </div>

                <SegmentedControl
                  items={SETUP_PROFILES.map((s) => ({
                    value: s.id,
                    label: s.label,
                    icon: s.icon,
                  }))}
                  value={activeSetupId}
                  onChange={(val) => {
                    setActiveSetupId(val);
                    setExcludedIds(new Set());
                  }}
                  ariaLabel="Gaming setup profiles"
                />
              </div>

              <div className="setup-workspace surface-panel">
                <div className="setup-summary-col">
                  <span className="setup-kicker mono">{activeProfile.label}</span>
                  <h3>{activeProfile.headline}</h3>
                  <p className="setup-desc">{activeProfile.summary}</p>

                  <div className="setup-total-box">
                    <div>
                      <span className="setup-total-label">
                        Selected loadout ({selectedSetupItems.length} of {setupItems.length})
                      </span>
                      <p className="setup-total-price mono">
                        ₹{bundleTotal.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={selectedSetupItems.length === 0 || addingBundle}
                      onClick={handleAddBundle}
                    >
                      <ShoppingBag size={16} strokeWidth={1.7} />
                      <span>{addingBundle ? 'Adding…' : 'Add bundle to cart'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn-ghost setup-ai-link"
                    onClick={() => navigate('/ai-assistant')}
                  >
                    <Cpu size={15} strokeWidth={1.6} />
                    <span>Customize budget with AI Build Advisor</span>
                    <ArrowUpRight size={15} strokeWidth={1.6} />
                  </button>
                </div>

                <div className="setup-items-col">
                  {setupItems.map((item) => {
                    const included = !excludedIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`setup-item-row ${included ? 'is-included' : 'is-excluded'}`}
                      >
                        <button
                          type="button"
                          className="setup-check-btn"
                          aria-pressed={included}
                          aria-label={included ? `Exclude ${item.name}` : `Include ${item.name}`}
                          onClick={() => toggleSetupItem(item.id)}
                        >
                          {included && <Check size={14} strokeWidth={2.2} />}
                        </button>

                        <div
                          className="setup-item-thumb"
                          onClick={() => navigate(`/product/${item.id}`)}
                        >
                          <HardwareImage product={item} alt={item.name} />
                        </div>

                        <div
                          className="setup-item-meta"
                          onClick={() => navigate(`/product/${item.id}`)}
                        >
                          <span className="setup-item-cat mono">{getCategoryName(item)}</span>
                          <h4>{item.name}</h4>
                        </div>

                        <div className="setup-item-right">
                          <span className="setup-item-price mono">
                            ₹{Number(item.price || 0).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            className="btn-ghost setup-inspect-btn"
                            onClick={() => setInspectProduct(item)}
                          >
                            Specs
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 4. INTERACTIVE PLAYABLE HARDWARE LAB */}
      <InteractiveRigLab />

      {/* 5. FEATURED HARDWARE / PLAYSTYLE TARGET FILTER + QUICK-ADD GRID */}
      <section className="store-section">
        <div className="container">
          <div className="store-section-head">
            <div>
              <h2>Popular hardware</h2>
              <p>Filter by target frame rate or browse in-stock components ready to ship.</p>
            </div>

            <div className="store-head-controls">
              <SegmentedControl
                items={PLAYSTYLE_FILTERS}
                value={playstyleFilter}
                onChange={setPlaystyleFilter}
                ariaLabel="Filter hardware by performance target"
              />
            </div>
          </div>

          {loading ? (
            <div className="hd-loading-center">
              <div className="hd-spinner" />
              <span>Loading hardware…</span>
            </div>
          ) : (
            <div className="store-products-grid">
              {storefrontProducts.map((p) => (
                <article key={p.id} className="store-card">
                  <div
                    className="store-card-media"
                    onClick={() => navigate(`/product/${p.id}`)}
                  >
                    <HardwareImage product={p} alt={p.name} />

                    <div className="store-card-quickbar">
                      <button
                        type="button"
                        className="store-quick-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectProduct(p);
                        }}
                      >
                        <Eye size={14} strokeWidth={1.6} />
                        <span>Quick view</span>
                      </button>
                      <button
                        type="button"
                        className="store-quick-add"
                        disabled={p.stock <= 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p.id);
                        }}
                      >
                        <ShoppingBag size={14} strokeWidth={1.7} />
                        <span>{p.stock > 0 ? 'Add' : 'Sold out'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="store-card-body">
                    <div className="store-card-top">
                      <span className="store-card-brand">
                        {p.brand ? `${p.brand} · ` : ''}
                        {getCategoryName(p)}
                      </span>
                      <span
                        className={`store-card-stock mono ${p.stock > 0 ? 'is-ok' : 'is-out'}`}
                      >
                        {p.stock > 0 ? 'In stock' : 'Out'}
                      </span>
                    </div>

                    <h3
                      className="store-card-title"
                      onClick={() => navigate(`/product/${p.id}`)}
                    >
                      {p.name}
                    </h3>

                    <GamingSpecChips product={p} max={2} />

                    <div className="store-card-bottom">
                      <span className="store-card-price mono">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        className="store-card-link"
                        onClick={() => navigate(`/product/${p.id}`)}
                      >
                        <span>Details</span>
                        <ArrowUpRight size={14} strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="store-view-all-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/products')}
            >
              <span>Browse complete catalog</span>
              <ArrowUpRight size={16} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </section>

      {/* 5. STORE ASSURANCE STRIP */}
      <section className="store-assurances">
        <div className="container">
          <dl className="assurances-grid">
            <div className="assurance-item">
              <dt>
                <Truck size={18} strokeWidth={1.6} aria-hidden="true" />
                <span>48-hour insured dispatch</span>
              </dt>
              <dd>Shock-isolated packaging with tracked courier handoff across India.</dd>
            </div>
            <div className="assurance-item">
              <dt>
                <ShieldCheck size={18} strokeWidth={1.6} aria-hidden="true" />
                <span>3-year manufacturer warranty</span>
              </dt>
              <dd>Verified serial registration and direct brand RMA support on every order.</dd>
            </div>
            <div className="assurance-item">
              <dt>
                <Cpu size={18} strokeWidth={1.6} aria-hidden="true" />
                <span>AI compatibility advisor</span>
              </dt>
              <dd>Check PSU wattage, GPU clearances, and monitor refresh pairings before buying.</dd>
            </div>
          </dl>
        </div>
      </section>

      <QuickInspectDrawer
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenDetails={(id) => navigate(`/product/${id}`)}
      />
    </div>
  );
};

export default Home;
