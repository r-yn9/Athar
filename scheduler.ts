import {
  Business,
  BusinessCategory,
  CustomPlanDraft,
  Experience,
  Itinerary,
  ItineraryStop,
  LatLng,
} from './dhafra';
import { AL_DHAFRA_TOWNS } from './seed';

export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function parseMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 9 * 60;
  return h * 60 + m;
}

function formatMinutes(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMins)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function estimateDriveMinutes(a: LatLng, b: LatLng): number {
  const km = haversineKm(a, b);
  return Math.max(8, Math.round((km / 75) * 60) + 5);
}

export function detectScheduleConflicts(
  stops: ItineraryStop[],
  day: number,
  businesses: Business[]
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const dayStops = stops
    .filter((s) => s.day === day)
    .sort((a, b) => parseMinutes(a.startTime) - parseMinutes(b.startTime));

  dayStops.forEach((stop, idx) => {
    const warnings: string[] = [];
    const biz = businesses.find((b) => b.id === stop.businessId);
    const startMin = parseMinutes(stop.startTime);
    const endMin = startMin + stop.durationMinutes;

    if (biz) {
      const openMin = biz.openHour * 60;
      const closeMin = biz.closeHour * 60;
      if (startMin < openMin) {
        warnings.push(`Opens at ${String(biz.openHour).padStart(2, '0')}:00 — adjust start time.`);
      }
      if (endMin > closeMin && biz.closeHour > biz.openHour) {
        warnings.push(`Extends past closing (${String(biz.closeHour).padStart(2, '0')}:00).`);
      }
    }

    if (idx > 0) {
      const prev = dayStops[idx - 1];
      const prevEnd = parseMinutes(prev.startTime) + prev.durationMinutes;
      const gap = startMin - prevEnd;
      if (gap < 0) {
        warnings.push(`Overlaps previous stop (${prev.activityName}).`);
      } else if (gap < stop.travelMinutes) {
        warnings.push(
          `Only ${gap} min between stops (needs ~${stop.travelMinutes} min travel).`
        );
      }
    }

    if (warnings.length > 0) {
      result[stop.id] = warnings;
    }
  });

  return result;
}

export function recalculateTripTravelTimes(
  itinerary: Itinerary,
  businesses: Business[]
): Itinerary {
  const grouped = new Map<number, ItineraryStop[]>();
  itinerary.stops.forEach((s) => {
    const list = grouped.get(s.day) ?? [];
    list.push(s);
    grouped.set(s.day, list);
  });

  const nextStops: ItineraryStop[] = [];
  const sortedDays = Array.from(grouped.keys()).sort((a, b) => a - b);

  sortedDays.forEach((day) => {
    const dayStops = (grouped.get(day) ?? []).sort(
      (a, b) => parseMinutes(a.startTime) - parseMinutes(b.startTime)
    );
    let prevCoords: LatLng = itinerary.startingCoords;
    dayStops.forEach((stop) => {
      const biz = businesses.find((b) => b.id === stop.businessId);
      const travelMinutes = biz ? estimateDriveMinutes(prevCoords, biz.coords) : stop.travelMinutes;
      if (biz) prevCoords = biz.coords;
      nextStops.push({ ...stop, travelMinutes });
    });
  });

  return {
    ...itinerary,
    stops: nextStops,
  };
}

export interface CustomPlanFilteredResult {
  groups: Array<{ category: BusinessCategory; businesses: Business[] }>;
  filteredIds: string[];
  totalRemaining: number;
  filterSummary: string;
}

