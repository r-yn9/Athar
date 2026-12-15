import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Bus,
  Car,
  Crosshair,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import { AL_DHAFRA_TOWNS } from './seed';
import { haversineKm } from './scheduler';
import { Business, Itinerary, LatLng, Opportunity } from './dhafra';

export type SharedMapMode =
  | 'visitor-trips'
  | 'visitor-businesses'
  | 'local-work'
  | 'business-locations';

interface DhafraMapProps {
  mode: SharedMapMode;
  businesses: Business[];
  selectedTrip?: Itinerary | null;
  allTrips?: Itinerary[];
  onSelectTrip?: (id: string) => void;
  onModeChange?: (mode: 'visitor-trips' | 'visitor-businesses') => void;
  onSelectBusiness?: (biz: Business) => void;
  acceptedOpportunities?: Opportunity[];
  selectedOpportunityId?: string | null;
  onSelectOpportunity?: (id: string) => void;
  ownerBusinesses?: Business[];
  userLocation: LatLng | null;
  onUpdateUserLocation: (coords: LatLng | null) => void;
  language: 'en' | 'ar';
  quotaExceeded?: boolean;
  onDirectionsClick?: (businessId: string) => void;
  showTransportBar?: boolean;
  heightClassName?: string;
}

const KNOWN_BUS_STATIONS = [
  { name: 'Madinat Zayed Central Bus Station', coords: { lat: 23.6502, lng: 53.7008 } },
  { name: "Mezaira'a Bus Stop (Liwa)", coords: { lat: 23.1355, lng: 53.7812 } },
  { name: 'Al Mirfa Main Bus Terminal', coords: { lat: 24.0951, lng: 53.4922 } },
  { name: 'Al Ruwais Central Bus Station', coords: { lat: 24.1112, lng: 52.732 } },
];

function TeardropMarker({ label }: { label: string }) {
  return (
    <div className="relative flex flex-col items-center cursor-pointer">
      <svg viewBox="0 0 36 46" className="w-8 h-10" fill="none">
        <path
          d="M18 2C9.716 2 3 8.716 3 17C3 28.25 18 44 18 44C18 44 33 28.25 33 17C33 8.716 26.284 2 18 2Z"
          fill="#183B32"
          stroke="#FFFDF9"
          strokeWidth="2.2"
        />
      </svg>
      <span className="absolute top-[7px] text-xs font-bold text-on-primary leading-none font-mono-num">
        {label}
      </span>
    </div>
  );
}

type RouteOverlayProps = {
  waypoints: LatLng[];
  travelMode: 'DRIVING' | 'TAXI' | 'TRANSIT';
  onSummary: (info: {
    distanceKm: number;
    durationMins: number;
    isEstimate: boolean;
    transitUnavailable?: boolean;
  } | null) => void;
};

