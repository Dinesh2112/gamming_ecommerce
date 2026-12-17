import React, { useEffect } from 'react';
import { X, ArrowUpRight, ShoppingBag, CheckCircle2, AlertCircle } from 'lucide-react';
import HardwareImage from './HardwareImage';
import { GamingSpecChips, HardwareTelemetryBars } from './HardwareTelemetry';
import './AstryxPrimitives.css';

export default function QuickInspectDrawer({
  product,
  onClose,
  onAddToCart,
  onOpenDetails,
}) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  if (!product) return null;

  const categoryName =
    typeof product.category === "object" && product.category !== null
      ? product.category.name
      : product.category || "Hardware";

  const specEntries = Object.entries(product.specifications || {}).slice(0, 6);

  return (
    <div
      className="astryx-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-inspect-title"
      onClick={onClose}
    >
      <aside className="astryx-drawer" onClick={(e) => e.stopPropagation()}>
        <header className="astryx-drawer-header">
          <div>
            <span className="astryx-drawer-kicker mono">{product.brand || categoryName}</span>
            <h2 id="quick-inspect-title">{product.name}</h2>
          </div>
          <button
            type="button"
            className="astryx-icon-close"
            onClick={onClose}
            aria-label="Close specification sheet"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </header>

        <div className="astryx-drawer-body">
          <div className="astryx-drawer-media">
            <HardwareImage product={product} alt={product.name} />
          </div>

          <GamingSpecChips product={product} max={3} />

          <div className="astryx-drawer-price-row">
            <div>
              <span className="astryx-meta-label">Price</span>
              <p className="astryx-drawer-price mono">
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div
              className={`astryx-stock-pill ${product.stock > 0 ? "is-ok" : "is-out"}`}
            >
              {product.stock > 0 ? (
                <>
                  <CheckCircle2 size={14} strokeWidth={1.6} />
                  <span>{product.stock} in stock</span>
                </>
              ) : (
                <>
                  <AlertCircle size={14} strokeWidth={1.6} />
                  <span>Out of stock</span>
                </>
              )}
            </div>
          </div>

          <p className="astryx-drawer-desc">{product.description}</p>

          <HardwareTelemetryBars product={product} />

          {specEntries.length > 0 && (
            <div className="astryx-spec-block">
              <h3>Key specifications</h3>
              <dl className="astryx-spec-dl">
                {specEntries.map(([key, val]) => (
                  <div key={key} className="astryx-spec-row">
                    <dt>
                      {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                    </dt>
                    <dd className="mono">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <footer className="astryx-drawer-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onClose();
              onOpenDetails(product.id);
            }}
          >
            <span>Full specs</span>
            <ArrowUpRight size={16} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={product.stock <= 0}
            onClick={() => onAddToCart(product.id)}
          >
            <ShoppingBag size={16} strokeWidth={1.6} />
            <span>Add to cart</span>
          </button>
        </footer>
      </aside>
    </div>
  );
}
