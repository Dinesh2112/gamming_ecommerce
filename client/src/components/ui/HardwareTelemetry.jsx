import React from 'react';
import { getCategoryName } from '../../utils/productMedia';

export function extractGamingSpecs(product) {
  if (!product) return [];
  const specs = [];

  if (product.refreshRate) specs.push(`${product.refreshRate} Hz`);
  if (product.screenSize) specs.push(`${product.screenSize}"`);
  if (product.vram) specs.push(`${product.vram} GB VRAM`);
  if (product.cores) specs.push(`${product.cores} Cores`);
  if (product.clockSpeed) specs.push(`${product.clockSpeed} GHz`);
  if (product.capacity) specs.push(`${product.capacity} GB`);
  if (product.speed) specs.push(`${product.speed} MT/s`);
  if (product.connectionType) specs.push(product.connectionType);
  if (product.rayTracingSupport) specs.push('Ray Tracing');

  // Also check specifications object if top-level fields are absent
  const s = product.specifications || {};
  if (specs.length < 3 && s.refreshRate && !product.refreshRate) specs.push(String(s.refreshRate));
  if (specs.length < 3 && s.responseTime) specs.push(String(s.responseTime));
  if (specs.length < 3 && s.dpi) specs.push(String(s.dpi));
  if (specs.length < 3 && s.memory && !product.vram) specs.push(String(s.memory));
  if (specs.length < 3 && s.switchType) specs.push(String(s.switchType));

  return specs.slice(0, 3);
}

export function getTelemetryMeters(product) {
  const cat = getCategoryName(product).toLowerCase();
  const perf = Math.min(98, Math.max(68, Math.round(product?.performanceScore || (cat.includes('gpu') || cat.includes('laptop') ? 94 : 86))));

  if (cat.includes('monitor')) {
    return [
      { label: 'Refresh clarity', value: product?.refreshRate ? `${product.refreshRate} Hz` : '240 Hz', pct: 95 },
      { label: 'Pixel response', value: product?.specifications?.responseTime || '0.03 ms', pct: 96 },
      { label: 'Color coverage', value: '98% DCI-P3', pct: 92 },
    ];
  }
  if (cat.includes('gpu') || cat.includes('cpu') || cat.includes('laptop') || cat.includes('desktop')) {
    return [
      { label: 'Frame pacing', value: `${perf}/100`, pct: perf },
      { label: 'Thermal headroom', value: product?.powerConsumption ? `${product.powerConsumption} W` : 'Vapor chamber', pct: 89 },
      { label: 'Architecture tier', value: product?.rayTracingSupport ? 'RT + AI' : 'High clock', pct: 93 },
    ];
  }
  return [
    { label: 'Input latency', value: product?.specifications?.pollRate || '1000 Hz', pct: 94 },
    { label: 'Build precision', value: product?.connectionType || 'Pro grade', pct: 90 },
    { label: 'Endurance', value: '3-yr spec', pct: 88 },
  ];
}

export function GamingSpecChips({ product, max = 3 }) {
  const chips = extractGamingSpecs(product).slice(0, max);
  if (chips.length === 0) return null;

  return (
    <div className="gaming-spec-chips" aria-label="Hardware highlights">
      {chips.map((chip) => (
        <span key={chip} className="gaming-spec-chip mono">
          {chip}
        </span>
      ))}
    </div>
  );
}

export function HardwareTelemetryBars({ product }) {
  const meters = getTelemetryMeters(product);
  return (
    <div className="gaming-telemetry-panel">
      <div className="gaming-telemetry-head">
        <span>Hardware telemetry profile</span>
        <span className="mono">{getCategoryName(product)}</span>
      </div>
      <div className="gaming-telemetry-list">
        {meters.map((m) => (
          <div key={m.label} className="gaming-telemetry-row">
            <div className="gaming-telemetry-meta">
              <span>{m.label}</span>
              <span className="mono">{m.value}</span>
            </div>
            <div className="gaming-telemetry-track" aria-hidden="true">
              <div className="gaming-telemetry-fill" style={{ width: `${m.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
