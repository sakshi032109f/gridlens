import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Zap,
  Crosshair,
  Building2,
  Check,
  ChevronRight,
  BarChart3,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid
} from 'recharts';

const INDIA_HOTSPOTS = [
  {
    id: 'HS-OD-01',
    city: 'Bhubaneswar',
    state: 'Odisha',
    discom: 'TPCODL',
    lat: 20.2961,
    lng: 85.8245,
    risk: 'Critical Physical Theft',
    billingLoss: 29.4,
    collectionLoss: 8.2,
    atcLoss: 35.2,
    surveys: 184,
    complaints: 62,
    expectedPenalty: '₹6.8 L',
    recurrenceDays: 21,
    zeroUnitMeters: 42
  },
  {
    id: 'HS-OD-02',
    city: 'Cuttack',
    state: 'Odisha',
    discom: 'TPCODL',
    lat: 20.4625,
    lng: 85.8830,
    risk: 'Critical Physical Theft',
    billingLoss: 26.8,
    collectionLoss: 10.5,
    atcLoss: 34.5,
    surveys: 142,
    complaints: 48,
    expectedPenalty: '₹5.4 L',
    recurrenceDays: 26,
    zeroUnitMeters: 31
  },
  {
    id: 'HS-OD-03',
    city: 'Puri',
    state: 'Odisha',
    discom: 'TPCODL',
    lat: 19.8135,
    lng: 85.8312,
    risk: 'Commercial Default',
    billingLoss: 11.4,
    collectionLoss: 24.6,
    atcLoss: 33.2,
    surveys: 96,
    complaints: 29,
    expectedPenalty: '₹2.1 L',
    recurrenceDays: 58,
    zeroUnitMeters: 9
  },
  {
    id: 'HS-MH-01',
    city: 'Mumbai / Pune',
    state: 'Maharashtra',
    discom: 'MSEDCL',
    lat: 18.5204,
    lng: 73.8567,
    risk: 'Critical Physical Theft',
    billingLoss: 24.1,
    collectionLoss: 9.8,
    atcLoss: 31.5,
    surveys: 312,
    complaints: 105,
    expectedPenalty: '₹9.2 L',
    recurrenceDays: 19,
    zeroUnitMeters: 54
  },
  {
    id: 'HS-DL-01',
    city: 'Delhi / Noida',
    state: 'Delhi NCR',
    discom: 'TPDDL / PVVNL',
    lat: 28.5355,
    lng: 77.3910,
    risk: 'Critical Physical Theft',
    billingLoss: 27.6,
    collectionLoss: 11.0,
    atcLoss: 35.6,
    surveys: 289,
    complaints: 94,
    expectedPenalty: '₹8.7 L',
    recurrenceDays: 17,
    zeroUnitMeters: 48
  },
  {
    id: 'HS-UP-01',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    discom: 'UPPCL',
    lat: 26.8467,
    lng: 80.9462,
    risk: 'Commercial Default',
    billingLoss: 14.2,
    collectionLoss: 26.9,
    atcLoss: 37.3,
    surveys: 215,
    complaints: 71,
    expectedPenalty: '₹3.4 L',
    recurrenceDays: 44,
    zeroUnitMeters: 15
  },
  {
    id: 'HS-KA-01',
    city: 'Bengaluru',
    state: 'Karnataka',
    discom: 'BESCOM',
    lat: 12.9716,
    lng: 77.5946,
    risk: 'Healthy',
    billingLoss: 8.6,
    collectionLoss: 6.4,
    atcLoss: 14.4,
    surveys: 198,
    complaints: 24,
    expectedPenalty: '₹1.2 L',
    recurrenceDays: 112,
    zeroUnitMeters: 5
  },
  {
    id: 'HS-WB-01',
    city: 'Kolkata',
    state: 'West Bengal',
    discom: 'WBSEDCL',
    lat: 22.5726,
    lng: 88.3639,
    risk: 'Critical Physical Theft',
    billingLoss: 25.3,
    collectionLoss: 10.2,
    atcLoss: 32.9,
    surveys: 176,
    complaints: 53,
    expectedPenalty: '₹6.1 L',
    recurrenceDays: 24,
    zeroUnitMeters: 36
  },
  {
    id: 'HS-GJ-01',
    city: 'Ahmedabad',
    state: 'Gujarat',
    discom: 'MGVCL',
    lat: 23.0225,
    lng: 72.5714,
    risk: 'Healthy',
    billingLoss: 9.1,
    collectionLoss: 5.8,
    atcLoss: 14.3,
    surveys: 204,
    complaints: 19,
    expectedPenalty: '₹1.4 L',
    recurrenceDays: 105,
    zeroUnitMeters: 6
  },
  {
    id: 'HS-AS-01',
    city: 'Guwahati',
    state: 'Assam',
    discom: 'APDCL',
    lat: 26.1445,
    lng: 91.7362,
    risk: 'Mixed Risk',
    billingLoss: 22.8,
    collectionLoss: 19.4,
    atcLoss: 37.8,
    surveys: 118,
    complaints: 41,
    expectedPenalty: '₹4.5 L',
    recurrenceDays: 28,
    zeroUnitMeters: 27
  }
];

