import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../context/UserContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { AlertTriangle, Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import AdminNav from './AdminNav';
import HardwareImage from '../../components/ui/HardwareImage';
import './ProductManagement.css';

const MOCK_PRODUCTS = [
  {
    id: '1',
    name: 'Gaming Laptop XR5000',
    price: 1299.99,
    description: 'High-performance gaming laptop with RTX 3080, 32GB RAM, and 1TB SSD.',
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1168&q=80',
    category: 'Laptops',
    stock: 15,
    specifications: { processor: 'Intel Core i9-12900H', graphics: 'RTX 3080', memory: '32GB DDR5' },
    features: ['RGB Keyboard', 'Thunderbolt 4', 'Wi-Fi 6E'],
    compatibleWith: ['Most AAA Games', 'VR Headsets'],
    idealFor: ['Gaming', '3D Rendering'],
  },
];

const CATEGORIES = [
  ['Laptops', 'Gaming Laptops'],
  ['Desktops', 'Gaming PCs & Desktops'],
  ['Monitors', 'Gaming Monitors'],
  ['Consoles', 'Gaming Consoles'],
  ['VR', 'Virtual Reality Hardware'],
  ['Controllers', 'Controllers & Gamepads'],
  ['Keyboards', 'Gaming Keyboards'],
  ['Mice', 'Gaming Mice'],
  ['Headsets', 'Gaming Headsets'],
  ['Chairs', 'Gaming Chairs'],
  ['GPUs', 'Graphics Cards'],
  ['CPUs', 'Processors'],
  ['RAM', 'Memory (RAM)'],
  ['Storage', 'Storage Devices'],
  ['Motherboards', 'Motherboards'],
  ['Cooling', 'Cooling Systems'],
  ['PowerSupplies', 'Power Supplies'],
  ['Accessories', 'Gaming Accessories'],
  ['StreamingGear', 'Streaming Equipment'],
  ['Merchandise', 'Gaming Merchandise'],
];

const SPEC_TEMPLATES = {
  laptops: ['processor', 'graphics', 'memory', 'storage', 'display', 'refreshRate', 'operatingSystem'],
  desktops: ['processor', 'graphics', 'memory', 'storage', 'motherboard', 'powerSupply', 'cooling'],
  monitors: ['panelType', 'resolution', 'refreshRate', 'responseTime', 'aspectRatio', 'screenSize', 'hdrSupport'],
  consoles: ['generation', 'storage', 'resolution', 'processor', 'graphicsProcessor', 'connectivity'],
  vr: ['displayType', 'resolution', 'refreshRate', 'fieldOfView', 'tracking', 'platform'],
  controllers: ['compatibility', 'connectivity', 'batteryLife', 'layout', 'weight'],
  keyboards: ['switchType', 'connectionType', 'layout', 'backlighting', 'keycapMaterial'],
  mice: ['sensor', 'dpi', 'buttons', 'connectionType', 'weight', 'pollRate', 'batteryLife'],
  headsets: ['audioType', 'connectionType', 'microphoneType', 'frequencyResponse', 'weight'],
  chairs: ['material', 'maxWeight', 'recline', 'armrests', 'lumbarSupport'],
  gpus: ['chipset', 'memory', 'memoryType', 'baseClockSpeed', 'boostClockSpeed', 'powerConsumption'],
  cpus: ['socket', 'cores', 'threads', 'baseClockSpeed', 'boostClockSpeed', 'tdp'],
  ram: ['capacity', 'type', 'speed', 'casLatency', 'voltage'],
  storage: ['type', 'capacity', 'readSpeed', 'writeSpeed', 'interface', 'formFactor'],
  motherboards: ['chipset', 'socket', 'formFactor', 'memorySlots', 'maxMemory', 'm2Slots', 'wifi'],
  cooling: ['type', 'compatibility', 'fanSize', 'radiatorSize', 'noiseLevel'],
  powersupplies: ['wattage', 'formFactor', 'efficiency', 'modular', 'certification'],
  accessories: ['type', 'compatibility', 'connectivity', 'material', 'weight'],
  streaminggear: ['type', 'resolution', 'connectivity', 'microphoneType', 'mountType'],
  merchandise: ['type', 'franchise', 'size', 'material'],
};

const getSpecFields = (category) => {
  const keys = SPEC_TEMPLATES[(category || '').toLowerCase()] || [
    'type',
    'dimensions',
    'weight',
    'material',
    'compatibility',
    'warranty',
  ];
  return Object.fromEntries(keys.map((k) => [k, '']));
};

const EMPTY_PRODUCT = {
  name: '',
  price: '',
  description: '',
  imageUrl: '',
  category: '',
  stock: '',
  specifications: {},
  features: [],
  compatibleWith: [],
  idealFor: [],
};

const ProductManagement = () => {
  const { user } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [currentProduct, setCurrentProduct] = useState(EMPTY_PRODUCT);
  const [isEditMode, setIsEditMode] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(true);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/products`, {
        headers: { 'x-auth-token': localStorage.getItem('token') },
        signal: AbortSignal.timeout(5000),
      });
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        if (response.ok) {
          setProducts(data);
          setApiAvailable(true);
          return;
        }
        throw new Error(data.message || 'Failed to fetch products');
      }
      throw new Error('Backend API returned non-JSON response');
    } catch (err) {
      setError(`${err.message}. Using sample data mode.`);
      setApiAvailable(false);
      setProducts(MOCK_PRODUCTS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ADMIN') fetchProducts();
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setCurrentProduct((prev) => ({
      ...prev,
      category,
      specifications: getSpecFields(category),
    }));
  };

  const handleSpecificationChange = (e) => {
    const { name, value } = e.target;
    setCurrentProduct((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [name]: value },
    }));
  };

  const handleListChange = (e) => {
    const { name, value } = e.target;
    const list = value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    setCurrentProduct((prev) => ({ ...prev, [name]: list }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const productData = {
      ...currentProduct,
      price: parseFloat(currentProduct.price),
      stock: parseInt(currentProduct.stock, 10),
    };

    if (!apiAvailable) {
      if (isEditMode) {
        setProducts((prev) =>
          prev.map((p) => (p.id === currentProduct.id ? { ...productData } : p))
        );
      } else {
        setProducts((prev) => [...prev, { ...productData, id: Date.now().toString() }]);
      }
      toast.success(isEditMode ? 'Sample product updated' : 'Sample product added');
      setIsModalOpen(false);
      setCurrentProduct(EMPTY_PRODUCT);
      return;
    }

    try {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const url = isEditMode
        ? `${backendUrl}/api/products/${currentProduct.id}`
        : `${backendUrl}/api/products`;
      const response = await fetch(url, {
        method: isEditMode ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
        body: JSON.stringify(productData),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        toast.success(isEditMode ? 'Product updated' : 'Product added');
        fetchProducts();
        setIsModalOpen(false);
        setCurrentProduct(EMPTY_PRODUCT);
      } else {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Save failed');
      }
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product from inventory?')) return;

    if (!apiAvailable) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Removed');
      return;
    }

    try {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': localStorage.getItem('token') },
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        toast.success('Product deleted');
        fetchProducts();
      } else {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to delete product');
      }
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    }
  };

  const handleEditProduct = (product) => {
    setIsEditMode(true);
    setCurrentProduct({
      id: product.id,
      name: product.name || '',
      price: String(product.price ?? ''),
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      category:
        typeof product.category === 'object' && product.category !== null
          ? product.category.name
          : product.category || '',
      stock: String(product.stock ?? ''),
      specifications: product.specifications || {},
      features: product.features || [],
      compatibleWith: product.compatibleWith || [],
      idealFor: product.idealFor || [],
    });
    setIsModalOpen(true);
  };

  const getStockBadgeClass = (stock) => {
    if (stock <= 0) return 'is-bad';
    if (stock < 10) return 'is-warn';
    return 'is-ok';
  };

  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;

  return (
    <div className="admin-page container">
      <AdminNav />

      <header className="admin-header">
        <div>
          <h1>Products</h1>
          <p className="admin-subtitle">
            Add hardware units, adjust stock levels, and update specifications.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setIsEditMode(false);
            setCurrentProduct(EMPTY_PRODUCT);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} strokeWidth={1.7} />
          <span>Add product</span>
        </button>
      </header>

      {!apiAvailable && error && (
        <div className="admin-notice" role="status">
          <AlertTriangle size={16} strokeWidth={1.6} />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="hd-loading-center">
          <div className="hd-spinner" />
          <span>Loading inventory…</span>
        </div>
      ) : (
        <div className="admin-panel surface-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="admin-empty-cell">
                      No products found. Add your first hardware unit.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <HardwareImage
                          product={product}
                          alt={product.name}
                          className="pm-thumb"
                        />
                      </td>
                      <td>
                        <span className="pm-name">{product.name}</span>
                      </td>
                      <td className="mono">
                        ₹{Number(product.price || 0).toLocaleString('en-IN')}
                      </td>
                      <td>
                        {typeof product.category === 'object' && product.category !== null
                          ? product.category.name
                          : product.category}
                      </td>
                      <td>
                        <span className={`admin-badge mono ${getStockBadgeClass(product.stock)}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions-cell">
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm"
                            onClick={() => setViewProduct(product)}
                            aria-label={`Inspect ${product.name}`}
                          >
                            <Eye size={14} strokeWidth={1.6} />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm"
                            onClick={() => handleEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={14} strokeWidth={1.6} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm pm-delete-btn"
                            onClick={() => {
                              const productId =
                                typeof product.id === 'string' && /^\d+$/.test(product.id)
                                  ? parseInt(product.id, 10)
                                  : product.id;
                              handleDeleteProduct(productId);
                            }}
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 size={14} strokeWidth={1.6} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* React View Details Modal */}
      {viewProduct && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewProduct(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <header className="admin-modal-header">
              <h2>{viewProduct.name}</h2>
              <button
                type="button"
                className="astryx-icon-close"
                aria-label="Close product details"
                onClick={() => setViewProduct(null)}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </header>

            <div className="admin-modal-body">
              <div className="pm-view-hero">
                <HardwareImage product={viewProduct} alt={viewProduct.name} />
                <div className="pm-view-meta">
                  <span className="mono pm-view-price">
                    ₹{Number(viewProduct.price || 0).toLocaleString('en-IN')}
                  </span>
                  <span className={`admin-badge mono ${getStockBadgeClass(viewProduct.stock)}`}>
                    {viewProduct.stock} units in stock
                  </span>
                  <p>{viewProduct.description}</p>
                </div>
              </div>

              {viewProduct.specifications &&
                Object.keys(viewProduct.specifications).length > 0 && (
                  <dl className="astryx-spec-dl">
                    {Object.entries(viewProduct.specifications).map(([k, v]) => (
                      <div key={k} className="astryx-spec-row">
                        <dt>
                          {k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1')}
                        </dt>
                        <dd className="mono">{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <header className="admin-modal-header">
              <h2>{isEditMode ? 'Edit product' : 'Add product'}</h2>
              <button
                type="button"
                className="astryx-icon-close"
                aria-label="Close product form"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="admin-modal-body pm-form">
              <div className="pm-field">
                <label htmlFor="pm-name">Product name</label>
                <input
                  id="pm-name"
                  type="text"
                  name="name"
                  className="hd-input"
                  value={currentProduct.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="pm-form-row">
                <div className="pm-field">
                  <label htmlFor="pm-price">Price (₹)</label>
                  <input
                    id="pm-price"
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    className="hd-input"
                    value={currentProduct.price}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="pm-field">
                  <label htmlFor="pm-stock">Stock</label>
                  <input
                    id="pm-stock"
                    type="number"
                    name="stock"
                    min="0"
                    className="hd-input"
                    value={currentProduct.stock}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="pm-form-row">
                <div className="pm-field">
                  <label htmlFor="pm-category">Category</label>
                  <select
                    id="pm-category"
                    name="category"
                    className="hd-select"
                    value={currentProduct.category}
                    onChange={handleCategoryChange}
                    required
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-image">Image URL</label>
                  <input
                    id="pm-image"
                    type="url"
                    name="imageUrl"
                    className="hd-input"
                    value={currentProduct.imageUrl}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="pm-field">
                <label htmlFor="pm-desc">Description</label>
                <textarea
                  id="pm-desc"
                  name="description"
                  rows="3"
                  className="hd-textarea"
                  value={currentProduct.description}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {currentProduct.category &&
                Object.keys(currentProduct.specifications || {}).length > 0 && (
                  <div className="pm-specs-section">
                    <h3>Technical specifications</h3>
                    <div className="pm-specs-grid">
                      {Object.keys(currentProduct.specifications).map((key) => (
                        <div className="pm-field" key={key}>
                          <label htmlFor={`spec-${key}`}>
                            {key.charAt(0).toUpperCase() +
                              key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </label>
                          <input
                            id={`spec-${key}`}
                            type="text"
                            name={key}
                            className="hd-input"
                            value={currentProduct.specifications[key] || ''}
                            onChange={handleSpecificationChange}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              <div className="pm-field">
                <label htmlFor="pm-features">Key features (comma-separated)</label>
                <input
                  id="pm-features"
                  type="text"
                  name="features"
                  className="hd-input"
                  value={(currentProduct.features || []).join(', ')}
                  onChange={handleListChange}
                />
              </div>

              <div className="pm-form-row">
                <div className="pm-field">
                  <label htmlFor="pm-compat">Compatible with</label>
                  <input
                    id="pm-compat"
                    type="text"
                    name="compatibleWith"
                    className="hd-input"
                    value={(currentProduct.compatibleWith || []).join(', ')}
                    onChange={handleListChange}
                  />
                </div>
                <div className="pm-field">
                  <label htmlFor="pm-ideal">Ideal for</label>
                  <input
                    id="pm-ideal"
                    type="text"
                    name="idealFor"
                    className="hd-input"
                    value={(currentProduct.idealFor || []).join(', ')}
                    onChange={handleListChange}
                  />
                </div>
              </div>

              <div className="pm-form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {isEditMode ? 'Update product' : 'Add product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
