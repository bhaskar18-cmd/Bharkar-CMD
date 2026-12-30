import React, { useEffect, useRef, useState } from 'react';
import { Clock, Eye, EyeOff, RefreshCw, Satellite, X } from 'lucide-react';

// Simplified equirectangular continent outlines [lon, lat] for crisp zero-dependency rendering
const CONTINENTS = [
  // North America
  [
    [-168, 65], [-160, 70], [-140, 70], [-125, 70], [-105, 68], [-82, 62],
    [-64, 58], [-55, 51], [-66, 44], [-75, 35], [-81, 25], [-85, 29],
    [-97, 26], [-96, 19], [-87, 21], [-83, 10], [-78, 8], [-86, 13],
    [-95, 16], [-105, 20], [-112, 28], [-117, 32], [-124, 41], [-125, 49],
    [-138, 59], [-152, 60], [-166, 56], [-168, 65],
  ],
  // Greenland
  [
    [-44, 60], [-22, 70], [-18, 81], [-52, 82], [-68, 76], [-52, 64], [-44, 60],
  ],
  // South America
  [
    [-78, 9], [-68, 11], [-58, 7], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-52, -33], [-64, -42], [-68, -54], [-74, -52], [-73, -38],
    [-71, -18], [-81, -5], [-78, 9],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
    [5, 62], [18, 69], [30, 70], [42, 66], [42, 50], [32, 46], [26, 41],
    [22, 37], [15, 38], [10, 44], [3, 42], [-5, 36], [-9, 37],
  ],
  // UK
  [
    [-6, 50], [2, 51], [1, 55], [-4, 58], [-6, 55], [-6, 50],
  ],
  // Africa
  [
    [-17, 15], [-13, 27], [-6, 36], [10, 37], [25, 32], [33, 31],
    [43, 12], [51, 11], [41, -4], [40, -16], [33, -26], [28, -33],
    [18, -34], [14, -22], [11, -6], [9, 4], [2, 6], [-8, 5], [-15, 11], [-17, 15],
  ],
  // Madagascar
  [
    [44, -25], [47, -14], [50, -15], [47, -25], [44, -25],
  ],
  // Asia
  [
    [27, 41], [35, 42], [44, 40], [42, 50], [42, 66], [62, 68], [88, 72],
    [118, 72], [148, 70], [176, 66], [164, 58], [142, 54], [136, 44],
    [129, 35], [122, 31], [119, 24], [109, 21], [106, 11], [100, 14],
    [98, 2], [103, 2], [101, 12], [95, 16], [88, 22], [80, 13], [77, 8],
    [72, 20], [66, 25], [56, 25], [50, 29], [43, 13], [36, 28], [34, 36],
    [27, 37], [27, 41],
  ],
  // India peninsula highlight handled inside Asia outline; Japan
  [
    [130, 31], [136, 34], [141, 38], [145, 43], [141, 44], [137, 38], [131, 34], [130, 31],
  ],
  // Indonesia / SE Asia islands
  [
    [96, 5], [104, -5], [115, -8], [117, -6], [106, -4], [99, 2], [96, 5],
  ],
  [
    [109, 1], [118, 6], [119, -2], [112, -3], [109, 1],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [150, -21],
    [153, -28], [149, -37], [139, -36], [131, -32], [122, -34], [114, -34],
    [113, -26], [114, -22],
  ],
  // New Zealand
  [
    [167, -45], [174, -41], [178, -37], [174, -36], [172, -41], [167, -45],
  ],
  // Antarctica
  [
    [-180, -72], [-130, -73], [-80, -70], [-56, -65], [-10, -70], [35, -70],
    [85, -67], [135, -66], [180, -71], [180, -90], [-180, -90], [-180, -72],
  ],
];

