import React, { useEffect, useState, useContext, useMemo } from 'react';
import axios from '../axiosConfig';
import { UserContext } from '../context/UserContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Eye, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import SegmentedControl from '../components/ui/SegmentedControl';
import QuickInspectDrawer from '../components/ui/QuickInspectDrawer';
import HardwareImage from '../components/ui/HardwareImage';
import { GamingSpecChips } from '../components/ui/HardwareTelemetry';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState(['all']);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [inspectProduct, setInspectProduct] = useState(null);
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/products');
        const productsData = Array.isArray(res.data) ? res.data : [];
        setProducts(productsData);

        const categoriesSet = new Set(['all']);
        productsData.forEach((p) => {
          const cat =
            typeof p.category === 'object' && p.category !== null
              ? p.category.name
              : p.category || 'Hardware';
          if (cat) categoriesSet.add(cat);
        });
        setCategories(Array.from(categoriesSet));

        const params = new URLSearchParams(location.search);
        const catParam = params.get('category');
        const queryParam = params.get('q');
        if (catParam) setSelectedCategory(catParam);
        else setSelectedCategory('all');
        if (queryParam !== null) setSearchQuery(queryParam);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [location.search]);

  const filteredProducts = useMemo(() => {
    let res = [...products];
    if (selectedCategory !== 'all') {
      res = res.filter(
        (p) =>
          (typeof p.category === 'object' && p.category !== null
            ? p.category.name
            : p.category) === selectedCategory
      );
    }
    if (inStockOnly) {
      res = res.filter((p) => (p.stock || 0) > 0);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      res = res.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') {
      res.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price-desc') {
      res.sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return res;
  }, [products, selectedCategory, searchQuery, sortBy, inStockOnly]);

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

  const categoryTabs = categories.map((c) => ({
    value: c,
    label: c === 'all' ? 'All hardware' : c,
  }));

  return (
    <div className="catalog-page container">
      <header className="catalog-header">
        <div>
          <h1>Hardware catalog</h1>
          <p className="catalog-sub">
            Compare specifications, check live stock, and configure your build.
          </p>
        </div>

        <div className="catalog-controls">
          <div className="catalog-search-wrap">
            <Search size={16} strokeWidth={1.6} className="catalog-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="hd-input catalog-search-input"
              placeholder="Search GPUs, monitors, brands…"
              aria-label="Search hardware catalog"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="catalog-search-clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} strokeWidth={1.6} />
              </button>
            )}
          </div>

          <div className="catalog-sort-row">
            <select
              className="hd-select catalog-sort-select"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
            </select>

            <button
              type="button"
              className={`catalog-stock-toggle ${inStockOnly ? 'is-active' : ''}`}
              aria-pressed={inStockOnly}
              onClick={() => setInStockOnly((v) => !v)}
            >
              <SlidersHorizontal size={15} strokeWidth={1.6} />
              <span>In stock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="catalog-tabs-bar">
        <SegmentedControl
          items={categoryTabs}
          value={selectedCategory}
          onChange={setSelectedCategory}
          ariaLabel="Hardware categories"
        />
        <span className="catalog-count mono" role="status">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {loading ? (
        <div className="hd-loading-center">
          <div className="hd-spinner" />
          <span>Loading hardware catalog…</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="catalog-empty surface-card">
          <h3>No matching hardware</h3>
          <p>Try clearing your search query or switching back to all categories.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setInStockOnly(false);
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="catalog-grid">
          {filteredProducts.map((p) => {
            const catName =
              typeof p.category === 'object' && p.category !== null
                ? p.category.name
                : p.category || 'Hardware';
            return (
              <article key={p.id} id={`prod-${p.id}`} className="catalog-card">
                <div
                  className="catalog-card-media"
                  onClick={() => navigate(`/product/${p.id}`)}
                >
                  <HardwareImage product={p} alt={p.name} />
                  <button
                    type="button"
                    className="catalog-inspect-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectProduct(p);
                    }}
                    aria-label={`Quick inspect ${p.name}`}
                  >
                    <Eye size={14} strokeWidth={1.6} />
                    <span>Inspect</span>
                  </button>
                </div>

                <div className="catalog-card-body">
                  <div className="catalog-card-meta">
                    <span className="catalog-card-cat">{catName}</span>
                    <span
                      className={`catalog-card-stock mono ${p.stock > 0 ? 'is-ok' : 'is-out'}`}
                    >
                      {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                    </span>
                  </div>

                  <h3
                    className="catalog-card-title"
                    onClick={() => navigate(`/product/${p.id}`)}
                  >
                    {p.name}
                  </h3>

                  <GamingSpecChips product={p} max={2} />

                  <div className="catalog-card-footer">
                    <span className="catalog-card-price mono">
                      ₹{Number(p.price || 0).toLocaleString('en-IN')}
                    </span>
                    <div className="catalog-card-actions">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.id}`)}
                        className="btn-secondary catalog-btn-sm"
                      >
                        Specs
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(p.id)}
                        className="btn-primary catalog-btn-sm"
                        disabled={p.stock <= 0}
                      >
                        <ShoppingBag size={14} strokeWidth={1.6} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <QuickInspectDrawer
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenDetails={(id) => navigate(`/product/${id}`)}
      />
    </div>
  );
};

export default Products;