export function filterBusinessesForCustomPlan(
  draft: CustomPlanDraft,
  businesses: Business[]
): CustomPlanFilteredResult {
  const startTown =
    AL_DHAFRA_TOWNS.find((t) => t.name === draft.startingTown) ?? AL_DHAFRA_TOWNS[0];

  // Distance budget based on days & pace
  const maxKm =
    draft.days === 1 && draft.pace === 'Relaxed'
      ? 95
      : draft.days === 1 && draft.pace === 'Balanced'
      ? 160
      : 320;

  const noCar =
    draft.transportMode === 'bus' ||
    draft.transportMode === 'needed' ||
    draft.transportMode === 'other';
  const mealPrefLower = (draft.mealPreference || '').toLowerCase();
  const mealWords = mealPrefLower.includes('any')
    ? []
    : mealPrefLower
        .split(/[^a-z]+/)
        .filter((w) => w.length >= 3 && w !== 'and' && w !== 'available');

  const activePool = businesses.filter((b) => b.approvalStatus === 'Active');

  const passesTransportAndDistance = (b: Business) => {
    const dist = haversineKm(startTown.coords, b.coords);
    if (dist > maxKm) return false;
    if (noCar) {
      const isIsland =
        b.area.toLowerCase().includes('sir bani yas') ||
        b.area.toLowerCase().includes('dalma') ||
        b.area.toLowerCase().includes('marawah');
      // Without private car/taxi, exclude distant island-only places unless Transport/Tours provides transfers
      if (isIsland && b.category !== 'Transport' && b.category !== 'Tours & Guides') {
        return false;
      }
      if (dist > 140 && b.category !== 'Transport') return false;
    }
    return true;
  };

  const groups = draft.interests.map((cat) => {
    const catPool = activePool.filter(
      (b) => (b.category === cat || b.categories.includes(cat)) && passesTransportAndDistance(b)
    );

    const hasBudgetInCat = catPool.some((b) => b.priceTier === 'Budget');
    const hasUpscaleInCat = catPool.some(
      (b) => b.priceTier === 'Mid-range' || b.priceTier === 'Premium'
    );

    const budgetFiltered = catPool.filter((b) => {
      if (draft.budget === 'Budget') {
        if (b.priceTier === 'Premium') return false;
        return hasBudgetInCat ? b.priceTier === 'Budget' : true;
      }
      if (draft.budget === 'Mid-range') {
        return b.priceTier !== 'Premium';
      }
      // Premium: keep Mid-range & Premium, only include public heritage/budget spots if category has no Mid-range/Premium
      return hasUpscaleInCat ? b.priceTier !== 'Budget' : true;
    });

    const ranked = budgetFiltered
      .map((b) => {
        let score = b.rating * 10;
        if (b.priceTier === draft.budget) score += 16;
        const dist = haversineKm(startTown.coords, b.coords);
        score -= Math.min(25, dist * 0.16);
        if (cat === 'Food & Dining' && mealWords.length > 0) {
          const hay = `${b.name} ${b.shortDescription} ${b.tags.join(' ')}`.toLowerCase();
          if (mealWords.some((w) => hay.includes(w))) score += 12;
        }
        return { biz: b, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((item) => item.biz);

    return { category: cat, businesses: ranked };
  });

  const filteredIds = Array.from(
    new Set(groups.flatMap((g) => g.businesses.map((b) => b.id)))
  );

  const transportLabel =
    draft.transportMode === 'own_car'
      ? 'Own Car'
      : draft.transportMode === 'taxi'
      ? 'Taxi'
      : draft.transportMode === 'bus'
      ? 'Bus'
      : 'Other';

  return {
    groups,
    filteredIds,
    totalRemaining: filteredIds.length,
    filterSummary: `${draft.budget} · ${transportLabel} · ${draft.pace} from ${draft.startingTown}`,
  };
}

export function localRecommendBusinesses(
  draft: CustomPlanDraft,
  businesses: Business[]
): { recommendedBusinessIds: string[]; reasoningSummary: string; localTip: string } {
  const filtered = filterBusinessesForCustomPlan(draft, businesses);
  return {
    recommendedBusinessIds: filtered.filteredIds,
    reasoningSummary: `Filtered ${filtered.totalRemaining} Al Dhafra places (${filtered.filterSummary}) across ${draft.interests.join(', ')}.`,
    localTip: `Begin morning stops around 09:00 before midday desert warmth, and save sunset viewpoints near Liwa Oasis or Al Mirfa coast for 16:30+.`,
  };
}

export function buildItineraryFromSelection(
  draft: CustomPlanDraft,
  selectedBizIds: string[],
  selectedOptionMap: Record<string, string>,
  businesses: Business[],
  experiences: Experience[]
): Itinerary {
  const townObj =
    AL_DHAFRA_TOWNS.find((t) => t.name === draft.startingTown) ?? AL_DHAFRA_TOWNS[0];
  const days = Math.max(1, draft.days);
  const chosen = selectedBizIds
    .map((id) => businesses.find((b) => b.id === id))
    .filter((b): b is Business => Boolean(b));

  const stops: ItineraryStop[] = [];
  const startHour = draft.pace === 'Packed' ? 8.5 : draft.pace === 'Balanced' ? 9 : 9.5;
  const cursorByDay = new Map<number, number>();
  const prevCoordsByDay = new Map<number, LatLng>();

  chosen.forEach((biz, idx) => {
    const day = (idx % days) + 1;
    const prevCoords = prevCoordsByDay.get(day) ?? townObj.coords;
    const travelMinutes = estimateDriveMinutes(prevCoords, biz.coords);
    const currentMin = cursorByDay.get(day) ?? startHour * 60;
    const arrivalMin = idx < days ? Math.max(currentMin, biz.openHour * 60) : currentMin + travelMinutes;

    const bizExps = experiences.filter((e) => e.businessId === biz.id && e.status === 'Active');
    const selectedOptId = selectedOptionMap[biz.id];
    let activityName: string = biz.category;
    let durationMinutes = 90;

    if (bizExps.length > 0) {
      const exp = bizExps[0];
      const opt = exp.options.find((o) => o.id === selectedOptId) ?? exp.options[0];
      activityName = opt ? `${exp.name} (${opt.name})` : exp.name;
      durationMinutes = opt ? opt.durationMinutes : exp.durationMinutes;
    }

    stops.push({
      id: `stop-${day}-${idx}-${Date.now()}`,
      day,
      startTime: formatMinutes(arrivalMin),
      businessId: biz.id,
      activityName,
      durationMinutes,
      travelMinutes,
      bookingRequired: biz.bookingRequired,
      bookingConfirmed: false,
      bookingUrl: biz.bookingUrl,
    });

    cursorByDay.set(day, arrivalMin + durationMinutes + 15);
    prevCoordsByDay.set(day, biz.coords);
  });

  const endDateObj = new Date(draft.startDate || '2026-12-20');
  endDateObj.setDate(endDateObj.getDate() + days - 1);
  const computedEnd = Number.isNaN(endDateObj.getTime())
    ? draft.startDate
    : endDateObj.toISOString().slice(0, 10);
  const endDate =
    draft.endDate && draft.endDate >= draft.startDate ? draft.endDate : computedEnd;

  return {
    id: `trip-custom-${Date.now()}`,
    title: `${draft.startingTown} ${days}-Day ${draft.interests[0] ?? 'Desert'} Escape`,
    type: 'custom',
    startDate: draft.startDate,
    endDate,
    days,
    adults: draft.adults,
    children: draft.children,
    startingTown: draft.startingTown,
    startingCoords: townObj.coords,
    transportMode: draft.transportMode,
    stops,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}