const INITIAL_COMPLAINTS = [
  {
    id: 'GL-2026-1042',
    feeder: 'BBSR-FD-14 (Patia Industrial)',
    state: 'Odisha',
    category: 'Direct Hooking / Illegal Tap',
    reporter: 'S. Mohanty (Citizen)',
    officer: 'R. K. Behera — Vigilance JE (TPCODL)',
    stage: 4,
    daysOpen: 2,
    estimatedLoss: '₹4.8 L',
    description: 'Night-time bypass tapping spotted behind Plot 42 transformer bay.'
  },
  {
    id: 'GL-2026-1039',
    feeder: 'CTC-FD-08 (Jagatpur Market)',
    state: 'Odisha',
    category: 'Meter Tampering',
    reporter: 'P. Dash (Lineman)',
    officer: 'A. Tripathy — Asst. Engineer (TPCODL)',
    stage: 2,
    daysOpen: 1,
    estimatedLoss: '₹3.2 L',
    description: '14 consecutive zero-unit commercial meters with normal load curve.'
  },
  {
    id: 'GL-2026-1035',
    feeder: 'MUM-FD-22 (Bhiwandi Zone)',
    state: 'Maharashtra',
    category: 'Unmetered Load Bypass',
    reporter: 'V. Kulkarni (Citizen)',
    officer: 'M. Deshmukh — Flying Squad Lead',
    stage: 3,
    daysOpen: 3,
    estimatedLoss: '₹7.5 L',
    description: 'Heavy power-loom load running off bypassed feeder line after 10 PM.'
  }
];

const STAGES = [
  'Submitted',
  'AI Triage',
  'Assigned',
  'Field Survey',
  'Raid / Action',
  'Closed'
];

const MONTHLY_TREND = [
  { month: 'Jul', surveys: 142, complaints: 68, recovered: 84 },
  { month: 'Aug', surveys: 168, complaints: 74, recovered: 102 },
  { month: 'Sep', surveys: 195, complaints: 82, recovered: 128 },
  { month: 'Oct', surveys: 218, complaints: 91, recovered: 154 },
  { month: 'Nov', surveys: 249, complaints: 88, recovered: 179 },
  { month: 'Dec', surveys: 284, complaints: 104, recovered: 216 }
];

const COMPARISON_DATA = [
  { name: 'Naive AT&C', hitRate: 31.1, recovered: 68.6 },
  { name: 'GridLens AI', hitRate: 87.8, recovered: 193.6 }
];

const TILE_URLS = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; World Imagery'
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; OpenStreetMap, SRTM | OpenTopoMap'
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  }
};