function RouteOverlay({ waypoints, travelMode, onSummary }: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const mapsLib = useMapsLibrary('maps');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastKeyRef = useRef<string | null>(null);
  const onSummaryRef = useRef(onSummary);

  useEffect(() => {
    onSummaryRef.current = onSummary;
  });

  const waypointKey = waypoints.map((w) => `${w.lat.toFixed(4)},${w.lng.toFixed(4)}`).join('|');

  useEffect(() => {
    if (!map || waypoints.length < 2) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastKeyRef.current = null;
      onSummaryRef.current(null);
      return;
    }

    const requestKey = `${waypointKey}:${travelMode}`;
    if (lastKeyRef.current === requestKey) return;
    lastKeyRef.current = requestKey;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    const drawFallbackPolyline = (transitUnavailable = false) => {
      if (!mapsLib || !map) return;
      const line = new mapsLib.Polyline({
        path: waypoints,
        geodesic: true,
        strokeColor: '#438ED5',
        strokeOpacity: 0.9,
        strokeWeight: 4,
      });
      line.setMap(map);
      polylinesRef.current = [line];

      let km = 0;
      for (let i = 1; i < waypoints.length; i++) {
        km += haversineKm(waypoints[i - 1], waypoints[i]);
      }
      const mins = Math.max(
        10,
        Math.round((km / (travelMode === 'TRANSIT' ? 55 : 78)) * 60)
      );
      onSummaryRef.current({
        distanceKm: Number(km.toFixed(1)),
        durationMins: mins,
        isEstimate: true,
        transitUnavailable,
      });
    };

    if (!routesLib) {
      drawFallbackPolyline(travelMode === 'TRANSIT');
      return;
    }

    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const intermediates = waypoints.slice(1, -1).map((loc) => ({ location: loc }));
    const sdkTravelMode: google.maps.TravelModeString =
      travelMode === 'TRANSIT' ? 'TRANSIT' : 'DRIVING';

    routesLib.Route.computeRoutes({
      origin,
      destination,
      ...(intermediates.length > 0 && sdkTravelMode === 'DRIVING' ? { intermediates } : {}),
      travelMode: sdkTravelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then((res) => {
        if (cancelled) return;
        const primary = res.routes?.[0];
        if (!primary) {
          drawFallbackPolyline(travelMode === 'TRANSIT');
          return;
        }
        const created = primary.createPolylines();
        created.forEach((p) => {
          p.setOptions({ strokeColor: '#438ED5', strokeWeight: 5, strokeOpacity: 0.92 });
          p.setMap(map);
        });
        polylinesRef.current = created;
        if (primary.viewport) {
          map.fitBounds(primary.viewport);
        }
        onSummaryRef.current({
          distanceKm: Number(((primary.distanceMeters ?? 0) / 1000).toFixed(1)),
          durationMins: Math.max(1, Math.round((primary.durationMillis ?? 0) / 60000)),
          isEstimate: false,
          transitUnavailable: false,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = String(err ?? '');
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('Quota') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        drawFallbackPolyline(travelMode === 'TRANSIT');
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, mapsLib, waypointKey, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function projectToSvg(coords: LatLng): { x: number; y: number } {
  const minLng = 52.45;
  const maxLng = 54.02;
  const minLat = 22.88;
  const maxLat = 24.44;
  const x = ((coords.lng - minLng) / (maxLng - minLng)) * 720 + 40;
  const y = ((maxLat - coords.lat) / (maxLat - minLat)) * 310 + 45;
  return {
    x: Math.max(28, Math.min(772, x)),
    y: Math.max(36, Math.min(352, y)),
  };
}

export function DhafraMap({
  mode,
  businesses,
  selectedTrip,
  allTrips = [],
  onSelectTrip,
  onSelectBusiness,
  acceptedOpportunities = [],
  selectedOpportunityId,
  onSelectOpportunity,
  ownerBusinesses = [],
  userLocation,
  onUpdateUserLocation,
  language,
  quotaExceeded = false,
  onDirectionsClick,
  showTransportBar = true,
  heightClassName = 'h-[300px]',
}: DhafraMapProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'TAXI' | 'TRANSIT'>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: number;
    durationMins: number;
    isEstimate: boolean;
    transitUnavailable?: boolean;
  } | null>(null);
  const [showBusStations, setShowBusStations] = useState(false);
  const [selectedStopInfo, setSelectedStopInfo] = useState<{
    title: string;
    subtitle: string;
    coords: LatLng;
    biz?: Business;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [simMenuOpen, setSimMenuOpen] = useState(false);

  const hasMapsKey = Boolean(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY &&
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY !== 'undefined'
  );
  const useVectorFallback = quotaExceeded || !hasMapsKey;

  const activeCategories = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach((b) => {
      if (b.approvalStatus === 'Active') set.add(b.category);
    });
    return ['All', ...Array.from(set)];
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((b) => {
      if (b.approvalStatus !== 'Active') return false;
      const matchesCat =
        categoryFilter === 'All' ||
        b.category === categoryFilter ||
        b.categories.includes(categoryFilter as never);
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b.shortDescription.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [businesses, categoryFilter, searchTerm]);

  const routeWaypoints = useMemo<LatLng[]>(() => {
    if (mode === 'visitor-trips' && selectedTrip && selectedTrip.stops.length > 0) {
      const pts: LatLng[] = [];
      selectedTrip.stops.forEach((s) => {
        const b = businesses.find((item) => item.id === s.businessId);
        if (b) pts.push(b.coords);
      });
      return pts;
    }
    if (mode === 'local-work' && acceptedOpportunities.length > 0) {
      const target =
        acceptedOpportunities.find((o) => o.id === selectedOpportunityId) ??
        acceptedOpportunities[0];
      if (userLocation && target) {
        return [userLocation, target.coords];
      }
    }
    return [];
  }, [mode, selectedTrip, businesses, acceptedOpportunities, selectedOpportunityId, userLocation]);

  const fallbackRouteMetrics = useMemo(() => {
    if (!useVectorFallback || routeWaypoints.length < 2) return null;
    let km = 0;
    for (let i = 1; i < routeWaypoints.length; i++) {
      km += haversineKm(routeWaypoints[i - 1], routeWaypoints[i]);
    }
    const mins = Math.max(10, Math.round((km / (travelMode === 'TRANSIT' ? 55 : 78)) * 60));
    return {
      distanceKm: Number(km.toFixed(1)),
      durationMins: mins,
      isEstimate: true,
      transitUnavailable: travelMode === 'TRANSIT',
    };
  }, [useVectorFallback, routeWaypoints, travelMode]);

  const activeRouteSummary = useVectorFallback ? fallbackRouteMetrics : routeSummary;

  const defaultCenter = useMemo<LatLng>(() => {
    if (mode === 'visitor-trips' && selectedTrip?.stops[0]) {
      const firstBiz = businesses.find((b) => b.id === selectedTrip.stops[0].businessId);
      if (firstBiz) return firstBiz.coords;
    }
    if (mode === 'business-locations' && ownerBusinesses[0]) {
      return ownerBusinesses[0].coords;
    }
    if (mode === 'local-work' && acceptedOpportunities[0]) {
      return acceptedOpportunities[0].coords;
    }
    return { lat: 23.52, lng: 53.55 };
  }, [mode, selectedTrip, businesses, ownerBusinesses, acceptedOpportunities]);

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdateUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 6000 }
    );
  };

  const nearestStation = useMemo(() => {
    const ref = userLocation ?? defaultCenter;
    let best = KNOWN_BUS_STATIONS[0];
    let bestDist = Infinity;
    KNOWN_BUS_STATIONS.forEach((st) => {
      const d = haversineKm(ref, st.coords);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    });
    return { ...best, distanceKm: bestDist.toFixed(1) };
  }, [userLocation, defaultCenter]);

  return (
    <div className="relative w-full overflow-hidden rounded-[var(--radius-card)] bg-tint-strong flex flex-col border border-white/60 shadow-[var(--glass-shadow)]">
      {/* Search & Category Filter Row when in All Businesses Mode */}
      {mode === 'visitor-businesses' && (
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] items-center gap-2 p-3 bg-surface border-b border-line">
          <div className="relative min-w-0">
            <Search className="w-4 h-4 text-muted absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                language === 'ar' ? 'ابحث باسم العمل أو المنطقة...' : 'Search business or town...'
              }
              className="w-full ps-9 pe-3 h-10 text-xs rounded-xl glass-input"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 h-10 text-xs rounded-xl glass-input truncate"
          >
            {activeCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Top Trip / Location Control Strip (Flexbox above or inside top of map cleanly) */}
      <div className="relative w-full">
        <div className="absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 min-w-0">
            {mode === 'visitor-trips' && allTrips.length > 1 && onSelectTrip && (
              <div className="flex items-center gap-0.5 p-1 rounded-full glass-strong !rounded-full">
                {allTrips.map((trip, i) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => onSelectTrip(trip.id)}
                    className={`px-3 h-8 text-[length:var(--fs-label)] font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      selectedTrip?.id === trip.id
                        ? 'bg-primary text-white'
                        : 'text-ink hover:bg-tint'
                    }`}
                  >
                    {language === 'ar' ? `رحلة ${i + 1}` : `Trip ${i + 1}`}
                  </button>
                ))}
              </div>
            )}

            {mode === 'local-work' && acceptedOpportunities.length > 1 && onSelectOpportunity && (
              <div className="flex items-center gap-0.5 p-1 rounded-full glass-strong !rounded-full">
                {acceptedOpportunities.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => onSelectOpportunity(opp.id)}
                    className={`px-3 h-8 text-[length:var(--fs-label)] font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      (selectedOpportunityId ?? acceptedOpportunities[0]?.id) === opp.id
                        ? 'bg-primary text-white'
                        : 'text-ink hover:bg-tint'
                    }`}
                  >
                    {opp.roleTitle.split(' ').slice(0, 2).join(' ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pointer-events-auto relative shrink-0">
            <button
              type="button"
              onClick={() => setSimMenuOpen((v) => !v)}
              title="Set location"
              aria-label="Set location"
              className="icon-btn"
            >
              <Crosshair />
            </button>
            {simMenuOpen && (
              <div className="absolute end-0 mt-2 w-56 max-w-[calc(100vw-48px)] cream-card p-2 z-30 text-xs shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    handleUseBrowserGps();
                    setSimMenuOpen(false);
                  }}
                  className="w-full text-start px-3 py-2 rounded-xl hover:bg-tint font-semibold text-brand"
                >
                  {locating ? 'Locating GPS...' : 'Use Browser GPS Location'}
                </button>
                <div className="px-3 pt-2 pb-1 text-xs font-semibold text-muted">
                  Simulate Demo Location:
                </div>
                {AL_DHAFRA_TOWNS.slice(0, 5).map((town) => (
                  <button
                    key={town.name}
                    type="button"
                    onClick={() => {
                      onUpdateUserLocation(town.coords);
                      setSimMenuOpen(false);
                    }}
                    className="w-full text-start px-3 py-1.5 rounded-xl hover:bg-tint text-ink truncate"
                  >
                    {town.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map Canvas */}
        <div className={`relative w-full ${heightClassName}`}>
          {useVectorFallback ? (
            <div className="relative w-full h-full bg-tint-strong overflow-hidden">
              <svg viewBox="0 0 800 400" className="w-full h-full select-none" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dhafraSea" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#94BAC0" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#7DA5AD" stopOpacity="0.68" />
                  </linearGradient>
                </defs>

                <path
                  d="M 0,0 L 800,0 L 800,98 Q 640,148 510,115 Q 370,84 235,126 Q 115,152 0,108 Z"
                  fill="url(#dhafraSea)"
                />
                <path
                  d="M 35,215 Q 240,165 440,210 T 785,180"
                  fill="none"
                  stroke="#FFFDF9"
                  strokeOpacity="0.55"
                  strokeWidth="3"
                />
                <path
                  d="M 90,320 Q 320,255 530,295 T 760,260"
                  fill="none"
                  stroke="#FFFDF9"
                  strokeOpacity="0.45"
                  strokeWidth="2.5"
                />
                <path
                  d="M 190,115 Q 310,215 390,375"
                  fill="none"
                  stroke="#FFFDF9"
                  strokeOpacity="0.38"
                  strokeWidth="2"
                />

                {AL_DHAFRA_TOWNS.map((town) => {
                  const pt = projectToSvg(town.coords);
                  return (
                    <g key={town.name}>
                      <circle cx={pt.x} cy={pt.y} r="2.5" fill="#74604B" fillOpacity="0.5" />
                      <text
                        x={pt.x}
                        y={pt.y + 13}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fill="#5A4A38"
                        fillOpacity="0.7"
                      >
                        {town.name.split(' (')[0]}
                      </text>
                    </g>
                  );
                })}

                {routeWaypoints.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke="#438ED5"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={routeWaypoints
                      .map((w) => {
                        const p = projectToSvg(w);
                        return `${p.x},${p.y}`;
                      })
                      .join(' ')}
                  />
                )}

                {mode === 'business-locations' && ownerBusinesses.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke="#FFFDF9"
                    strokeOpacity="0.85"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={ownerBusinesses
                      .map((b) => {
                        const p = projectToSvg(b.coords);
                        return `${p.x},${p.y}`;
                      })
                      .join(' ')}
                  />
                )}
              </svg>

              {userLocation && (
                <div
                  style={{
                    left: `${(projectToSvg(userLocation).x / 800) * 100}%`,
                    top: `${(projectToSvg(userLocation).y / 400) * 100}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-info ring-4 ring-white/80 pointer-events-none"
                  title="Current / Simulated Location"
                />
              )}

              {mode === 'visitor-trips' && selectedTrip && (
                <>
                  {selectedTrip.stops.map((stop, idx) => {
                    const biz = businesses.find((b) => b.id === stop.businessId);
                    if (!biz) return null;
                    const pt = projectToSvg(biz.coords);
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => {
                          setSelectedStopInfo({
                            title: `${idx + 1}. ${biz.name}`,
                            subtitle: `Day ${stop.day} · ${stop.startTime} (${stop.durationMinutes} min)`,
                            coords: biz.coords,
                            biz,
                          });
                          onDirectionsClick?.(biz.id);
                        }}
                        style={{
                          left: `${(pt.x / 800) * 100}%`,
                          top: `${(pt.y / 400) * 100}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-full"
                      >
                        <TeardropMarker label={String(idx + 1)} />
                      </button>
                    );
                  })}
                </>
              )}

              {mode === 'visitor-businesses' &&
                filteredBusinesses.map((biz) => {
                  const pt = projectToSvg(biz.coords);
                  return (
                    <button
                      key={biz.id}
                      type="button"
                      title={biz.name}
                      onClick={() => onSelectBusiness?.(biz)}
                      style={{
                        left: `${(pt.x / 800) * 100}%`,
                        top: `${(pt.y / 400) * 100}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-full"
                    >
                      <TeardropMarker label={biz.logoInitials.slice(0, 1)} />
                    </button>
                  );
                })}

              {mode === 'local-work' &&
                acceptedOpportunities.map((opp, idx) => {
                  const biz = businesses.find((b) => b.id === opp.businessId);
                  const pt = projectToSvg(opp.coords);
                  return (
                    <button
                      key={opp.id}
                      type="button"
                      onClick={() =>
                        setSelectedStopInfo({
                          title: opp.roleTitle,
                          subtitle: `${biz?.name ?? ''} · ${opp.shiftStart}–${opp.shiftEnd}`,
                          coords: opp.coords,
                          biz,
                        })
                      }
                      style={{
                        left: `${(pt.x / 800) * 100}%`,
                        top: `${(pt.y / 400) * 100}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-full"
                    >
                      <TeardropMarker label={String(idx + 1)} />
                    </button>
                  );
                })}

              {mode === 'business-locations' &&
                ownerBusinesses.map((biz, idx) => {
                  const pt = projectToSvg(biz.coords);
                  return (
                    <button
                      key={biz.id}
                      type="button"
                      onClick={() =>
                        setSelectedStopInfo({
                          title: biz.name,
                          subtitle: `${biz.address} · ${biz.operatingHours}`,
                          coords: biz.coords,
                          biz,
                        })
                      }
                      style={{
                        left: `${(pt.x / 800) * 100}%`,
                        top: `${(pt.y / 400) * 100}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-full"
                    >
                      <TeardropMarker label={String(idx + 1)} />
                    </button>
                  );
                })}

              {showBusStations &&
                KNOWN_BUS_STATIONS.map((st) => {
                  const pt = projectToSvg(st.coords);
                  return (
                    <div
                      key={st.name}
                      title={st.name}
                      style={{
                        left: `${(pt.x / 800) * 100}%`,
                        top: `${(pt.y / 400) * 100}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gold text-brand text-xs font-bold flex items-center justify-center"
                    >
                      B
                    </div>
                  );
                })}
            </div>
          ) : (
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={defaultCenter}
              defaultZoom={mode === 'visitor-trips' ? 9 : 8}
              gestureHandling="greedy"
              disableDefaultUI
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {userLocation && (
                <AdvancedMarker position={userLocation} title="Current Location">
                  <div className="w-3.5 h-3.5 rounded-full bg-info ring-4 ring-white/80" />
                </AdvancedMarker>
              )}

              {mode === 'visitor-trips' && selectedTrip && (
                <>
                  {selectedTrip.stops.map((stop, idx) => {
                    const biz = businesses.find((b) => b.id === stop.businessId);
                    if (!biz) return null;
                    return (
                      <AdvancedMarker
                        key={stop.id}
                        position={biz.coords}
                        title={`${idx + 1}. ${biz.name}`}
                        onClick={() => {
                          setSelectedStopInfo({
                            title: `${idx + 1}. ${biz.name}`,
                            subtitle: `Day ${stop.day} · ${stop.startTime} (${stop.durationMinutes} min)`,
                            coords: biz.coords,
                            biz,
                          });
                          onDirectionsClick?.(biz.id);
                        }}
                      >
                        <TeardropMarker label={String(idx + 1)} />
                      </AdvancedMarker>
                    );
                  })}
                  <RouteOverlay
                    waypoints={routeWaypoints}
                    travelMode={travelMode}
                    onSummary={setRouteSummary}
                  />
                </>
              )}

              {mode === 'visitor-businesses' &&
                filteredBusinesses.map((biz) => (
                  <AdvancedMarker
                    key={biz.id}
                    position={biz.coords}
                    title={biz.name}
                    onClick={() => onSelectBusiness?.(biz)}
                  >
                    <TeardropMarker label={biz.logoInitials.slice(0, 1)} />
                  </AdvancedMarker>
                ))}

              {mode === 'local-work' && (
                <>
                  {acceptedOpportunities.map((opp, idx) => {
                    const biz = businesses.find((b) => b.id === opp.businessId);
                    return (
                      <AdvancedMarker
                        key={opp.id}
                        position={opp.coords}
                        title={opp.roleTitle}
                        onClick={() =>
                          setSelectedStopInfo({
                            title: opp.roleTitle,
                            subtitle: `${biz?.name ?? ''} · ${opp.shiftStart}–${opp.shiftEnd}`,
                            coords: opp.coords,
                            biz,
                          })
                        }
                      >
                        <TeardropMarker label={String(idx + 1)} />
                      </AdvancedMarker>
                    );
                  })}
                  <RouteOverlay
                    waypoints={routeWaypoints}
                    travelMode={travelMode}
                    onSummary={setRouteSummary}
                  />
                </>
              )}

              {mode === 'business-locations' &&
                ownerBusinesses.map((biz, idx) => (
                  <AdvancedMarker
                    key={biz.id}
                    position={biz.coords}
                    title={biz.name}
                    onClick={() =>
                      setSelectedStopInfo({
                        title: biz.name,
                        subtitle: `${biz.address} · ${biz.operatingHours}`,
                        coords: biz.coords,
                        biz,
                      })
                    }
                  >
                    <TeardropMarker label={String(idx + 1)} />
                  </AdvancedMarker>
                ))}
            </GoogleMap>
          )}

          {selectedStopInfo && (
            <div className="absolute bottom-3 inset-x-3 sm:inset-x-auto sm:start-3 sm:w-80 cream-card p-3 z-20 shadow-lg space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{selectedStopInfo.title}</p>
                  <p className="text-xs text-muted mt-0.5 truncate">{selectedStopInfo.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStopInfo(null)}
                  className="p-1 text-muted hover:text-ink shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {selectedStopInfo.biz && onSelectBusiness && (
                <button
                  type="button"
                  onClick={() => onSelectBusiness(selectedStopInfo.biz!)}
                  className="btn btn-primary btn-block"
                >
                  {language === 'ar' ? 'عرض ملف العمل' : 'Open Destination Detail'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Transport mode: floating glass pill over the bottom of the map */}
      {showTransportBar && (mode === 'visitor-trips' || mode === 'local-work') && routeWaypoints.length >= 2 && (
        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto glass-strong !rounded-full p-1 flex items-center gap-0.5" role="tablist" aria-label="Travel mode">
            {([
              ['DRIVING', 'Car', <Car key="c" className="w-4 h-4" />],
              ['TAXI', 'Taxi', <Navigation key="t" className="w-4 h-4" />],
              ['TRANSIT', 'Bus', <Bus key="b" className="w-4 h-4" />],
            ] as const).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={travelMode === id}
                aria-label={label}
                onClick={() => setTravelMode(id)}
                className={`h-9 rounded-full inline-flex items-center justify-center gap-1.5 text-[length:var(--fs-label)] font-bold transition-all cursor-pointer ${
                  travelMode === id ? 'bg-primary text-on-primary px-3.5' : 'text-muted w-9'
                }`}
              >
                {icon}
                {travelMode === id && <span>{label}</span>}
              </button>
            ))}
          </div>

          {travelMode === 'TRANSIT' && activeRouteSummary?.transitUnavailable ? (
            <button
              type="button"
              onClick={() => setShowBusStations((s) => !s)}
              className="pointer-events-auto glass-strong !rounded-full px-3.5 h-11 text-[length:var(--fs-label)] font-bold text-brand truncate max-w-[55%] cursor-pointer"
            >
              {showBusStations ? 'Hide station' : `${nearestStation.name.split(' ')[0]} · ${nearestStation.distanceKm} km`}
            </button>
          ) : activeRouteSummary ? (
            <div className="pointer-events-none glass-strong !rounded-full px-3.5 h-11 inline-flex items-center gap-1.5 text-[length:var(--fs-label)] tabular-nums whitespace-nowrap">
              <span className="font-extrabold">{activeRouteSummary.durationMins} min</span>
              <span className="text-muted" aria-hidden="true">·</span>
              <span className="text-muted font-semibold">{activeRouteSummary.distanceKm} km</span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
