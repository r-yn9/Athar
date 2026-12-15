import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Bus,
  CalendarPlus,
  Car,
  Navigation,
  Search,
  Star,
  X,
} from 'lucide-react';
import { AL_DHAFRA_TOWNS } from './seed';
import { haversineKm } from './scheduler';
import { Business, Itinerary, ItineraryStop, LatLng, Opportunity } from './dhafra';

export type SharedMapMode =
  | 'visitor-trips'
  | 'visitor-businesses'
  | 'local-work'
  | 'business-locations';

interface DhafraMapProps {
  mode: SharedMapMode;
  businesses: Business[];
  selectedTrip?: Itinerary | null;
  selectedDay?: number;
  allTrips?: Itinerary[];
  onSelectTrip?: (id: string) => void;
  onModeChange?: (mode: 'visitor-trips' | 'visitor-businesses') => void;
  onSelectBusiness?: (biz: Business) => void;
  onQuickAddToTrip?: (biz: Business) => void;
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
  focusedBusiness?: Business | null;
  onClearFocusedBusiness?: () => void;
}

const KNOWN_BUS_STATIONS = [
  { name: 'Madinat Zayed Central Bus Station', coords: { lat: 23.6502, lng: 53.7008 } },
  { name: "Mezaira'a Bus Stop (Liwa)", coords: { lat: 23.1355, lng: 53.7812 } },
  { name: 'Al Mirfa Main Bus Terminal', coords: { lat: 24.0951, lng: 53.4922 } },
  { name: 'Al Ruwais Central Bus Station', coords: { lat: 24.1112, lng: 52.732 } },
];

