import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { SOLAR_BODIES } from '../data/portfolioData';

const ELLIPSE_Y = 0.56;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
const DEG_TO_RAD = Math.PI / 180;

// Approximate J2000 Keplerian orbital elements (mean longitude L0 in deg,
// daily motion rate in deg/day, eccentricity e, longitude of perihelion in deg)
// Accurate to ~1° for 1800–2050 CE.
const ORBITAL_ELEMENTS = {
  mercury: { L0: 252.2509, rate: 4.09233445, e: 0.20563, peri: 77.4564 },
  venus: { L0: 181.9798, rate: 1.60213034, e: 0.00677, peri: 131.5637 },
  earth: { L0: 100.4665, rate: 0.98564736, e: 0.01671, peri: 102.9373 },
  mars: { L0: 355.433, rate: 0.52403295, e: 0.0934, peri: 336.0602 },
  jupiter: { L0: 34.3515, rate: 0.08309121, e: 0.04849, peri: 14.3312 },
  saturn: { L0: 50.0774, rate: 0.03345965, e: 0.05551, peri: 93.0572 },
  uranus: { L0: 314.055, rate: 0.01173129, e: 0.0463, peri: 173.0052 },
  neptune: { L0: 304.3487, rate: 0.00598103, e: 0.00899, peri: 48.1202 },
};

function normalizeDeg(deg) {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

function getHeliocentricLongitudeRad(planetId, timestampMs) {
  const el = ORBITAL_ELEMENTS[planetId];
  if (!el) return 0;
  const daysSinceJ2000 = (timestampMs - J2000_MS) / 86400000;
  const meanLon = normalizeDeg(el.L0 + el.rate * daysSinceJ2000);
  const meanAnomalyRad = normalizeDeg(meanLon - el.peri) * DEG_TO_RAD;
  const equationOfCenter =
    2 * el.e * Math.sin(meanAnomalyRad) + 1.25 * el.e * el.e * Math.sin(2 * meanAnomalyRad);
  const trueLonDeg = normalizeDeg(el.peri + meanAnomalyRad / DEG_TO_RAD + equationOfCenter / DEG_TO_RAD);
  return trueLonDeg * DEG_TO_RAD;
}

function getRealAngles(timestampMs) {
  return SOLAR_BODIES.map((body) =>
    body.id === 'sun' ? 0 : getHeliocentricLongitudeRad(body.id, timestampMs)
  );
}

function getMoonLongitudeRad(timestampMs) {
  const daysSinceJ2000 = (timestampMs - J2000_MS) / 86400000;
  return normalizeDeg(218.316 + 13.176396 * daysSinceJ2000) * DEG_TO_RAD;
}

function formatUtcTimestamp(ms) {
  const d = new Date(ms);
  const datePart = d.toISOString().slice(0, 10);
  const timePart = d.toISOString().slice(11, 19);
  return `${datePart} ${timePart} UTC`;
}

function createStars(count) {
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.35 + 0.35,
      alpha: Math.random() * 0.55 + 0.2,
      twinkleSpeed: Math.random() * 1.8 + 0.6,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.8 + 0.2,
    });
  }
  return stars;
}

function createAsteroids(count) {
  const belt = [];
  for (let i = 0; i < count; i += 1) {
    belt.push({
      angle: Math.random() * Math.PI * 2,
      radiusOffset: (Math.random() - 0.5) * 18,
      speed: 0.48 + Math.random() * 0.14,
      size: Math.random() * 1.2 + 0.5,
      alpha: Math.random() * 0.35 + 0.18,
    });
  }
  return belt;
}