const SATELLITES = [
  {
    id: 'iss',
    name: 'ISS (Zarya)',
    role: 'Space Station · Live API',
    color: '#f5b942',
    altitudeKm: 418,
    velocityKmh: 27580,
    inclinationDeg: 51.6,
    periodMin: 92.9,
    raanDeg: 18,
    phaseDeg: 32,
    description:
      'The International Space Station orbits Earth roughly every 93 minutes. Live position is fetched directly from the public WhereTheISS API with an automatic orbital fallback.',
    liveApi: true,
  },
  {
    id: 'tiangong',
    name: 'Tiangong',
    role: 'Space Station · Orbital Model',
    color: '#ef6c57',
    altitudeKm: 390,
    velocityKmh: 27640,
    inclinationDeg: 41.5,
    periodMin: 92.2,
    raanDeg: 145,
    phaseDeg: 112,
    description:
      'China’s modular crewed space station in Low Earth Orbit, circling the planet roughly 15.6 times per day.',
  },
  {
    id: 'hubble',
    name: 'Hubble',
    role: 'Space Telescope · Orbital Model',
    color: '#56b6d8',
    altitudeKm: 535,
    velocityKmh: 27340,
    inclinationDeg: 28.5,
    periodMin: 95.4,
    raanDeg: 260,
    phaseDeg: 215,
    description:
      'Iconic optical observatory studying deep space above Earth’s atmosphere since 1990.',
  },
  {
    id: 'noaa20',
    name: 'NOAA-20',
    role: 'Weather Satellite · Polar Orbit',
    color: '#6ee7b7',
    altitudeKm: 824,
    velocityKmh: 26780,
    inclinationDeg: 98.7,
    periodMin: 101.4,
    raanDeg: 78,
    phaseDeg: 48,
    description:
      'Sun-synchronous polar-orbiting weather satellite monitoring global storms, temperatures, and atmosphere.',
  },
  {
    id: 'gps',
    name: 'GPS IIF-12',
    role: 'Navigation · Medium Earth Orbit',
    color: '#a3b8ff',
    altitudeKm: 20200,
    velocityKmh: 13940,
    inclinationDeg: 55.0,
    periodMin: 718,
    raanDeg: 202,
    phaseDeg: 290,
    description:
      'Global Positioning System navigation satellite in Medium Earth Orbit providing timing and location signals.',
  },
  {
    id: 'starlink',
    name: 'Starlink-1007',
    role: 'Broadband LEO · Orbital Model',
    color: '#cbd5e1',
    altitudeKm: 550,
    velocityKmh: 27300,
    inclinationDeg: 53.0,
    periodMin: 95.6,
    raanDeg: 320,
    phaseDeg: 155,
    description:
      'Representative Low Earth Orbit communications satellite moving in a tilted global broadband shell.',
  },
];

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const EARTH_ROT_DEG_PER_MIN = 360 / 1436.07; // sidereal day

function normalizeLon(lon) {
  let l = ((lon + 180) % 360 + 360) % 360 - 180;
  return l;
}

// Compute simplified sub-satellite point (lat, lon) on an inclined circular orbit
function propagateSatellite(sat, timestampMs) {
  const minutes = timestampMs / 60000;
  const meanMotionDegPerMin = 360 / sat.periodMin;
  const u = ((sat.phaseDeg + minutes * meanMotionDegPerMin) % 360) * DEG_TO_RAD;
  const inc = sat.inclinationDeg * DEG_TO_RAD;

  const latRad = Math.asin(Math.sin(inc) * Math.sin(u));
  const lonInertial = Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * RAD_TO_DEG + sat.raanDeg;
  const earthRot = (minutes * EARTH_ROT_DEG_PER_MIN) % 360;
  const lon = normalizeLon(lonInertial - earthRot);

  return {
    lat: latRad * RAD_TO_DEG,
    lon,
    altitudeKm: sat.altitudeKm,
    velocityKmh: sat.velocityKmh,
    visibility: null,
    source: 'Orbital Model',
  };
}

// Approximate subsolar point (lat, lon) for live day/night terminator line
function getSubsolarPoint(timestampMs) {
  const d = new Date(timestampMs);
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const dayOfYear = (timestampMs - start) / 86400000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const utcHours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const lon = normalizeLon((12 - utcHours) * 15);
  return { lat: decl, lon };
}

