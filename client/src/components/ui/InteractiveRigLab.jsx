import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Crosshair,
  Keyboard,
  Monitor,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import SegmentedControl from './SegmentedControl';
import './InteractiveRigLab.css';

const LAB_TABS = [
  { value: 'switches', label: 'Switch Tester', icon: Keyboard },
  { value: 'refresh', label: '240 Hz Clarity', icon: Monitor },
  { value: 'aim', label: 'Aim Latency', icon: Crosshair },
];

const KEYS = [
  { code: 'Escape', label: 'ESC', accent: true, pitch: 260 },
  { code: 'KeyW', label: 'W', pitch: 310 },
  { code: 'KeyA', label: 'A', pitch: 290 },
  { code: 'KeyS', label: 'S', pitch: 280 },
  { code: 'KeyD', label: 'D', pitch: 300 },
  { code: 'ShiftLeft', label: 'SHIFT', wide: true, pitch: 240 },
  { code: 'Space', label: 'SPACE', space: true, pitch: 210 },
];

export default function InteractiveRigLab() {
  const [activeTab, setActiveTab] = useState('switches');
  const navigate = useNavigate();

  // --- TAB 1: MECHANICAL SWITCH TESTER ---
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [actuationMm, setActuationMm] = useState(0.4);
  const [soundOn, setSoundOn] = useState(true);
  const [lastKeyInfo, setLastKeyInfo] = useState('Tap any key or press WASD');
  const [keyHits, setKeyHits] = useState(0);
  const audioCtxRef = useRef(null);

  const playSwitchThock = useCallback(
    (pitch = 290) => {
      if (!soundOn || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } catch {
        // Ignore audio errors if blocked by browser policy
      }
    },
    [soundOn]
  );

  const triggerKeyPress = useCallback(
    (keyObj) => {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.add(keyObj.code);
        return next;
      });
      setKeyHits((c) => c + 1);
      setLastKeyInfo(`${keyObj.label} · ${actuationMm.toFixed(1)} mm · 0.125 ms`);
      playSwitchThock(keyObj.pitch);

      window.setTimeout(() => {
        setPressedKeys((prev) => {
          const next = new Set(prev);
          next.delete(keyObj.code);
          return next;
        });
      }, 140);
    },
    [actuationMm, playSwitchThock]
  );

  useEffect(() => {
    if (activeTab !== 'switches') return;
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const found = KEYS.find((k) => k.code === e.code);
      if (found) {
        if (e.code === 'Space') e.preventDefault();
        triggerKeyPress(found);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, triggerKeyPress]);

  // --- TAB 2: 240 HZ MONITOR CLARITY SIMULATOR ---
  const [simHz, setSimHz] = useState(240);
  const trackStageRef = useRef(null);
  const laneRef = useRef(null);
  const puck60Ref = useRef(null);
  const puckSelectedRef = useRef(null);
  const [simVisible, setSimVisible] = useState(true);

  useEffect(() => {
    if (activeTab !== 'refresh') return;
    const el = trackStageRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(([entry]) => setSimVisible(entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'refresh' || !simVisible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let last60 = 0;
    let lastSel = 0;
    const stepMsSel = 1000 / simHz;
    const stepMs60 = 1000 / 60;

    const start = performance.now();

    const loop = (now) => {
      const t = (now - start) / 1000;
      const laneW = laneRef.current ? Math.max(120, laneRef.current.clientWidth - 58) : 280;
      const travelX = ((Math.sin(t * 2.1) + 1) / 2) * laneW;

      if (now - last60 >= stepMs60) {
        last60 = now;
        if (puck60Ref.current) {
          puck60Ref.current.style.transform = `translate3d(${travelX}px, 0, 0)`;
        }
      }
      if (now - lastSel >= stepMsSel) {
        lastSel = now;
        if (puckSelectedRef.current) {
          puckSelectedRef.current.style.transform = `translate3d(${travelX}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, simHz, simVisible]);

  // --- TAB 3: PLAYABLE AIM LATENCY ARENA ---
  const [dpiMode, setDpiMode] = useState(1600);
  const [targetPos, setTargetPos] = useState({ x: 52, y: 48 });
  const [hits, setHits] = useState(0);
  const [lastReaction, setLastReaction] = useState(null);
  const [bestReaction, setBestReaction] = useState(null);
  const spawnTimeRef = useRef(performance.now());

  const spawnNewTarget = () => {
    const nextX = 14 + Math.round(Math.random() * 72);
    const nextY = 18 + Math.round(Math.random() * 64);
    setTargetPos({ x: nextX, y: nextY });
    spawnTimeRef.current = performance.now();
  };

  const handleTargetHit = () => {
    const now = performance.now();
    const delta = Math.max(80, Math.round(now - spawnTimeRef.current));
    setHits((h) => h + 1);
    setLastReaction(delta);
    setBestReaction((prev) => (prev === null ? delta : Math.min(prev, delta)));
    playSwitchThock(420);
    spawnNewTarget();
  };

  return (
    <section className="rig-lab-section">
      <div className="container">
        <div className="rig-lab-header">
          <div>
            <h2>Interactive hardware lab</h2>
            <p>Test mechanical actuation, compare refresh pacing, or clock your click latency.</p>
          </div>

          <SegmentedControl
            items={LAB_TABS}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Interactive hardware tests"
          />
        </div>

        <div className="rig-lab-card surface-panel">
          {/* TAB 1: MECHANICAL SWITCH TESTER */}
          {activeTab === 'switches' && (
            <div className="lab-grid">
              <div className="lab-stage hd-grid-stage">
                <div className="lab-stage-bar">
                  <span className="mono">{lastKeyInfo}</span>
                  <div className="lab-stage-right">
                    <span className="mono">Hits: {keyHits}</span>
                    <button
                      type="button"
                      className="lab-icon-toggle"
                      aria-label={soundOn ? 'Mute switch sound' : 'Enable switch sound'}
                      onClick={() => setSoundOn((s) => !s)}
                    >
                      {soundOn ? <Volume2 size={14} strokeWidth={1.6} /> : <VolumeX size={14} strokeWidth={1.6} />}
                    </button>
                  </div>
                </div>

                <div className="key-cluster-wrap">
                  <div className="key-cluster-row">
                    <button
                      type="button"
                      className={`lab-keycap is-accent ${pressedKeys.has('Escape') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[0])}
                    >
                      ESC
                    </button>
                    <button
                      type="button"
                      className={`lab-keycap ${pressedKeys.has('KeyW') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[1])}
                    >
                      W
                    </button>
                    <div className="lab-key-spacer" aria-hidden="true" />
                  </div>

                  <div className="key-cluster-row">
                    <button
                      type="button"
                      className={`lab-keycap ${pressedKeys.has('KeyA') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[2])}
                    >
                      A
                    </button>
                    <button
                      type="button"
                      className={`lab-keycap ${pressedKeys.has('KeyS') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[3])}
                    >
                      S
                    </button>
                    <button
                      type="button"
                      className={`lab-keycap ${pressedKeys.has('KeyD') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[4])}
                    >
                      D
                    </button>
                  </div>

                  <div className="key-cluster-row">
                    <button
                      type="button"
                      className={`lab-keycap is-wide ${pressedKeys.has('ShiftLeft') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[5])}
                    >
                      SHIFT
                    </button>
                    <button
                      type="button"
                      className={`lab-keycap is-space ${pressedKeys.has('Space') ? 'is-down' : ''}`}
                      onPointerDown={() => triggerKeyPress(KEYS[6])}
                    >
                      SPACE
                    </button>
                  </div>
                </div>
              </div>

              <div className="lab-info-col">
                <span className="lab-kicker mono">Rapid Trigger · OmniPoint Spec</span>
                <h3>Magnetic hall-effect actuation</h3>
                <p>
                  Tap keys on mobile or press <strong>W A S D / Space / Esc</strong> on your
                  keyboard to hear acoustic switch feedback and test sub-millimeter trigger travel.
                </p>

                <div className="lab-control-well">
                  <div className="lab-control-label">
                    <span>Actuation point</span>
                    <span className="mono">{actuationMm.toFixed(1)} mm</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="3.6"
                    step="0.1"
                    aria-label="Key actuation depth in millimeters"
                    value={actuationMm}
                    onChange={(e) => setActuationMm(parseFloat(e.target.value))}
                  />
                  <div className="lab-range-ends mono">
                    <span>0.1 mm rapid</span>
                    <span>3.6 mm deep</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-primary lab-cta"
                  onClick={() => navigate('/products?category=Keyboards')}
                >
                  <span>Shop mechanical keyboards</span>
                  <ArrowUpRight size={16} strokeWidth={1.6} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: 240 HZ MONITOR CLARITY */}
          {activeTab === 'refresh' && (
            <div className="lab-grid" ref={trackStageRef}>
              <div className="lab-stage hd-grid-stage">
                <div className="lab-stage-bar">
                  <span className="mono">Frame interval compare</span>
                  <span className="mono lab-accent-txt">
                    {(1000 / simHz).toFixed(2)} ms / frame
                  </span>
                </div>

                <div className="refresh-tracks">
                  <div className="refresh-row">
                    <span className="refresh-label mono">60 Hz standard</span>
                    <div ref={laneRef} className="refresh-lane">
                      <div ref={puck60Ref} className="refresh-puck is-muted" />
                    </div>
                  </div>

                  <div className="refresh-row">
                    <span className="refresh-label mono">{simHz} Hz OLED</span>
                    <div className="refresh-lane">
                      <div ref={puckSelectedRef} className="refresh-puck is-volt" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="lab-info-col">
                <span className="lab-kicker mono">0.03 ms GtG · Adaptive Sync</span>
                <h3>See 240 Hz motion clarity</h3>
                <p>
                  Compare a standard 60 Hz panel against high-refresh OLED motion cadence. Lower
                  frame intervals cut ghosting during fast flick shots.
                </p>

                <div className="lab-hz-pills" role="group" aria-label="Select monitor refresh rate">
                  {[60, 144, 240].map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      className={`lab-hz-btn mono ${simHz === hz ? 'is-active' : ''}`}
                      onClick={() => setSimHz(hz)}
                    >
                      {hz} Hz
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-primary lab-cta"
                  onClick={() => navigate('/products?category=Monitors')}
                >
                  <span>Shop 240 Hz monitors</span>
                  <ArrowUpRight size={16} strokeWidth={1.6} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PLAYABLE AIM LATENCY ARENA */}
          {activeTab === 'aim' && (
            <div className="lab-grid">
              <div className="lab-stage hd-grid-stage">
                <div className="lab-stage-bar">
                  <span className="mono">
                    {lastReaction ? `Last: ${lastReaction} ms` : 'Tap target to clock speed'}
                  </span>
                  <div className="lab-stage-right">
                    <span className="mono lab-accent-txt">
                      {bestReaction ? `Best: ${bestReaction} ms` : `Hits: ${hits}`}
                    </span>
                    <button
                      type="button"
                      className="lab-icon-toggle"
                      aria-label="Reset reaction score"
                      onClick={() => {
                        setHits(0);
                        setLastReaction(null);
                        setBestReaction(null);
                        spawnNewTarget();
                      }}
                    >
                      <RotateCcw size={14} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                <div className="aim-arena">
                  <button
                    type="button"
                    className="aim-target"
                    style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                    aria-label="Calibrate target"
                    onPointerDown={handleTargetHit}
                  >
                    <Crosshair size={18} strokeWidth={2} />
                  </button>
                </div>
              </div>

              <div className="lab-info-col">
                <span className="lab-kicker mono">30K Optical · Sub-65g Shell</span>
                <h3>Click-latency calibration</h3>
                <p>
                  Tap or click the target as fast as it relocates. Pair sub-millisecond wireless
                  polling with lightweight skates for consistent flick accuracy.
                </p>

                <div className="lab-hz-pills" role="group" aria-label="Sensor DPI preset">
                  {[800, 1600, 3200].map((dpi) => (
                    <button
                      key={dpi}
                      type="button"
                      className={`lab-hz-btn mono ${dpiMode === dpi ? 'is-active' : ''}`}
                      onClick={() => setDpiMode(dpi)}
                    >
                      {dpi} DPI
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-primary lab-cta"
                  onClick={() => navigate('/products?category=Mice')}
                >
                  <span>Shop esports mice</span>
                  <ArrowUpRight size={16} strokeWidth={1.6} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