export default function App() {
  const [liveFeeders, setLiveFeeders] = useState([]);

useEffect(() => {
  fetch('/scored_feeders.json')
    .then((r) => r.json())
    .then((data) => setLiveFeeders(data))
    .catch(() => console.log('Using fallback mock data'));
}, []);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [role, setRole] = useState('officer'); // 'public' | 'officer'
  const [complaints, setComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem('gridlens_complaints');
      return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
    } catch {
      return INITIAL_COMPLAINTS;
    }
  });
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [newFeeder, setNewFeeder] = useState('');
  const [newState, setNewState] = useState('Odisha');
  const [newCategory, setNewCategory] = useState('Direct Hooking / Illegal Tap');
  const [newReporter, setNewReporter] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [gpsCoords, setGpsCoords] = useState('');

  // Deterrence Clock State
  const [decayLambda, setDecayLambda] = useState(() => {
    try {
      const saved = localStorage.getItem('gridlens_lambda');
      return saved ? Number(saved) : 0.045;
    } catch {
      return 0.045;
    }
  });
  const [daysSinceRaid, setDaysSinceRaid] = useState(() => {
    try {
      const saved = localStorage.getItem('gridlens_days');
      return saved ? Number(saved) : 24;
    } catch {
      return 24;
    }
  });
  const [selectedDecayFeeder, setSelectedDecayFeeder] = useState(INDIA_HOTSPOTS[0]);

  useEffect(() => {
    try {
      localStorage.setItem('gridlens_complaints', JSON.stringify(complaints));
    } catch {}
  }, [complaints]);

  useEffect(() => {
    try {
      localStorage.setItem('gridlens_lambda', String(decayLambda));
      localStorage.setItem('gridlens_days', String(daysSinceRaid));
    } catch {}
  }, [decayLambda, daysSinceRaid]);

  // Leaflet Map State & Refs
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const [mapLayer, setMapLayer] = useState('satellite');
  const [leafletZoom, setLeafletZoom] = useState(5);
  const [forceMatrixOverlay, setForceMatrixOverlay] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState(INDIA_HOTSPOTS[0]);

  const showMatrixOverlay = forceMatrixOverlay || leafletZoom >= 7;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    if (activeTab !== 'map') return;

    const initMap = () => {
      if (!mapContainerRef.current || mapInstanceRef.current || !window.L) return;
      const L = window.L;
      const map = L.map(mapContainerRef.current, {
        center: [22.5937, 78.9629],
        zoom: 5,
        zoomControl: true
      });

      const cfg = TILE_URLS[mapLayer];
      tileLayerRef.current = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: 18
      }).addTo(map);

      INDIA_HOTSPOTS.forEach((hs) => {
        const color =
          hs.risk === 'Critical Physical Theft'
            ? '#f43f5e'
            : hs.risk === 'Commercial Default'
            ? '#f59e0b'
            : hs.risk === 'Mixed Risk'
            ? '#a855f7'
            : '#10b981';

        const marker = L.circleMarker([hs.lat, hs.lng], {
          radius: 9,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9
        }).addTo(map);

        marker.bindTooltip(`<b>${hs.city}</b> (${hs.discom})<br/>${hs.risk}`, {
          direction: 'top'
        });
        marker.on('click', () => {
          setSelectedHotspot(hs);
          map.flyTo([hs.lat, hs.lng], 11, { duration: 1.2 });
          showToast(`Zoomed to ${hs.city} (${hs.discom}) — 2×2 Matrix active!`);
        });
      });

      map.on('zoomend', () => {
        setLeafletZoom(map.getZoom());
      });

      mapInstanceRef.current = map;
      setTimeout(() => map.invalidateSize(), 150);
    };

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (window.L) {
      initMap();
    } else if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.body.appendChild(script);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
      }
    };
  }, [activeTab]);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;
    const L = window.L;
    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_URLS[mapLayer];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 18
    }).addTo(mapInstanceRef.current);
  }, [mapLayer]);

  const zoomToCoords = (lat, lng, z = 11, label = '') => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], z, { duration: 1.2 });
    }
    if (label) showToast(`Zoomed to ${label} — 2×2 Triage Matrix active!`);
  };

  const resetMapView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([22.5937, 78.9629], 5, { duration: 1.0 });
    }
    setForceMatrixOverlay(false);
  };

  const totalSurveys = useMemo(
    () => INDIA_HOTSPOTS.reduce((sum, h) => sum + h.surveys, 0),
    []
  );

  const totalComplaints = useMemo(
    () => INDIA_HOTSPOTS.reduce((sum, h) => sum + h.complaints, 0) + (complaints.length - INITIAL_COMPLAINTS.length),
    [complaints.length]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return complaints.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.feeder.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.officer.toLowerCase().includes(q)
    );
  }, [complaints, searchQuery]);

  const decayChartData = useMemo(() => {
    const points = [];
    for (let d = 0; d <= 90; d += 5) {
      const riskPct = Math.round((1 - Math.exp(-decayLambda * d)) * 100);
      points.push({ day: `D${d}`, risk: riskPct });
    }
    return points;
  }, [decayLambda]);

  const currentRiskPct = Math.round((1 - Math.exp(-decayLambda * daysSinceRaid)) * 100);
  const predictedRestartDay = Math.max(5, Math.round(-Math.log(1 - 0.7) / decayLambda));

  const handleAddComplaint = (e) => {
    e.preventDefault();
    if (!newFeeder.trim() || (!isAnonymous && !newReporter.trim())) {
      showToast('Please enter feeder name and your name (or choose Anonymous).');
      return;
    }
    const nextId = `GL-2026-${1043 + complaints.length}`;
    const newItem = {
      id: nextId,
      feeder: newFeeder.trim(),
      state: newState,
      category: newCategory,
      reporter: isAnonymous ? 'Anonymous Whistleblower' : newReporter.trim(),
      officer: `Assigned Automatically — ${newState} Vigilance Cell`,
      stage: 1,
      daysOpen: 0,
      estimatedLoss: '₹3.9 L',
      description: `${newDesc.trim() || 'Reported via GridLens Public Portal for AI triage.'}${gpsCoords ? ` [GPS: ${gpsCoords}]` : ''}`,
      photo: photoPreview || ''
    };
    setComplaints([newItem, ...complaints]);
    setNewFeeder('');
    setNewReporter('');
    setNewDesc('');
    setPhotoPreview('');
    setGpsCoords('');
    setActiveTab('tracker');
    showToast(`Complaint ${nextId} registered & saved locally!`);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setGpsCoords(coords);
        showToast(`GPS pin captured: ${coords}`);
      },
      () => showToast('Could not access GPS. Allow location permission and try again.')
    );
  };

  const exportRosterCSV = () => {
    const headers = ['ID', 'City', 'State', 'DISCOM', 'Risk', 'BillingLoss%', 'CollectionLoss%', 'ZeroUnitMeters', 'ExpectedPenalty', 'RestartDays'];
    const rows = INDIA_HOTSPOTS.map((h) => [
      h.id, h.city, h.state, h.discom, h.risk, h.billingLoss, h.collectionLoss, h.zeroUnitMeters, h.expectedPenalty, h.recurrenceDays
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gridlens_weekly_raid_roster.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Weekly Raid Roster exported as CSV!');
  };

  const advanceStage = (id) => {
    if (role !== 'officer') {
      showToast('Switch to DISCOM Officer View to update complaint stages.');
      return;
    }
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id && c.stage < STAGES.length - 1
          ? { ...c, stage: c.stage + 1 }
          : c
      )
    );
    showToast(`Updated workflow stage for ${id}`);
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[1000] flex items-center gap-2 px-4 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm shadow-2xl">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-[500] border-b border-slate-800/80 bg-[#050811]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Zap className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-none">
                GridLens <span className="text-cyan-400 text-xs font-medium ml-1">by TEAM PIXEL</span>
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                National AI Power Theft & Vigilance Dispatch
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
            {[
              { id: 'dashboard', label: 'Command Center', icon: Activity },
              { id: 'map', label: 'India Map + 2×2 Matrix', icon: MapPin },
              { id: 'complaint', label: 'Raise Complaint', icon: Plus },
              { id: 'tracker', label: 'Live Tracker', icon: UserCheck },
              { id: 'deterrence', label: 'Deterrence Clock', icon: Clock }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === id
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <button
            onClick={() => {
              const next = role === 'officer' ? 'public' : 'officer';
              setRole(next);
              showToast(next === 'officer' ? 'Switched to DISCOM Officer View' : 'Switched to Public Citizen View');
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
              role === 'officer'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
            title="Toggle access permissions"
          >
            {role === 'officer' ? 'Officer Mode' : 'Public View'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden gap-2 overflow-x-auto pb-2">
          {[
            { id: 'dashboard', label: 'Command' },
            { id: 'map', label: 'Map + Matrix' },
            { id: 'complaint', label: 'Raise' },
            { id: 'tracker', label: 'Tracker' },
            { id: 'deterrence', label: 'Clock' }
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                activeTab === id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 border border-slate-800 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 1. COMMAND CENTER */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Real-time national overview • All new complaints &amp; raid logs persist automatically in your browser.
              </p>
              <button
                onClick={exportRosterCSV}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 text-xs font-semibold hover:bg-cyan-500/30 transition-colors"
              >
                Export Weekly Raid Roster (CSV)
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Govt. Surveys Completed</span>
                  <FileText className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-2xl font-bold text-white">{totalSurveys.toLocaleString()}</div>
                <p className="text-[11px] text-emerald-400 mt-1">+14.2% vs last quarter</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Complaints Registered</span>
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-white">{totalComplaints}</div>
                <p className="text-[11px] text-slate-400 mt-1">{complaints.length} active tracked tickets</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>GridLens Raid Hit-Rate</span>
                  <Crosshair className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-white">87.8%</div>
                <p className="text-[11px] text-emerald-400 mt-1">+56.7 pts vs Naive AT&amp;C (31.1%)</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Penalty Recovered (Q4)</span>
                  <TrendingUp className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-2xl font-bold text-white">₹193.6 L</div>
                <p className="text-[11px] text-emerald-400 mt-1">+₹125.0 L over baseline</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  Monthly Surveys vs Recovered Revenue (₹ L)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MONTHLY_TREND}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                      />
                      <Area type="monotone" dataKey="surveys" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.18} />
                      <Area type="monotone" dataKey="recovered" stroke="#10b981" fill="#10b981" fillOpacity={0.18} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Held-Out Backtest: Naive AT&amp;C vs GridLens AI
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={COMPARISON_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                      />
                      <Bar dataKey="hitRate" name="Hit-Rate (%)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="recovered" name="Recovered (₹ Lakhs)" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. UNIFIED LEAFLET INDIA MAP + 2x2 TRIAGE MATRIX */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" />
                  All-India Satellite Map &amp; 2×2 Triage Matrix
                </h2>
                <p className="text-xs text-slate-400">
                  Switch between Satellite, Terrain, and Street views. Zoom ≥ 7× (or click a marker) to activate the 2×2 matrix overlay.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
                  {['satellite', 'terrain', 'street'].map((layer) => (
                    <button
                      key={layer}
                      onClick={() => setMapLayer(layer)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                        mapLayer === layer
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {layer}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => zoomToCoords(20.2961, 85.8245, 11, 'Bhubaneswar, Odisha (TPCODL)')}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-medium hover:bg-rose-500/30"
                >
                  Zoom to Odisha
                </button>
                <button
                  onClick={() => setForceMatrixOverlay((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    forceMatrixOverlay
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {forceMatrixOverlay ? 'Hide 2×2 Matrix' : 'Toggle 2×2 Matrix'}
                </button>
                <button
                  onClick={resetMapView}
                  className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                  title="Reset Map"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 relative h-[520px] rounded-2xl bg-[#070c17] border border-slate-800 overflow-hidden select-none">
                <div className="absolute top-3 right-3 z-[400] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-xs backdrop-blur-sm">
                  <span className="text-slate-400">Zoom:</span>
                  <span className="font-semibold text-white">{leafletZoom}×</span>
                  <span className="text-slate-600">|</span>
                  <span className={showMatrixOverlay ? 'text-cyan-400 font-semibold' : 'text-slate-400'}>
                    {showMatrixOverlay ? '2×2 Matrix Active' : 'Zoom ≥ 7× for Matrix'}
                  </span>
                </div>

                <div
                  className={`pointer-events-none absolute inset-0 z-[350] grid grid-cols-2 grid-rows-2 transition-opacity duration-500 ${
                    showMatrixOverlay ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className="border-r border-b border-dashed border-cyan-400/70 bg-amber-500/10 p-3 flex items-start justify-start">
                    <span className="px-2 py-1 rounded bg-amber-950/90 border border-amber-500/50 text-[11px] font-semibold text-amber-300">
                      Commercial Default (No Raid)
                    </span>
                  </div>
                  <div className="border-b border-dashed border-cyan-400/70 bg-rose-500/10 p-3 flex items-start justify-end">
                    <span className="px-2 py-1 rounded bg-rose-950/90 border border-rose-500/50 text-[11px] font-semibold text-rose-300">
                      Joint Vigilance + Commercial
                    </span>
                  </div>
                  <div className="border-r border-dashed border-cyan-400/70 bg-emerald-500/10 p-3 flex items-end justify-start">
                    <span className="px-2 py-1 rounded bg-emerald-950/90 border border-emerald-500/50 text-[11px] font-semibold text-emerald-300">
                      Healthy / Monitor Only
                    </span>
                  </div>
                  <div className="bg-red-500/10 p-3 flex items-end justify-end">
                    <span className="px-2 py-1 rounded bg-red-950/90 border border-red-500/50 text-[11px] font-semibold text-red-300">
                      Priority 1: Physical Theft (Raid)
                    </span>
                  </div>
                </div>

                <div ref={mapContainerRef} className="w-full h-full z-10" />
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                      {selectedHotspot.id} • {selectedHotspot.discom}
                    </span>
                    <h3 className="text-lg font-bold text-white">{selectedHotspot.city}</h3>
                    <p className="text-xs text-slate-400">{selectedHotspot.state}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      selectedHotspot.risk === 'Critical Physical Theft'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : selectedHotspot.risk === 'Commercial Default'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}
                  >
                    {selectedHotspot.risk}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400">Billing Loss</div>
                    <div className="text-base font-bold text-rose-400">{selectedHotspot.billingLoss}%</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400">Collection Loss</div>
                    <div className="text-base font-bold text-amber-400">{selectedHotspot.collectionLoss}%</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400">Zero-Unit Meters</div>
                    <div className="text-base font-bold text-white">{selectedHotspot.zeroUnitMeters}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400">Theft Restarts In</div>
                    <div className="text-base font-bold text-cyan-400">{selectedHotspot.recurrenceDays} days</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Govt. Surveys Done</span>
                    <span className="font-semibold text-white">{selectedHotspot.surveys}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Complaints Registered</span>
                    <span className="font-semibold text-white">{selectedHotspot.complaints}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Expected Penalty</span>
                    <span className="font-semibold text-emerald-400">{selectedHotspot.expectedPenalty}</span>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Quick Jump</p>
                  {INDIA_HOTSPOTS.map((hs) => (
                    <button
                      key={hs.id}
                      onClick={() => {
                        setSelectedHotspot(hs);
                        zoomToCoords(hs.lat, hs.lng, 11, `${hs.city} (${hs.discom})`);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs border transition-colors ${
                        selectedHotspot.id === hs.id
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                          : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>{hs.city}, {hs.state}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. RAISE COMPLAINT PORTAL */}
        {activeTab === 'complaint' && (
          <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Citizen &amp; Lineman Theft Reporting Portal
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Report hooking, meter tampering, or bypassed loads. Tickets are automatically scored by AI and routed to the assigned DISCOM vigilance officer.
            </p>
            <form onSubmit={handleAddComplaint} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Feeder / Area Name</label>
                  <input
                    value={newFeeder}
                    onChange={(e) => setNewFeeder(e.target.value)}
                    placeholder="e.g. BBSR-FD-19 (Khandagiri)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">State</label>
                  <select
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  >
                    {['Odisha', 'Maharashtra', 'Delhi NCR', 'Uttar Pradesh', 'Karnataka', 'West Bengal', 'Gujarat', 'Assam'].map(
                      (s) => (
                        <option key={s}>{s}</option>
                      )
                    )}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Violation Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option>Direct Hooking / Illegal Tap</option>
                    <option>Meter Tampering</option>
                    <option>Unmetered Load Bypass</option>
                    <option>Commercial Arrears Dispute</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Your Name / Role</label>
                  <input
                    value={newReporter}
                    disabled={isAnonymous}
                    onChange={(e) => setNewReporter(e.target.value)}
                    placeholder={isAnonymous ? 'Identity hidden' : 'e.g. R. Nayak (Citizen)'}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  Report Anonymously (whistleblower protection)
                </label>
                <button
                  type="button"
                  onClick={handleUseGPS}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300 hover:bg-slate-700"
                >
                  {gpsCoords ? `GPS Pinned: ${gpsCoords}` : 'Use My GPS Location'}
                </button>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Evidence Photo (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-cyan-300 hover:file:bg-slate-700"
                />
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Uploaded evidence"
                    className="mt-2 h-28 rounded-xl border border-slate-700 object-cover"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Evidence / Description</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe transformer bay, time of illegal load, or meter anomaly..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                Submit Complaint &amp; Generate Tracking ID
              </button>
            </form>
          </div>
        )}

        {/* 4. LIVE COMPLAINT TRACKER */}
        {activeTab === 'tracker' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                  Live Complaint Tracker &amp; Officer Accountability
                </h2>
                <p className="text-xs text-slate-400">
                  Track exactly who is handling each complaint and which stage it has reached.
                </p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ticket, feeder, officer..."
                  className="pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="space-y-4">
              {filteredComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-cyan-400">{c.id}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300">
                          {c.state}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[11px]">
                          {c.category}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">{c.feeder}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{c.description}</p>
                      {c.photo && (
                        <img
                          src={c.photo}
                          alt="Complaint evidence"
                          className="mt-2 h-24 rounded-lg border border-slate-700 object-cover"
                        />
                      )}
                    </div>
                    <div className="text-right text-xs">
                      <div className="text-slate-400">Assigned Officer</div>
                      <div className="font-semibold text-emerald-300 flex items-center gap-1 justify-end">
                        <Building2 className="w-3.5 h-3.5" />
                        {c.officer}
                      </div>
                      <div className="text-slate-500 mt-0.5">Est. Loss: {c.estimatedLoss}</div>
                    </div>
                  </div>

                  {/* 6-Stage Progress Stepper */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= c.stage;
                      return (
                        <div
                          key={stage}
                          className={`p-2 rounded-lg border text-center text-[11px] font-medium flex items-center justify-center gap-1 ${
                            done
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-950/60 border-slate-800 text-slate-500'
                          }`}
                        >
                          {done && <Check className="w-3 h-3" />}
                          {stage}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">
                      Reported by <span className="text-slate-200">{c.reporter}</span> • Open {c.daysOpen} day(s)
                    </span>
                    <button
                      onClick={() => advanceStage(c.id)}
                      disabled={c.stage >= STAGES.length - 1 || role !== 'officer'}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 font-medium hover:bg-cyan-500/30 disabled:opacity-40"
                    >
                      {c.stage >= STAGES.length - 1
                        ? 'Closed'
                        : role !== 'officer'
                        ? 'Officer Only'
                        : 'Advance Stage →'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. DETERRENCE DECAY CLOCK */}
        {activeTab === 'deterrence' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    Post-Raid Theft Recurrence Curve
                  </h2>
                  <p className="text-xs text-slate-400">
                    Predicts in how many days power theft creeps back up after a vigilance raid.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  Critical Threshold: Day {predictedRestartDay}
                </span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={decayChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="risk"
                      name="Theft Risk Recovery (%)"
                      stroke="#f43f5e"
                      fill="#f43f5e"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Select Hotspot Area</label>
                <select
                  value={selectedDecayFeeder.id}
                  onChange={(e) => {
                    const found = INDIA_HOTSPOTS.find((h) => h.id === e.target.value);
                    if (found) {
                      setSelectedDecayFeeder(found);
                      const autoLambda = Math.min(0.1, Math.max(0.015, Number((-Math.log(1 - 0.7) / found.recurrenceDays).toFixed(3))));
                      setDecayLambda(autoLambda);
                      showToast(`Updated decay curve for ${found.city} (~${found.recurrenceDays} days cycle)`);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                >
                  {INDIA_HOTSPOTS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.city} ({h.discom})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Days Since Last Raid</span>
                  <span className="font-semibold text-white">{daysSinceRaid} days</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  value={daysSinceRaid}
                  onChange={(e) => setDaysSinceRaid(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Decay Speed (λ)</span>
                  <span className="font-semibold text-white">{decayLambda.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.015"
                  max="0.10"
                  step="0.005"
                  value={decayLambda}
                  onChange={(e) => setDecayLambda(Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Theft Risk</span>
                  <span className="font-bold text-rose-400">{currentRiskPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Predicted Restart</span>
                  <span className="font-bold text-cyan-400">In {Math.max(0, predictedRestartDay - daysSinceRaid)} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Recommended Action</span>
                  <span className="font-semibold text-amber-300">
                    {currentRiskPct >= 65 ? 'Dispatch Raid Now' : 'Monitor Feeder'}
                  </span>
                </div>
              </div>

              <button
                disabled={role !== 'officer'}
                onClick={() => {
                  setDaysSinceRaid(0);
                  showToast(`Raid logged today for ${selectedDecayFeeder.city}! Deterrence clock reset.`);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors disabled:opacity-40"
              >
                {role === 'officer'
                  ? 'Log Raid Completed Today (Reset Clock)'
                  : 'Switch to Officer Mode to Log Raid'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}