function truncateTwoDot(text: string, maxLen = 72): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trimEnd()}..`;
}

function latToMercatorY(lat: number): number {
  const clamped = Math.max(-85, Math.min(85, lat));
  const rad = (clamped * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

function TeardropMarker({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <div
      className={`relative flex flex-col items-center cursor-pointer transition-transform ${
        active ? 'scale-110' : ''
      }`}
    >
      <svg
        viewBox="0 0 36 46"
        className="w-8 h-10 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
        fill="none"
      >
        <path
          d="M18 2C9.716 2 3 8.716 3 17C3 28.25 18 44 18 44C18 44 33 28.25 33 17C33 8.716 26.284 2 18 2Z"
          fill={active ? '#C68E28' : '#183B32'}
          stroke="#FFFDF9"
          strokeWidth="2.3"
        />
      </svg>
      <span className="absolute top-[7px] text-xs font-bold text-white leading-none font-mono-num">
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

/**
 * Draws only the route line between the fixed destination coordinates.
 * Never alters map zoom, center, bounds, or destination marker positions.
 */
function RouteOverlay({ waypoints, travelMode, onSummary }: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const mapsLib = useMapsLibrary('maps');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
  } | null>(null);
  const onSummaryRef = useRef(onSummary);

  useEffect(() => {
    onSummaryRef.current = onSummary;
  });

  const waypointKey = waypoints.map((w) => `${w.lat.toFixed(5)},${w.lng.toFixed(5)}`).join('|');

  useEffect(() => {
    if (!map || waypoints.length < 2) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastKeyRef.current = null;
      inFlightRef.current = null;
      onSummaryRef.current(null);
      return;
    }

    const requestKey = `${waypointKey}:${travelMode}`;
    if (lastKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;

    const getStrokeStyle = (): google.maps.PolylineOptions => {
      if (travelMode === 'TRANSIT') {
        return {
          strokeColor: '#5EEAD4',
          strokeOpacity: 0,
          strokeWeight: 4.5,
          icons: [
            {
              icon: {
                path: 'M 0,-1 0,1',
                strokeOpacity: 0.95,
                strokeColor: '#5EEAD4',
                scale: 3.2,
              },
              offset: '0',
              repeat: '14px',
            },
          ],
        };
      }
      if (travelMode === 'TAXI') {
        return {
          strokeColor: '#FBBF24',
          strokeOpacity: 0.96,
          strokeWeight: 5,
          icons: [],
        };
      }
      return {
        strokeColor: '#F4D08A',
        strokeOpacity: 0.95,
        strokeWeight: 4.5,
        icons: [],
      };
    };

    const computeEstimateMetrics = (
      distanceMeters?: number | null,
      durationMillis?: number | null,
      transitUnavailable = false
    ) => {
      let km = distanceMeters ? distanceMeters / 1000 : 0;
      if (!km) {
        for (let i = 1; i < waypoints.length; i++) {
          km += haversineKm(waypoints[i - 1], waypoints[i]);
        }
      }
      let mins: number;
      if (travelMode === 'TRANSIT') {
        const stopBuffer = Math.max(0, waypoints.length - 1) * 4;
        mins = Math.max(10, Math.round((km / 52) * 60) + stopBuffer);
      } else if (travelMode === 'TAXI') {
        const baseMins = durationMillis
          ? Math.round(durationMillis / 60000)
          : Math.round((km / 76) * 60);
        mins = Math.max(6, Math.round(baseMins * 1.05));
      } else {
        mins = durationMillis
          ? Math.max(5, Math.round(durationMillis / 60000))
          : Math.max(6, Math.round((km / 82) * 60));
      }

      return {
        distanceKm: Number(km.toFixed(1)),
        durationMins: mins,
        isEstimate: !distanceMeters,
        transitUnavailable,
      };
    };

    const drawFallbackPolyline = (transitUnavailable = false) => {
      if (!mapsLib || !map) return;
      const line = new mapsLib.Polyline({
        path: waypoints,
        geodesic: true,
        ...getStrokeStyle(),
      });
      line.setMap(map);
      polylinesRef.current = [line];
      onSummaryRef.current(computeEstimateMetrics(null, null, transitUnavailable));
    };

    // Do not latch lastKeyRef while routesLib is still loading so real road routing runs once ready
    if (!routesLib) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      drawFallbackPolyline(travelMode === 'TRANSIT');
      return;
    }

    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const intermediates = waypoints.slice(1, -1).map((loc) => ({ location: loc }));

    // Use DRIVING road routing when multi-stop or when Taxi/Car; for 2-stop Bus try TRANSIT first then road corridor
    const tryTransitFirst = travelMode === 'TRANSIT' && waypoints.length === 2;

    const runRouteQuery = (useTransit: boolean) => {
      const sdkTravelMode: google.maps.TravelModeString = useTransit ? 'TRANSIT' : 'DRIVING';
      return routesLib.Route.computeRoutes({
        origin,
        destination,
        ...(!useTransit && intermediates.length > 0 ? { intermediates } : {}),
        travelMode: sdkTravelMode,
        fields: ['path', 'distanceMeters', 'durationMillis'],
      });
    };

    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let primaryPromise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
    if (reusesInFlight && inFlightRef.current) {
      primaryPromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastKeyRef.current = null;
      primaryPromise = runRouteQuery(tryTransitFirst);
      inFlightRef.current = { key: requestKey, promise: primaryPromise };
    }

    (async () => {
      try {
        let primary = (await primaryPromise).routes?.[0] ?? null;
        let transitFallbackUsed = false;

        if (!primary && tryTransitFirst && !cancelled) {
          transitFallbackUsed = true;
          primary = (await runRouteQuery(false)).routes?.[0] ?? null;
        }

        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastKeyRef.current = requestKey;

        if (!primary) {
          drawFallbackPolyline(travelMode === 'TRANSIT');
          return;
        }

        const styleOpts = getStrokeStyle();
        const created = primary.createPolylines();
        created.forEach((p) => {
          p.setOptions(styleOpts);
          p.setMap(map);
        });
        polylinesRef.current = created;

        onSummaryRef.current(
          computeEstimateMetrics(
            primary.distanceMeters,
            primary.durationMillis,
            transitFallbackUsed || (travelMode === 'TRANSIT' && waypoints.length > 2)
          )
        );
      } catch (err: unknown) {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch on failure to prevent infinite retry loops
        lastKeyRef.current = requestKey;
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
      }
    })();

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

/**
 * Keeps map strictly locked to satellite view, fits camera bounds ONLY when
 * visible destinations / selected day / selected trip / focused business change
 * (never when switching transport mode!), and projects anchor coordinates for
 * clicked marker mini-popups.
 */
function MapViewportSync({
  fitKey,
  fitPoints,
  focusedBusiness,
  selectedCoords,
  containerWidth,
  containerHeight,
  onProjectedPoint,
}: {
  fitKey: string;
  fitPoints: LatLng[];
  focusedBusiness: Business | null;
  selectedCoords: LatLng | null;
  containerWidth: number;
  containerHeight: number;
  onProjectedPoint: (pt: { x: number; y: number } | null) => void;
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const onProjectedRef = useRef(onProjectedPoint);
  const lastFitKeyRef = useRef<string>('');

  useEffect(() => {
    onProjectedRef.current = onProjectedPoint;
  });

  // Enforce unchangeable Satellite imagery
  useEffect(() => {
    if (!map) return;
    if (map.getMapTypeId() !== 'satellite') {
      map.setMapTypeId('satellite');
    }
    const listener = map.addListener('maptypeid_changed', () => {
      if (map.getMapTypeId() !== 'satellite') {
        map.setMapTypeId('satellite');
      }
    });
    return () => listener.remove();
  }, [map]);

  // Fit bounds when trip / selected day / destinations change — never on transport mode toggle
  useEffect(() => {
    if (!map) return;
    if (lastFitKeyRef.current === fitKey) return;
    lastFitKeyRef.current = fitKey;

    if (focusedBusiness) {
      map.panTo(focusedBusiness.coords);
      map.setZoom(12);
      return;
    }

    if (fitPoints.length === 0) {
      map.setCenter({ lat: 23.52, lng: 53.55 });
      map.setZoom(8);
      return;
    }

    if (fitPoints.length === 1) {
      map.panTo(fitPoints[0]);
      map.setZoom(12);
      return;
    }

    const bounds = coreLib
      ? new coreLib.LatLngBounds()
      : new google.maps.LatLngBounds();

    fitPoints.forEach((pt) => bounds.extend(pt));
    map.fitBounds(bounds, { top: 46, right: 34, bottom: 60, left: 34 });

    const idleListener = map.addListener('idle', () => {
      idleListener.remove();
      const z = map.getZoom();
      if (typeof z === 'number' && z > 14) {
        map.setZoom(14);
      }
    });
  }, [map, coreLib, fitKey, fitPoints, focusedBusiness]);

  // Track projected marker pixel position for popup anchoring
  useEffect(() => {
    if (!map || !selectedCoords || containerWidth <= 0 || containerHeight <= 0) {
      onProjectedRef.current(null);
      return;
    }

    const computePos = () => {
      const bounds = map.getBounds();
      if (!bounds) return;
      const ne = bounds.getNorthEast();
      const sw = bounds.getSouthWest();
      const lngSpan = ne.lng() - sw.lng();
      if (Math.abs(lngSpan) < 1e-6) return;

      const fx = (selectedCoords.lng - sw.lng()) / lngSpan;
      const yNe = latToMercatorY(ne.lat());
      const ySw = latToMercatorY(sw.lat());
      const yPt = latToMercatorY(selectedCoords.lat);
      const ySpan = yNe - ySw;
      if (Math.abs(ySpan) < 1e-6) return;
      const fy = (yNe - yPt) / ySpan;

      onProjectedRef.current({
        x: fx * containerWidth,
        y: fy * containerHeight,
      });
    };

    computePos();
    const listener = map.addListener('bounds_changed', computePos);
    return () => {
      listener.remove();
    };
  }, [map, selectedCoords?.lat, selectedCoords?.lng, containerWidth, containerHeight]);

  return null;
}

function projectToSvg(coords: LatLng): { x: number; y: number } {
  const minLng = 52.2;
  const maxLng = 54.1;
  const minLat = 22.85;
  const maxLat = 24.55;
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
  selectedDay,
  allTrips = [],
  onSelectTrip,
  onSelectBusiness,
  onQuickAddToTrip,
  acceptedOpportunities = [],
  selectedOpportunityId,
  onSelectOpportunity,
  ownerBusinesses = [],
  userLocation,
  language,
  quotaExceeded = false,
  onDirectionsClick,
  showTransportBar = true,
  heightClassName = 'h-[18.25rem]',
  focusedBusiness = null,
  onClearFocusedBusiness,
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

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapSize, setMapSize] = useState({ width: 390, height: 292 });
  const [liveMarkerPx, setLiveMarkerPx] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;
    const update = () => {
      setMapSize({
        width: el.clientWidth || 390,
        height: el.clientHeight || 292,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset clicked marker card when switching day, trip, or map mode (unless a focusedBusiness is selected)
  useEffect(() => {
    if (!focusedBusiness) {
      setSelectedStopInfo(null);
    }
  }, [selectedTrip?.id, selectedDay, mode, focusedBusiness]);

  useEffect(() => {
    if (focusedBusiness) {
      const distKm = userLocation
        ? haversineKm(userLocation, focusedBusiness.coords)
        : null;
      const etaMin = distKm !== null ? Math.max(4, Math.round((distKm / 78) * 60)) : null;
      setSelectedStopInfo({
        title: focusedBusiness.name,
        subtitle:
          distKm !== null && etaMin !== null
            ? `${focusedBusiness.area} · ~${distKm.toFixed(1)} km (${etaMin} min drive)`
            : `${focusedBusiness.area} · ${focusedBusiness.operatingHours}`,
        coords: focusedBusiness.coords,
        biz: focusedBusiness,
      });
    }
  }, [focusedBusiness, userLocation]);

  const rawMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const hasMapsKey = Boolean(
    rawMapsKey && rawMapsKey !== 'undefined' && rawMapsKey.trim().length > 8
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

  // Exact stops for the selected schedule day, sorted chronologically, with distinct marker positions
  const visibleTripStops = useMemo<
    Array<{ stop: ItineraryStop; biz: Business; markerCoords: LatLng }>
  >(() => {
    if (!selectedTrip || selectedTrip.stops.length === 0) return [];
    const dayFiltered =
      typeof selectedDay === 'number'
        ? selectedTrip.stops.filter((s) => s.day === selectedDay)
        : selectedTrip.stops;

    const sorted = [...dayFiltered].sort((a, b) => a.startTime.localeCompare(b.startTime));
    const seenCounts = new Map<string, number>();

    return sorted
      .map((stop) => {
        const biz = businesses.find((item) => item.id === stop.businessId);
        if (!biz) return null;
        const coordKey = `${biz.coords.lat.toFixed(4)},${biz.coords.lng.toFixed(4)}`;
        const count = seenCounts.get(coordKey) ?? 0;
        seenCounts.set(coordKey, count + 1);
        const markerCoords =
          count === 0
            ? biz.coords
            : {
                lat: biz.coords.lat + count * 0.0022,
                lng: biz.coords.lng + count * 0.0022,
              };
        return { stop, biz, markerCoords };
      })
      .filter(
        (x): x is { stop: ItineraryStop; biz: Business; markerCoords: LatLng } => Boolean(x)
      );
  }, [selectedTrip, selectedDay, businesses]);

  const routeWaypoints = useMemo<LatLng[]>(() => {
    if (mode === 'visitor-trips') {
      return visibleTripStops.map((item) => item.biz.coords);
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
  }, [mode, visibleTripStops, acceptedOpportunities, selectedOpportunityId, userLocation]);

  const fitPoints = useMemo<LatLng[]>(() => {
    if (focusedBusiness) return [focusedBusiness.coords];
    if (mode === 'visitor-trips') {
      return visibleTripStops.map((x) => x.markerCoords);
    }
    if (mode === 'visitor-businesses') {
      return filteredBusinesses.slice(0, 12).map((b) => b.coords);
    }
    if (mode === 'local-work') {
      return acceptedOpportunities.map((o) => o.coords);
    }
    if (mode === 'business-locations') {
      return ownerBusinesses.map((b) => b.coords);
    }
    return [];
  }, [
    focusedBusiness,
    mode,
    visibleTripStops,
    filteredBusinesses,
    acceptedOpportunities,
    ownerBusinesses,
  ]);

  const fitKey = useMemo(() => {
    const ptsKey = fitPoints.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join('|');
    return `${mode}|${selectedTrip?.id ?? ''}|${selectedDay ?? 'all'}|${focusedBusiness?.id ?? ''}|${ptsKey}`;
  }, [mode, selectedTrip?.id, selectedDay, focusedBusiness?.id, fitPoints]);

  const fallbackRouteMetrics = useMemo(() => {
    if (!useVectorFallback || routeWaypoints.length < 2) return null;
    let km = 0;
    for (let i = 1; i < routeWaypoints.length; i++) {
      km += haversineKm(routeWaypoints[i - 1], routeWaypoints[i]);
    }
    const mins =
      travelMode === 'TRANSIT'
        ? Math.max(10, Math.round((km / 52) * 60) + Math.max(0, routeWaypoints.length - 1) * 4)
        : travelMode === 'TAXI'
        ? Math.max(6, Math.round((km / 74) * 60))
        : Math.max(6, Math.round((km / 82) * 60));

    return {
      distanceKm: Number(km.toFixed(1)),
      durationMins: mins,
      isEstimate: true,
      transitUnavailable: false,
    };
  }, [useVectorFallback, routeWaypoints, travelMode]);

  const activeRouteSummary = useVectorFallback ? fallbackRouteMetrics : routeSummary;

  const defaultCenter = useMemo<LatLng>(() => {
    if (focusedBusiness) return focusedBusiness.coords;
    if (mode === 'visitor-trips' && visibleTripStops[0]) {
      return visibleTripStops[0].biz.coords;
    }
    if (mode === 'business-locations' && ownerBusinesses[0]) {
      return ownerBusinesses[0].coords;
    }
    if (mode === 'local-work' && acceptedOpportunities[0]) {
      return acceptedOpportunities[0].coords;
    }
    return { lat: 23.52, lng: 53.55 };
  }, [focusedBusiness, mode, visibleTripStops, ownerBusinesses, acceptedOpportunities]);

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

  // Anchor coordinates for the clicked marker mini half-profile popup
  const anchorPosition = useMemo(() => {
    if (!selectedStopInfo) return null;
    const cardW = Math.min(242, Math.max(200, mapSize.width - 20));
    const cardH = selectedStopInfo.biz ? 196 : 112;
    const reserveBottom =
      showTransportBar &&
      (mode === 'visitor-trips' || mode === 'local-work') &&
      routeWaypoints.length >= 2
        ? 54
        : 10;

    let rawPt: { x: number; y: number } | null = null;
    if (useVectorFallback) {
      const svgPt = projectToSvg(selectedStopInfo.coords);
      rawPt = {
        x: (svgPt.x / 800) * mapSize.width,
        y: (svgPt.y / 400) * mapSize.height,
      };
    } else if (liveMarkerPx) {
      rawPt = liveMarkerPx;
    }

    if (!rawPt) {
      return {
        left: Math.max(8, Math.round((mapSize.width - cardW) / 2)),
        top: Math.max(8, Math.round((mapSize.height - cardH - reserveBottom) / 2)),
        width: cardW,
      };
    }

    const gapX = 16;
    const fitsRight = rawPt.x + gapX + cardW <= mapSize.width - 8;
    const desiredLeft = fitsRight ? rawPt.x + gapX : rawPt.x - cardW - gapX;
    const left = Math.max(
      8,
      Math.min(Math.max(8, mapSize.width - cardW - 8), Math.round(desiredLeft))
    );

    const desiredTop = rawPt.y - cardH * 0.65;
    const maxTop = Math.max(8, mapSize.height - cardH - reserveBottom);
    const top = Math.max(8, Math.min(maxTop, Math.round(desiredTop)));

    return { left, top, width: cardW };
  }, [
    selectedStopInfo,
    useVectorFallback,
    liveMarkerPx,
    mapSize,
    showTransportBar,
    mode,
    routeWaypoints.length,
  ]);

  return (
    <div className="map-full-bleed relative overflow-hidden flex flex-col">
      {mode === 'visitor-businesses' && !focusedBusiness && (
        <div className="grid grid-cols-1 gap-2 px-3.5 py-2 bg-[#1A2A22]/90 border-b border-white/15 text-white">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-white/70 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === 'ar' ? 'ابحث باسم المكان أو المنطقة...' : 'Search Al Dhafra place...'
                }
                className="w-full ps-8 pe-3 h-9 text-xs rounded-xl bg-white/12 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:border-gold"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="max-w-[8.5rem] px-2.5 h-9 text-xs rounded-xl bg-white/12 border border-white/20 text-white truncate focus:outline-none focus:border-gold"
            >
              {activeCategories.map((cat) => (
                <option key={cat} value={cat} className="text-ink bg-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="relative w-full">
        {/* Top-left Trip / Opportunity Switcher Overlay (no top-right crosshair/scope button) */}
        <div className="absolute inset-x-3 top-2.5 z-20 flex items-start justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 min-w-0">
            {mode === 'visitor-trips' && allTrips.length > 1 && onSelectTrip && (
              <div className="flex items-center gap-0.5 p-1 rounded-full bg-[#13221B]/85 backdrop-blur-md border border-white/20 shadow-md">
                {allTrips.map((trip, i) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => onSelectTrip(trip.id)}
                    className={`px-3 h-7 text-[11px] font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      selectedTrip?.id === trip.id
                        ? 'bg-[#C68E28] text-[#1D1206]'
                        : 'text-white/85 hover:bg-white/15'
                    }`}
                  >
                    {language === 'ar' ? `رحلة ${i + 1}` : `Trip ${i + 1}`}
                  </button>
                ))}
              </div>
            )}

            {mode === 'local-work' && acceptedOpportunities.length > 1 && onSelectOpportunity && (
              <div className="flex items-center gap-0.5 p-1 rounded-full bg-[#13221B]/85 backdrop-blur-md border border-white/20 shadow-md">
                {acceptedOpportunities.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => onSelectOpportunity(opp.id)}
                    className={`px-3 h-7 text-[11px] font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      (selectedOpportunityId ?? acceptedOpportunities[0]?.id) === opp.id
                        ? 'bg-[#C68E28] text-[#1D1206]'
                        : 'text-white/85 hover:bg-white/15'
                    }`}
                  >
                    {opp.roleTitle.split(' ').slice(0, 2).join(' ')}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map Canvas */}
        <div
          ref={mapContainerRef}
          className={`relative w-full ${heightClassName} bg-[#182B24] overflow-hidden`}
        >
          {useVectorFallback ? (
            <div
              className="relative w-full h-full overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 65% 60%, #9E7E57 0%, #866844 48%, #6D5437 100%)',
              }}
            >
              <svg viewBox="0 0 800 400" className="w-full h-full select-none" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dhafraSatSea" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#123842" />
                    <stop offset="100%" stopColor="#1E525E" />
                  </linearGradient>
                  <linearGradient id="duneRidge" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#B89566" stopOpacity="0.45" />
                    <stop offset="50%" stopColor="#CCA979" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#9C7A52" stopOpacity="0.35" />
                  </linearGradient>
                </defs>

                <path
                  d="M 0,0 L 800,0 L 800,104 Q 650,152 515,118 Q 375,86 240,130 Q 120,156 0,112 Z"
                  fill="url(#dhafraSatSea)"
                />
                <path
                  d="M 0,112 Q 120,156 240,130 Q 375,86 515,118 Q 650,152 800,104 L 800,118 Q 650,165 515,130 Q 375,98 240,142 Q 120,168 0,124 Z"
                  fill="#2C6B73"
                  fillOpacity="0.55"
                />
                <path d="M 35,215 Q 240,165 440,210 T 785,180" fill="none" stroke="url(#duneRidge)" strokeWidth="14" />
                <path d="M 90,320 Q 320,255 530,295 T 760,260" fill="none" stroke="url(#duneRidge)" strokeWidth="18" />
                <path d="M 190,115 Q 310,215 390,375" fill="none" stroke="#E8D7B9" strokeOpacity="0.32" strokeWidth="2.5" strokeDasharray="5 4" />

                {AL_DHAFRA_TOWNS.map((town) => {
                  const pt = projectToSvg(town.coords);
                  return (
                    <g key={town.name}>
                      <circle cx={pt.x} cy={pt.y} r="3" fill="#FFFDF9" fillOpacity="0.8" />
                      <text
                        x={pt.x}
                        y={pt.y + 13}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFF8EC"
                        fillOpacity="0.9"
                      >
                        {town.name.split(' (')[0]}
                      </text>
                    </g>
                  );
                })}

                {routeWaypoints.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke={
                      travelMode === 'TRANSIT'
                        ? '#5EEAD4'
                        : travelMode === 'TAXI'
                        ? '#FBBF24'
                        : '#F4D08A'
                    }
                    strokeWidth="4.5"
                    strokeDasharray={travelMode === 'TRANSIT' ? '10 7' : undefined}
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
                  title="Current Location"
                />
              )}

              {mode === 'visitor-trips' &&
                visibleTripStops.map(({ stop, biz, markerCoords }, idx) => {
                  const pt = projectToSvg(markerCoords);
                  const isSelected = selectedStopInfo?.biz?.id === biz.id;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => {
                        setSelectedStopInfo({
                          title: `${idx + 1}. ${biz.name}`,
                          subtitle: `Day ${stop.day} · ${stop.startTime}`,
                          coords: markerCoords,
                          biz,
                        });
                        onDirectionsClick?.(biz.id);
                      }}
                      style={{
                        left: `${(pt.x / 800) * 100}%`,
                        top: `${(pt.y / 400) * 100}%`,
                        zIndex: isSelected ? 25 : 10 + idx,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-full"
                    >
                      <TeardropMarker label={String(idx + 1)} active={isSelected} />
                    </button>
                  );
                })}

              {mode === 'visitor-businesses' &&
                filteredBusinesses.map((biz) => {
                  const pt = projectToSvg(biz.coords);
                  const isSelected = selectedStopInfo?.biz?.id === biz.id;
                  return (
                    <button
                      key={biz.id}
                      type="button"
                      title={biz.name}
                      onClick={() =>
                        setSelectedStopInfo({
                          title: biz.name,
                          subtitle: `${biz.area} · ${biz.category}`,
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
                      <TeardropMarker label={biz.logoInitials.slice(0, 1)} active={isSelected} />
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
              mapTypeId="satellite"
              defaultCenter={defaultCenter}
              defaultZoom={mode === 'visitor-trips' ? 9 : 8}
              tilt={0}
              gestureHandling="greedy"
              disableDefaultUI
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
              rotateControl={false}
              zoomControl={false}
              keyboardShortcuts={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <MapViewportSync
                fitKey={fitKey}
                fitPoints={fitPoints}
                focusedBusiness={focusedBusiness}
                selectedCoords={selectedStopInfo?.coords ?? null}
                containerWidth={mapSize.width}
                containerHeight={mapSize.height}
                onProjectedPoint={setLiveMarkerPx}
              />

              {userLocation && (
                <AdvancedMarker position={userLocation} title="Current Location">
                  <div className="w-3.5 h-3.5 rounded-full bg-info ring-4 ring-white/80" />
                </AdvancedMarker>
              )}

              {mode === 'visitor-trips' && selectedTrip && (
                <>
                  {visibleTripStops.map(({ stop, biz, markerCoords }, idx) => {
                    const isSelected = selectedStopInfo?.biz?.id === biz.id;
                    return (
                      <AdvancedMarker
                        key={stop.id}
                        position={markerCoords}
                        zIndex={isSelected ? 300 : 100 + idx}
                        title={`${idx + 1}. ${biz.name}`}
                        onClick={() => {
                          setSelectedStopInfo({
                            title: `${idx + 1}. ${biz.name}`,
                            subtitle: `Day ${stop.day} · ${stop.startTime}`,
                            coords: markerCoords,
                            biz,
                          });
                          onDirectionsClick?.(biz.id);
                        }}
                      >
                        <TeardropMarker label={String(idx + 1)} active={isSelected} />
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
                filteredBusinesses.map((biz) => {
                  const isSelected = selectedStopInfo?.biz?.id === biz.id;
                  return (
                    <AdvancedMarker
                      key={biz.id}
                      position={biz.coords}
                      title={biz.name}
                      onClick={() =>
                        setSelectedStopInfo({
                          title: biz.name,
                          subtitle: `${biz.area} · ${biz.category}`,
                          coords: biz.coords,
                          biz,
                        })
                      }
                    >
                      <TeardropMarker label={biz.logoInitials.slice(0, 1)} active={isSelected} />
                    </AdvancedMarker>
                  );
                })}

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

          {/* Marker-Anchored Mini Half-Profile Card */}
          {selectedStopInfo && anchorPosition && (
            <div
              style={{
                left: `${anchorPosition.left}px`,
                top: `${anchorPosition.top}px`,
                width: `${anchorPosition.width}px`,
              }}
              className="absolute z-30 rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-xl border border-white/80 shadow-[0_14px_34px_rgba(0,0,0,0.42)] overflow-hidden text-ink"
            >
              {selectedStopInfo.biz ? (
                <>
                  <div className="relative h-16 w-full bg-tint-strong">
                    <img
                      src={selectedStopInfo.biz.bannerUrl}
                      alt={selectedStopInfo.biz.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStopInfo(null);
                        onClearFocusedBusiness?.();
                      }}
                      aria-label="Close marker preview"
                      className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-black/55 text-white grid place-items-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="px-2.5 pb-2.5 pt-1 relative">
                    <div className="flex items-end gap-2 -mt-5 relative z-10">
                      <div
                        className="w-9 h-9 rounded-xl border-2 border-white shadow-sm flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                        style={{ backgroundColor: selectedStopInfo.biz.logoColor }}
                      >
                        {selectedStopInfo.biz.logoInitials}
                      </div>
                      <div className="min-w-0 flex-1 pt-4">
                        <p className="text-xs font-extrabold text-ink truncate leading-tight">
                          {selectedStopInfo.biz.name}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-ink tabular-nums shrink-0 pt-4">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        {selectedStopInfo.biz.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-[11px] text-muted leading-snug mt-1.5 line-clamp-2">
                      {truncateTwoDot(selectedStopInfo.biz.shortDescription, 74)}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2">
                      {onSelectBusiness && (
                        <button
                          type="button"
                          onClick={() => onSelectBusiness(selectedStopInfo.biz!)}
                          className="flex-1 h-7 rounded-lg bg-primary text-white text-[11px] font-bold px-2 cursor-pointer truncate"
                        >
                          {language === 'ar' ? 'الملف' : 'View Place'}
                        </button>
                      )}
                      {onQuickAddToTrip && (
                        <button
                          type="button"
                          onClick={() => onQuickAddToTrip(selectedStopInfo.biz!)}
                          className="h-7 rounded-lg bg-gold-tint text-gold-ink text-[11px] font-extrabold px-2 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <CalendarPlus className="w-3 h-3" />
                          <span>+ Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-2.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink truncate">{selectedStopInfo.title}</p>
                      <p className="text-[11px] text-muted truncate">{selectedStopInfo.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStopInfo(null);
                        onClearFocusedBusiness?.();
                      }}
                      className="p-0.5 text-muted hover:text-ink shrink-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedStopInfo.coords.lat},${selectedStopInfo.coords.lng}${
                      userLocation ? `&origin=${userLocation.lat},${userLocation.lng}` : ''
                    }`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-tonal btn-sm w-full !h-7 text-[11px]"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>{language === 'ar' ? 'اتجاهات' : 'Directions'}</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Transport mode bar */}
      {showTransportBar && (mode === 'visitor-trips' || mode === 'local-work') && routeWaypoints.length >= 2 && (
        <div className="absolute inset-x-3 bottom-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div
            className="pointer-events-auto rounded-full bg-[#FCF6F1]/95 border border-[#E5D3C2] shadow-[0_3px_12px_rgba(48,32,20,0.22)] p-1 flex items-center gap-0.5"
            role="tablist"
            aria-label="Travel mode"
          >
            {(
              [
                ['DRIVING', 'Car', <Car key="c" className="w-4 h-4" />],
                ['TAXI', 'Taxi', <Navigation key="t" className="w-4 h-4" />],
                ['TRANSIT', 'Bus', <Bus key="b" className="w-4 h-4" />],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={travelMode === id}
                aria-label={label}
                onClick={() => setTravelMode(id)}
                className={`h-8 rounded-full inline-flex items-center justify-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                  travelMode === id ? 'bg-primary text-on-primary px-3' : 'text-[#6B5A4E] w-8'
                }`}
              >
                {icon}
                {travelMode === id && <span>{label}</span>}
              </button>
            ))}
          </div>

          {activeRouteSummary ? (
            <div className="pointer-events-none rounded-full bg-[#FCF6F1]/95 border border-[#E5D3C2] shadow-[0_3px_12px_rgba(48,32,20,0.22)] px-3 h-10 inline-flex items-center gap-1.5 text-[11px] text-[#231914] tabular-nums whitespace-nowrap">
              <span className="font-extrabold">{activeRouteSummary.durationMins} min</span>
              <span className="text-[#6B5A4E]" aria-hidden="true">·</span>
              <span className="text-[#6B5A4E] font-semibold">{activeRouteSummary.distanceKm} km</span>
            </div>
          ) : travelMode === 'TRANSIT' ? (
            <button
              type="button"
              onClick={() => setShowBusStations((s) => !s)}
              className="pointer-events-auto rounded-full bg-[#FCF6F1]/95 border border-[#E5D3C2] shadow-[0_3px_12px_rgba(48,32,20,0.22)] px-3 h-10 text-[11px] font-bold text-brand truncate max-w-[55%] cursor-pointer"
            >
              {nearestStation.name.split(' ')[0]} · {nearestStation.distanceKm} km
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