function formatUtc(ms) {
  const d = new Date(ms);
  return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 19)} UTC`;
}

function formatCoord(val, posLabel, negLabel) {
  const abs = Math.abs(val).toFixed(2);
  return `${abs}° ${val >= 0 ? posLabel : negLabel}`;
}

export default function SatelliteTracker() {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);

  const [selectedId, setSelectedId] = useState('iss');
  const [hoveredId, setHoveredId] = useState(null);
  const [showTracks, setShowTracks] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [issLive, setIssLive] = useState(null);
  const [apiStatus, setApiStatus] = useState('loading'); // 'live' | 'fallback' | 'loading'
  const [isRefreshing, setIsRefreshing] = useState(false);

  const stateRef = useRef({
    selectedId,
    hoveredId,
    showTracks,
    issLive,
    screenPoints: [],
  });

  useEffect(() => {
    stateRef.current.selectedId = selectedId;
  }, [selectedId]);

  useEffect(() => {
    stateRef.current.hoveredId = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    stateRef.current.showTracks = showTracks;
  }, [showTracks]);

  useEffect(() => {
    stateRef.current.issLive = issLive;
  }, [issLive]);

  const fetchIssPosition = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        setIssLive({
          lat: data.latitude,
          lon: data.longitude,
          altitudeKm: Math.round(data.altitude),
          velocityKmh: Math.round(data.velocity),
          visibility: data.visibility,
          source: 'Live API',
          fetchedAt: Date.now(),
        });
        setApiStatus('live');
      } else {
        throw new Error('Malformed payload');
      }
    } catch {
      setApiStatus('fallback');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchIssPosition();
    const poll = setInterval(fetchIssPosition, 8000);
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (perfNow) => {
      const tNow = Date.now();
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const st = stateRef.current;

      const project = (lon, lat) => ({
        x: ((lon + 180) / 360) * w,
        y: ((90 - lat) / 180) * h,
      });

      ctx.clearRect(0, 0, w, h);

      // Ocean background
      const ocean = ctx.createLinearGradient(0, 0, 0, h);
      ocean.addColorStop(0, '#070f1e');
      ocean.addColorStop(0.5, '#0b1629');
      ocean.addColorStop(1, '#060c18');
      ctx.fillStyle = ocean;
      ctx.fillRect(0, 0, w, h);

      // Subtle lat/lon graticule
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let lon = -150; lon <= 180; lon += 30) {
        const { x } = project(lon, 0);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const { y } = project(0, lat);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Equator slightly emphasized
      ctx.strokeStyle = 'rgba(86, 182, 216, 0.16)';
      ctx.beginPath();
      const eqY = project(0, 0).y;
      ctx.moveTo(0, eqY);
      ctx.lineTo(w, eqY);
      ctx.stroke();

      // Continents
      ctx.fillStyle = 'rgba(30, 44, 68, 0.88)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1;
      CONTINENTS.forEach((poly) => {
        ctx.beginPath();
        poly.forEach(([lon, lat], idx) => {
          const p = project(lon, lat);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Subtle live daylight zone overlay (solar terminator)
      const sun = getSubsolarPoint(tNow);
      const sunRadLat = sun.lat * DEG_TO_RAD;
      const sunPt = project(sun.lon, sun.lat);
      const dayGlow = ctx.createRadialGradient(sunPt.x, sunPt.y, 10, sunPt.x, sunPt.y, w * 0.42);
      dayGlow.addColorStop(0, 'rgba(245, 185, 66, 0.13)');
      dayGlow.addColorStop(0.55, 'rgba(245, 185, 66, 0.04)');
      dayGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dayGlow;
      ctx.fillRect(0, 0, w, h);

      // Terminator curve
      if (Math.abs(Math.sin(sunRadLat)) > 0.03) {
        ctx.strokeStyle = 'rgba(245, 185, 66, 0.22)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 4) {
          const hourAngle = (lon - sun.lon) * DEG_TO_RAD;
          const termLat =
            Math.atan(-Math.cos(hourAngle) / Math.tan(sunRadLat)) * RAD_TO_DEG;
          const p = project(lon, termLat);
          if (lon === -180) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Small marker for India (user's home base)
      const india = project(78.96, 20.59);
      ctx.fillStyle = 'rgba(245, 185, 66, 0.7)';
      ctx.beginPath();
      ctx.arc(india.x, india.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(245, 185, 66, 0.78)';
      ctx.textAlign = 'center';
      ctx.fillText('India', india.x, india.y - 7);

      // Orbit tracks (past 30 min & next 55 min)
      if (st.showTracks) {
        SATELLITES.forEach((sat) => {
          const active = st.selectedId === sat.id || st.hoveredId === sat.id;
          ctx.strokeStyle = active ? `${sat.color}cc` : `${sat.color}38`;
          ctx.lineWidth = active ? 1.8 : 1;
          ctx.beginPath();
          let prevLon = null;
          for (let offset = -30; offset <= 55; offset += 2.5) {
            const pt = propagateSatellite(sat, tNow + offset * 60000);
            const p = project(pt.lon, pt.lat);
            if (prevLon === null || Math.abs(pt.lon - prevLon) > 180) {
              ctx.moveTo(p.x, p.y);
            } else {
              ctx.lineTo(p.x, p.y);
            }
            prevLon = pt.lon;
          }
          ctx.stroke();
        });
      }

      // Satellites
      const pulse = 0.5 + 0.5 * Math.sin(perfNow / 320);
      const pts = [];
      SATELLITES.forEach((sat) => {
        const useLive = sat.id === 'iss' && st.issLive;
        const pos = useLive ? st.issLive : propagateSatellite(sat, tNow);
        const p = project(pos.lon, pos.lat);
        const isSelected = st.selectedId === sat.id;
        const isHovered = st.hoveredId === sat.id;

        pts.push({ sat, x: p.x, y: p.y, pos });

        // Footprint / pulse ring for selected satellite
        if (isSelected) {
          const ringR = sat.id === 'gps' ? 30 + pulse * 6 : 16 + pulse * 6;
          ctx.strokeStyle = `${sat.color}66`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = `${sat.color}18`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Glow
        const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, isSelected ? 14 : 9);
        glow.addColorStop(0, `${sat.color}cc`);
        glow.addColorStop(1, `${sat.color}00`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSelected ? 14 : 9, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = isSelected || isHovered ? '#ffffff' : sat.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSelected ? 4.8 : 3.8, 0, Math.PI * 2);
        ctx.fill();

        // Label
        ctx.font = `${isSelected || isHovered ? '600' : '400'} 11px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.fillStyle = isSelected ? sat.color : 'rgba(241, 245, 249, 0.85)';
        const labelX = p.x > w - 110 ? p.x - 8 : p.x + 9;
        ctx.textAlign = p.x > w - 110 ? 'right' : 'left';
        ctx.fillText(sat.name.replace(' (Zarya)', ''), labelX, p.y + 4);
      });

      st.screenPoints = pts;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const findHit = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let closest = null;
    let minDist = Infinity;
    stateRef.current.screenPoints.forEach(({ sat, x, y }) => {
      const d = Math.hypot(mx - x, my - y);
      if (d <= 22 && d < minDist) {
        minDist = d;
        closest = sat;
      }
    });
    return closest;
  };

  const selectedSat = SATELLITES.find((s) => s.id === selectedId) || null;
  const selectedTelemetry = selectedSat
    ? selectedSat.id === 'iss' && issLive
      ? issLive
      : propagateSatellite(selectedSat, nowMs)
    : null;

  return (
    <div className="solar-shell">
      <div className="solar-topbar">
        <div>
          <div className="solar-topbar-title">
            <Satellite size={16} color="#56b6d8" />
            <span>Earth &amp; Live Satellites</span>
            <span className="live-utc-badge">
              <Clock size={12} />
              <span>{formatUtc(nowMs)}</span>
            </span>
          </div>
          <div className="solar-topbar-hint">
            {apiStatus === 'live'
              ? 'ISS tracked live via WhereTheISS API · Other craft propagated via real orbital parameters'
              : 'All satellites propagated in real time via orbital models (auto-retrying live ISS feed)'}
          </div>
        </div>

        <div className="solar-controls">
          <button
            type="button"
            className={`ctrl-btn ${apiStatus === 'live' ? 'active' : ''}`}
            onClick={fetchIssPosition}
            title="Refresh live ISS coordinates"
          >
            <RefreshCw size={13} className={isRefreshing ? 'spin' : ''} />
            <span>{apiStatus === 'live' ? 'ISS Live' : 'Sync ISS'}</span>
          </button>

          <button
            type="button"
            className={`ctrl-btn ${showTracks ? 'active' : ''}`}
            onClick={() => setShowTracks((prev) => !prev)}
            title="Toggle orbital ground tracks"
          >
            {showTracks ? <Eye size={13} /> : <EyeOff size={13} />}
            <span>Tracks</span>
          </button>
        </div>
      </div>

      <div className="solar-stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          className="solar-canvas"
          style={{ cursor: hoveredId ? 'pointer' : 'default' }}
          onMouseMove={(e) => {
            const hit = findHit(e.clientX, e.clientY);
            setHoveredId(hit ? hit.id : null);
          }}
          onMouseLeave={() => setHoveredId(null)}
          onClick={(e) => {
            const hit = findHit(e.clientX, e.clientY);
            if (hit) setSelectedId(hit.id);
          }}
          aria-label="Live Earth and active satellite ground track map"
        />

        {selectedSat && selectedTelemetry && (
          <aside className="planet-inspector" aria-live="polite">
            <div className="inspector-header">
              <div>
                <div className="inspector-title-row">
                  <span
                    className="planet-dot"
                    style={{ backgroundColor: selectedSat.color }}
                  />
                  <h3 className="inspector-name">{selectedSat.name}</h3>
                </div>
                <div className="inspector-role">
                  {selectedTelemetry.source === 'Live API'
                    ? 'Space Station · Live API'
                    : selectedSat.role}
                </div>
              </div>
              <button
                type="button"
                className="inspector-close"
                onClick={() => setSelectedId(null)}
                aria-label="Close satellite details"
              >
                <X size={16} />
              </button>
            </div>

            <p className="inspector-desc">{selectedSat.description}</p>

            <div className="inspector-stats">
              <div className="stat-cell">
                <div className="stat-label">Latitude</div>
                <div className="stat-value">
                  {formatCoord(selectedTelemetry.lat, 'N', 'S')}
                </div>
              </div>
              <div className="stat-cell">
                <div className="stat-label">Longitude</div>
                <div className="stat-value">
                  {formatCoord(selectedTelemetry.lon, 'E', 'W')}
                </div>
              </div>
              <div className="stat-cell">
                <div className="stat-label">Altitude</div>
                <div className="stat-value">{selectedTelemetry.altitudeKm.toLocaleString()} km</div>
              </div>
              <div className="stat-cell">
                <div className="stat-label">Speed</div>
                <div className="stat-value">
                  {selectedTelemetry.velocityKmh.toLocaleString()} km/h
                </div>
              </div>
            </div>

            <div className="sat-footer-row">
              <span>Inclination: {selectedSat.inclinationDeg}°</span>
              <span>
                {selectedTelemetry.visibility
                  ? `Status: ${selectedTelemetry.visibility}`
                  : `Period: ${selectedSat.periodMin}m`}
              </span>
            </div>
          </aside>
        )}
      </div>

      <div className="planet-strip" role="tablist" aria-label="Select satellite">
        {SATELLITES.map((sat) => (
          <button
            key={sat.id}
            type="button"
            role="tab"
            aria-selected={selectedId === sat.id}
            className={`planet-pill ${selectedId === sat.id ? 'active' : ''}`}
            onClick={() => setSelectedId(sat.id)}
          >
            <span className="planet-dot" style={{ backgroundColor: sat.color }} />
            <span>{sat.name.replace(' (Zarya)', '')}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