export default function SolarSystem({ embedded = false }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);

  const [mode, setMode] = useState('live'); // 'live' | 'sim'
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedId, setSelectedId] = useState('earth');
  const [hoveredId, setHoveredId] = useState(null);
  const [liveTimeMs, setLiveTimeMs] = useState(() => Date.now());

  const stateRef = useRef({
    mode,
    isPlaying,
    speed,
    showOrbits,
    showLabels,
    selectedId,
    hoveredId,
    angles: getRealAngles(Date.now()),
    mouseX: 0,
    mouseY: 0,
    positions: [],
    stars: createStars(160),
    asteroids: createAsteroids(95),
  });

  useEffect(() => {
    stateRef.current.mode = mode;
    if (mode === 'live') {
      const now = Date.now();
      stateRef.current.angles = getRealAngles(now);
      setLiveTimeMs(now);
    }
  }, [mode]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.speed = speed;
  }, [speed]);

  useEffect(() => {
    stateRef.current.showOrbits = showOrbits;
  }, [showOrbits]);

  useEffect(() => {
    stateRef.current.showLabels = showLabels;
  }, [showLabels]);

  useEffect(() => {
    stateRef.current.selectedId = selectedId;
  }, [selectedId]);

  useEffect(() => {
    stateRef.current.hoveredId = hoveredId;
  }, [hoveredId]);

  // Keep the UTC readout ticking every second while in real-time mode
  useEffect(() => {
    if (mode !== 'live') return undefined;
    const id = setInterval(() => {
      setLiveTimeMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [mode]);

  const handleSyncNow = () => {
    const now = Date.now();
    stateRef.current.angles = getRealAngles(now);
    setLiveTimeMs(now);
    setMode('live');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId;
    let lastTime = performance.now();

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawPlanetBody = (body, x, y, r, isSelected, isHovered, timeSec, realNowMs) => {
      if (body.id === 'sun') {
        const pulse = 1 + Math.sin(timeSec * 2.1) * 0.04;
        const corona = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1 * pulse);
        corona.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
        corona.addColorStop(0.28, 'rgba(245, 185, 66, 0.42)');
        corona.addColorStop(0.62, 'rgba(245, 158, 11, 0.1)');
        corona.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(x, y, r * 3.1 * pulse, 0, Math.PI * 2);
        ctx.fill();

        const sunFill = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.15, x, y, r);
        sunFill.addColorStop(0, '#fff7d6');
        sunFill.addColorStop(0.5, '#f5b942');
        sunFill.addColorStop(1, '#c97a16');
        ctx.fillStyle = sunFill;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Saturn back ring
        if (body.hasRings) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-0.28);
          ctx.strokeStyle = 'rgba(230, 207, 152, 0.45)';
          ctx.lineWidth = r * 0.48;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.05, r * 0.62, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(210, 186, 132, 0.25)';
          ctx.lineWidth = r * 0.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.45, r * 0.74, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Uranus faint ring
        if (body.hasSubtleRing) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(1.1);
          ctx.strokeStyle = 'rgba(128, 216, 218, 0.35)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.75, r * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Main sphere with directional lighting
        const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.12, x, y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.22, body.color);
        grad.addColorStop(1, '#0b101b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        // Jupiter subtle atmospheric bands
        if (body.isGasGiant) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = 'rgba(155, 98, 56, 0.35)';
          ctx.fillRect(x - r, y - r * 0.42, r * 2, r * 0.22);
          ctx.fillStyle = 'rgba(246, 224, 190, 0.28)';
          ctx.fillRect(x - r, y - r * 0.08, r * 2, r * 0.18);
          ctx.fillStyle = 'rgba(186, 114, 72, 0.32)';
          ctx.fillRect(x - r, y + r * 0.24, r * 2, r * 0.2);
          ctx.restore();
        }

        // Earth orbiting Moon (real geocentric phase angle in live mode)
        if (body.hasMoon) {
          const moonAngle =
            stateRef.current.mode === 'live' ? getMoonLongitudeRad(realNowMs) : timeSec * 1.9;
          const mx = x + Math.cos(moonAngle) * (r + 9);
          const my = y - Math.sin(moonAngle) * (r + 9) * 0.65;
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.8, r * 0.28), 0, Math.PI * 2);
          ctx.fill();
        }

        // Saturn front ring
        if (body.hasRings) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-0.28);
          ctx.strokeStyle = 'rgba(235, 214, 162, 0.68)';
          ctx.lineWidth = r * 0.48;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.05, r * 0.62, 0, 0, Math.PI);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(210, 186, 132, 0.32)';
          ctx.lineWidth = r * 0.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.45, r * 0.74, 0, 0, Math.PI);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Selection / hover reticle ring
      if (isSelected || isHovered) {
        ctx.save();
        ctx.strokeStyle = isSelected ? 'rgba(245, 185, 66, 0.85)' : 'rgba(241, 245, 249, 0.55)';
        ctx.lineWidth = isSelected ? 1.6 : 1.1;
        ctx.beginPath();
        ctx.arc(x, y, r + 6.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Label
      if (stateRef.current.showLabels || isSelected || isHovered) {
        ctx.save();
        ctx.font = `${isSelected || isHovered ? '600' : '400'} 11px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = isSelected
          ? '#f5b942'
          : isHovered
            ? '#f8fafc'
            : 'rgba(203, 213, 225, 0.72)';
        ctx.fillText(body.name, x, y + r + 17);
        ctx.restore();
      }
    };

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;
      const realNowMs = Date.now();

      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const cx = width * 0.5;
      const cy = height * 0.5;

      const maxX = width * 0.44;
      const maxY = (height * 0.42) / ELLIPSE_Y;
      const scale = Math.max(0.46, Math.min(1.18, Math.min(maxX, maxY) / 316));

      ctx.clearRect(0, 0, width, height);

      // Deep space background stars with gentle mouse parallax
      const st = stateRef.current;
      for (let i = 0; i < st.stars.length; i += 1) {
        const star = st.stars[i];
        const px = star.x * width + st.mouseX * 14 * star.depth;
        const py = star.y * height + st.mouseY * 10 * star.depth;
        const twinkle = 0.65 + 0.35 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${star.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(px, py, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle center nebula warmth
      const ambient = ctx.createRadialGradient(cx, cy, 10, cx, cy, 340 * scale);
      ambient.addColorStop(0, 'rgba(245, 185, 66, 0.08)');
      ambient.addColorStop(0.55, 'rgba(30, 58, 95, 0.06)');
      ambient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Orbit rings
      if (st.showOrbits) {
        SOLAR_BODIES.forEach((body) => {
          if (body.orbitRadius === 0) return;
          const rx = body.orbitRadius * scale;
          const ry = rx * ELLIPSE_Y;
          const active = st.selectedId === body.id || st.hoveredId === body.id;
          ctx.strokeStyle = active ? 'rgba(245, 185, 66, 0.42)' : 'rgba(148, 163, 184, 0.16)';
          ctx.lineWidth = active ? 1.3 : 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
      }

      // Asteroid belt between Mars (138) and Jupiter (186)
      for (let i = 0; i < st.asteroids.length; i += 1) {
        const rock = st.asteroids[i];
        if (st.mode === 'sim' && st.isPlaying) {
          rock.angle += rock.speed * 0.11 * st.speed * dt;
        } else if (st.mode === 'live') {
          rock.angle += rock.speed * 0.008 * dt;
        }
        const r = (162 + rock.radiusOffset) * scale;
        const ax = cx + Math.cos(rock.angle) * r;
        const ay = cy - Math.sin(rock.angle) * r * ELLIPSE_Y;
        ctx.fillStyle = `rgba(180, 192, 210, ${rock.alpha})`;
        ctx.fillRect(ax, ay, rock.size, rock.size);
      }

      // Update & calculate body positions (counter-clockwise looking from north ecliptic pole)
      const renderQueue = SOLAR_BODIES.map((body, idx) => {
        if (body.speed > 0) {
          if (st.mode === 'live') {
            st.angles[idx] = getHeliocentricLongitudeRad(body.id, realNowMs);
          } else if (st.isPlaying) {
            st.angles[idx] = (st.angles[idx] + body.speed * 0.24 * st.speed * dt) % (Math.PI * 2);
          }
        }
        const rx = body.orbitRadius * scale;
        const ry = rx * ELLIPSE_Y;
        const x = body.orbitRadius === 0 ? cx : cx + Math.cos(st.angles[idx]) * rx;
        const y = body.orbitRadius === 0 ? cy : cy - Math.sin(st.angles[idx]) * ry;
        const scaledR = Math.max(3.6, body.radius * Math.min(1.05, Math.max(0.66, scale)));
        return { body, x, y, r: scaledR };
      });

      st.positions = renderQueue;

      // Subtle directional trail arcs showing counter-clockwise motion
      if (st.showOrbits) {
        SOLAR_BODIES.forEach((body, idx) => {
          if (body.orbitRadius === 0) return;
          const rx = body.orbitRadius * scale;
          const ry = rx * ELLIPSE_Y;
          const curAngle = st.angles[idx];
          const trailSpan = st.selectedId === body.id || st.hoveredId === body.id ? 0.55 : 0.28;
          const steps = 16;
          ctx.lineCap = 'round';
          for (let s = 0; s < steps; s += 1) {
            const t0 = s / steps;
            const t1 = (s + 1) / steps;
            const a0 = curAngle - trailSpan * (1 - t0);
            const a1 = curAngle - trailSpan * (1 - t1);
            ctx.strokeStyle = body.color;
            ctx.globalAlpha = t1 * (st.selectedId === body.id ? 0.55 : 0.26);
            ctx.lineWidth = st.selectedId === body.id ? 2 : 1.4;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a0) * rx, cy - Math.sin(a0) * ry);
            ctx.lineTo(cx + Math.cos(a1) * rx, cy - Math.sin(a1) * ry);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        });
      }

      // Sort back-to-front by Y coordinate so closer planets overlap Sun naturally
      renderQueue.sort((a, b) => a.y - b.y);
      renderQueue.forEach(({ body, x, y, r }) => {
        drawPlanetBody(
          body,
          x,
          y,
          r,
          st.selectedId === body.id,
          st.hoveredId === body.id,
          timeSec,
          realNowMs
        );
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const findHitBody = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    let closest = null;
    let minDist = Infinity;

    stateRef.current.positions.forEach(({ body, x, y, r }) => {
      const hitRadius = Math.max(18, r + 10);
      const dist = Math.hypot(mx - x, my - y);
      if (dist <= hitRadius && dist < minDist) {
        minDist = dist;
        closest = body;
      }
    });

    return closest;
  };

  const handleMouseMove = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    stateRef.current.mouseX = (event.clientX - rect.left) / rect.width - 0.5;
    stateRef.current.mouseY = (event.clientY - rect.top) / rect.height - 0.5;

    const hit = findHitBody(event.clientX, event.clientY);
    setHoveredId(hit ? hit.id : null);
  };

  const handleClick = (event) => {
    const hit = findHitBody(event.clientX, event.clientY);
    if (hit) {
      setSelectedId(hit.id);
    }
  };

  const selectedBody = SOLAR_BODIES.find((body) => body.id === selectedId) || null;
  const selectedLonDeg =
    selectedBody && selectedBody.id !== 'sun'
      ? normalizeDeg(getHeliocentricLongitudeRad(selectedBody.id, liveTimeMs) / DEG_TO_RAD).toFixed(
          1
        )
      : null;

  const shell = (
        <div className="solar-shell">
          <div className="solar-topbar">
            <div>
              <div className="solar-topbar-title">
                <Sparkles size={16} color="#f5b942" />
                <span>Interactive Solar System</span>
                {mode === 'live' && (
                  <span className="live-utc-badge" title="Calculated from J2000 Keplerian elements">
                    <Clock size={12} />
                    <span>{formatUtcTimestamp(liveTimeMs)}</span>
                  </span>
                )}
              </div>
              <div className="solar-topbar-hint">
                {mode === 'live'
                  ? 'Showing real-life heliocentric planetary alignment for right now (J2000 ephemeris)'
                  : 'Fast-forward simulation mode — switch back to Live for today’s real alignment'}
              </div>
            </div>

            <div className="solar-controls">
              <div className="mode-switch" role="group" aria-label="Solar system mode">
                <button
                  type="button"
                  className={`ctrl-btn ${mode === 'live' ? 'active' : ''}`}
                  onClick={() => setMode('live')}
                  title="Real-life planetary positions for current UTC time"
                >
                  <span>Live</span>
                </button>
                <button
                  type="button"
                  className={`ctrl-btn ${mode === 'sim' ? 'active' : ''}`}
                  onClick={() => setMode('sim')}
                  title="Accelerated orbital simulation"
                >
                  <span>Fast Orbit</span>
                </button>
              </div>

              {mode === 'sim' ? (
                <>
                  <button
                    type="button"
                    className={`ctrl-btn ${isPlaying ? 'active' : ''}`}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? 'Pause orbits' : 'Play orbits'}
                  >
                    {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <label className="speed-control" htmlFor="orbit-speed">
                    <span>{speed.toFixed(1)}x</span>
                    <input
                      id="orbit-speed"
                      type="range"
                      min="0.2"
                      max="3.5"
                      step="0.1"
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                    />
                  </label>

                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={handleSyncNow}
                    title="Reset planets to real-life positions right now"
                  >
                    <RotateCcw size={13} />
                    <span>Sync Now</span>
                  </button>
                </>
              ) : null}

              <button
                type="button"
                className={`ctrl-btn ${showOrbits ? 'active' : ''}`}
                onClick={() => setShowOrbits((prev) => !prev)}
                title="Toggle orbit paths"
              >
                {showOrbits ? <Eye size={13} /> : <EyeOff size={13} />}
                <span>Orbits</span>
              </button>

              <button
                type="button"
                className={`ctrl-btn ${showLabels ? 'active' : ''}`}
                onClick={() => setShowLabels((prev) => !prev)}
                title="Toggle planet labels"
              >
                <Tag size={13} />
                <span>Labels</span>
              </button>
            </div>
          </div>

          <div className="solar-stage" ref={stageRef}>
            <canvas
              ref={canvasRef}
              className="solar-canvas"
              style={{ cursor: hoveredId ? 'pointer' : 'default' }}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredId(null)}
              onClick={handleClick}
              aria-label="Interactive real-time solar system simulation"
            />

            {selectedBody && (
              <aside className="planet-inspector" aria-live="polite">
                <div className="inspector-header">
                  <div>
                    <div className="inspector-title-row">
                      <span
                        className="planet-dot"
                        style={{ backgroundColor: selectedBody.color }}
                      />
                      <h3 className="inspector-name">{selectedBody.name}</h3>
                    </div>
                    <div className="inspector-role">{selectedBody.role}</div>
                  </div>
                  <button
                    type="button"
                    className="inspector-close"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close planet details"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="inspector-desc">{selectedBody.fact}</p>

                <div className="inspector-stats">
                  <div className="stat-cell">
                    <div className="stat-label">Distance</div>
                    <div className="stat-value">{selectedBody.distance}</div>
                  </div>
                  <div className="stat-cell">
                    <div className="stat-label">
                      {selectedLonDeg ? 'Live Longitude' : 'Orbit'}
                    </div>
                    <div className="stat-value">
                      {selectedLonDeg ? `${selectedLonDeg}°` : selectedBody.period}
                    </div>
                  </div>
                  {selectedBody.orbitalSpeed && (
                    <div className="stat-cell">
                      <div className="stat-label">Real Speed</div>
                      <div className="stat-value">{selectedBody.orbitalSpeed}</div>
                    </div>
                  )}
                  <div className="stat-cell">
                    <div className="stat-label">Orbit Period</div>
                    <div className="stat-value">{selectedBody.period}</div>
                  </div>
                </div>

                <a href={selectedBody.linkHref} className="inspector-link">
                  <span>{selectedBody.linkLabel}</span>
                  <ArrowRight size={14} />
                </a>
              </aside>
            )}
          </div>

          <div className="planet-strip" role="tablist" aria-label="Select celestial body">
            {SOLAR_BODIES.map((body) => (
              <button
                key={body.id}
                type="button"
                role="tab"
                aria-selected={selectedId === body.id}
                className={`planet-pill ${selectedId === body.id ? 'active' : ''}`}
                onClick={() => setSelectedId(body.id)}
              >
                <span className="planet-dot" style={{ backgroundColor: body.color }} />
                <span>{body.name}</span>
              </button>
            ))}
          </div>
        </div>
  );

  if (embedded) return shell;

  return (
    <section id="solar-system" className="solar-section" aria-label="Interactive Solar System">
      <div className="container">{shell}</div>
    </section>
  );
}
