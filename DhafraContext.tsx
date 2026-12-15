import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AppNotification,
  AppState,
  ApplicationStatus,
  Business,
  CartItem,
  CustomPlanDraft,
  Experience,
  ExperienceOption,
  Itinerary,
  Language,
  LatLng,
  LocalApplication,
  LocalProfile,
  Offer,
  Opportunity,
  Product,
  RedeemedOffer,
  Review,
  SeasonalCampaign,
  ServiceId,
  ServiceStatus,
  TripPackage,
  UserRole,
} from './dhafra';
import { createInitialSeedState, isInsideAlDhafra, resolveAlDhafraCoords, STAMP_CATALOG } from './seed';
import { buildItineraryFromSelection, haversineKm, recalculateTripTravelTimes } from './scheduler';

const STORAGE_KEY = 'dhafra_connect_v6';

export function getBusinessPlacePriceAed(
  business: Pick<Business, 'id' | 'priceTier'>,
  experiences: Experience[]
): number {
  const activeExps = experiences.filter(
    (e) => e.businessId === business.id && e.status === 'Active'
  );
  let minOptionPrice = Infinity;
  activeExps.forEach((exp) => {
    if (exp.options.length > 0) {
      exp.options.forEach((opt) => {
        if (opt.priceAed > 0 && opt.priceAed < minOptionPrice) {
          minOptionPrice = opt.priceAed;
        }
      });
    } else if (exp.priceAed > 0 && exp.priceAed < minOptionPrice) {
      minOptionPrice = exp.priceAed;
    }
  });
  if (Number.isFinite(minOptionPrice)) return minOptionPrice;
  if (business.priceTier === 'Budget') return 60;
  if (business.priceTier === 'Mid-range') return 140;
  return 260;
}

export function formatOfferBadge(offer: { discountPercent?: number; discountAmountAed?: number }): string {
  if (offer.discountPercent && offer.discountPercent > 0) return `${offer.discountPercent}% OFF`;
  if (offer.discountAmountAed && offer.discountAmountAed > 0) return `AED ${offer.discountAmountAed} OFF`;
  return '15% OFF';
}

export function computeDiscountedPrice(
  originalAed: number,
  offer: { discountPercent?: number; discountAmountAed?: number } | null | undefined,
  multiplier = 1
): { original: number; final: number; saved: number; hasDiscount: boolean } {
  if (!offer || originalAed <= 0) {
    return { original: originalAed, final: originalAed, saved: 0, hasDiscount: false };
  }
  let final = originalAed;
  if (offer.discountPercent && offer.discountPercent > 0) {
    final = Math.max(0, Math.round(originalAed * (1 - offer.discountPercent / 100)));
  } else if (offer.discountAmountAed && offer.discountAmountAed > 0) {
    final = Math.max(0, originalAed - offer.discountAmountAed * Math.max(1, multiplier));
  }
  const saved = Math.max(0, originalAed - final);
  return { original: originalAed, final, saved, hasDiscount: saved > 0 };
}

export function doesOfferMatchProduct(
  offer: RedeemedOffer | null | undefined,
  product: Pick<Product, 'id' | 'businessId'>
): boolean {
  if (!offer) return false;
  if (offer.offerType !== 'product') return false;
  if (offer.targetProductId) return offer.targetProductId === product.id;
  return offer.businessId === product.businessId;
}

export function doesOfferMatchBusiness(
  offer: RedeemedOffer | null | undefined,
  businessId: string
): boolean {
  if (!offer) return false;
  if (offer.offerType === 'product') return false;
  return offer.businessId === businessId;
}

export function doesOfferMatchPackage(
  offer: RedeemedOffer | null | undefined,
  pkg: Pick<TripPackage, 'id' | 'organiserBusinessId'>
): boolean {
  if (!offer) return false;
  if (offer.offerType === 'product') return false;
  if (offer.targetPackageId) return offer.targetPackageId === pkg.id;
  return offer.businessId === pkg.organiserBusinessId;
}

interface DhafraContextValue {
  state: AppState;
  // Role & Navigation
  setRole: (role: UserRole | null) => void;
  setLanguage: (lang: Language) => void;
  setSimulatedLocation: (coords: LatLng | null) => void;
  updateVisitorProfile: (patch: Partial<AppState['visitorProfile']>) => void;
  resetDemoData: () => void;

  // Visitor & Discovery Analytics
  recordBusinessView: (businessId: string) => void;
  toggleSaveBusiness: (businessId: string) => void;
  recordDirectionsClick: (businessId: string) => void;

  // Trips & Scheduling (ItineraryService)
  updateCustomPlanDraft: (patch: Partial<CustomPlanDraft>) => void;
  addItinerary: (itinerary: Itinerary) => void;
  selectItinerary: (id: string) => void;
  updateItinerary: (itinerary: Itinerary) => void;
  deleteItinerary: (id: string) => void;
  bookPremadePackage: (pkg: TripPackage, date: string, adults: number, children: number) => void;
  bookExperience: (
    businessId: string,
    exp: Experience,
    option: ExperienceOption,
    date: string,
    adults: number,
    children: number
  ) => { ok: boolean; totalAed: number };
  addStopToActiveTrip: (businessId: string, day?: number) => { ok: boolean; tripTitle: string };
  addReview: (businessId: string, rating: number, text: string, reviewerName?: string) => void;
  addProductReview: (productId: string, rating: number, text: string, reviewerName?: string) => void;

  // Custom Trip & Preplanned Bundle Queues
  customQueuedBusinessIds: string[];
  queueBusinessForCustomTrip: (businessId: string) => void;
  toggleCustomQueuedBusiness: (businessId: string) => void;
  removeQueuedBusinessForCustomTrip: (businessId: string) => void;
  clearQueuedCustomTrip: () => void;
  commitCustomTripToItinerary: () => { ok: boolean; itinerary?: Itinerary };
  tripBundleIds: string[];
  toggleTripBundleBusiness: (businessId: string) => void;
  addTripBundleBusinesses: (businessIds: string[]) => void;
  clearTripBundle: () => void;
  commitTripBundleToItinerary: (titleOverride?: string) => { ok: boolean; itinerary?: Itinerary };

  // Marketplace Orders & Cart
  placeDemoOrder: (
    product: Product,
    quantity: number,
    buyerName: string,
    deliveryMethod: string
  ) => void;
  addToCart: (product: Product, quantity: number, deliveryMethod: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkoutCart: (buyerName: string) => { ok: boolean; orderCount: number; totalAed: number };

  // Rewards & Pass (RewardsService)
  collectStamp: (
    businessId: string,
    method: 'qr_demo' | 'location_demo',
    stampDefId?: string
  ) => { ok: boolean; message: string; pointsEarned?: number };
  redeemOffer: (offerId: string) => { ok: boolean; voucherCode?: string; error?: string };
  activeOfferId: string | null;
  activeOffer: RedeemedOffer | null;
  applyClaimedOffer: (redeemedOfferId: string | null) => void;
  dismissNotification: (id: string) => void;

  // Local Opportunities (LocalService)
  updateLocalProfile: (patch: Partial<LocalProfile>) => void;
  submitApplication: (opportunityId: string, introduction: string, skillsSummary: string) => void;
  withdrawApplication: (applicationId: string) => void;

  // Business Portal (BusinessService)
  switchActiveBusiness: (businessId: string) => void;
  updateOwnerAccount: (patch: Partial<AppState['ownerAccount']>) => void;
  saveDraft: (businessId: string, serviceId: ServiceId, payload: Record<string, unknown>) => void;
  registerBusinessProfile: (
    businessData: Omit<Business, 'id' | 'ownerId' | 'rating' | 'reviewCount' | 'isDemo' | 'approvalStatus' | 'createdAt'>,
    existingBusinessId?: string
  ) => string;
  completeBusinessApproval: (businessId: string) => void;
  upsertProduct: (product: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount' | 'createdAt'>, existingId?: string) => void;
  toggleArchiveProduct: (productId: string) => void;
  upsertExperience: (exp: Omit<Experience, 'id'>, existingId?: string) => void;
  upsertTripPackage: (pkg: Omit<TripPackage, 'id'>, existingId?: string) => void;
  upsertOffer: (offer: Omit<Offer, 'id' | 'redemptionsCount'>, existingId?: string) => void;
  upsertCampaign: (campaign: Omit<SeasonalCampaign, 'id'>, existingId?: string) => void;
  upsertOpportunity: (opp: Omit<Opportunity, 'id'>, existingId?: string) => void;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => void;
}

const DhafraContext = createContext<DhafraContextValue | null>(null);

function loadPersistedState(): AppState {
  const seed = createInitialSeedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      try {
        const legacy = localStorage.getItem('dhafra_connect_v3');
        if (legacy) {
          const parsedLegacy = JSON.parse(legacy) as Partial<AppState>;
          if (parsedLegacy.language === 'ar' || parsedLegacy.language === 'en') {
            return { ...seed, language: parsedLegacy.language };
          }
        }
      } catch {
        // ignore legacy read issues
      }
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const existingPkgIds = new Set((parsed.packages ?? []).map((p) => p.id));
    const mergedPackages = [
      ...(parsed.packages ?? []),
      ...seed.packages.filter((sp) => !existingPkgIds.has(sp.id)),
    ];

    const seedOfferById = new Map(seed.offers.map((o) => [o.id, o]));
    const parsedOfferIds = new Set((parsed.offers ?? []).map((o) => o.id));
    const mergedOffers: Offer[] = [
      ...(parsed.offers ?? []).map((o) => {
        const s = seedOfferById.get(o.id);
        return s
          ? {
              ...s,
              ...o,
              offerType: o.offerType ?? s.offerType,
              targetProductId: o.targetProductId ?? s.targetProductId,
              targetPackageId: o.targetPackageId ?? s.targetPackageId,
              discountPercent: o.discountPercent ?? s.discountPercent,
              discountAmountAed: o.discountAmountAed ?? s.discountAmountAed,
            }
          : o;
      }),
      ...seed.offers.filter((so) => !parsedOfferIds.has(so.id)),
    ];

    const rawRedeemed = Array.isArray(parsed.redeemedOffers) ? parsed.redeemedOffers : [];
    const mergedRedeemed: RedeemedOffer[] = rawRedeemed.map((r) => {
      const s = seedOfferById.get(r.offerId);
      return {
        ...r,
        offerType: r.offerType ?? s?.offerType ?? (s?.category === 'Shopping & Products' ? 'product' : 'booking'),
        targetProductId: r.targetProductId ?? s?.targetProductId,
        targetPackageId: r.targetPackageId ?? s?.targetPackageId,
        discountPercent: r.discountPercent ?? s?.discountPercent,
        discountAmountAed: r.discountAmountAed ?? s?.discountAmountAed,
      };
    });

    const upgradedNotifs = Array.isArray(parsed.notifications) ? parsed.notifications : [];

    const rawStamps = Array.isArray(parsed.stamps) ? parsed.stamps : [];
    const upgradedStamps = rawStamps.map((s) => {
      if (s.stampDefId) return s;
      const def = STAMP_CATALOG.find((d) => d.businessId === s.businessId);
      return def ? { ...s, stampDefId: def.id } : s;
    });

    return {
      ...seed,
      ...parsed,
      packages: mergedPackages,
      offers: mergedOffers,
      redeemedOffers: mergedRedeemed,
      notifications: upgradedNotifs,
      stamps: upgradedStamps,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      activeRole: null,
      analytics: {
        ...seed.analytics,
        ...(parsed.analytics ?? {}),
      },
      customPlanDraft: {
        ...seed.customPlanDraft,
        ...(parsed.customPlanDraft ?? {}),
      },
    };
  } catch {
    return seed;
  }
}

export function DhafraProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadPersistedState);
  const [customQueuedBusinessIds, setCustomQueuedBusinessIds] = useState<string[]>([]);
  const [tripBundleIds, setTripBundleIds] = useState<string[]>([]);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);

  const activeOffer = state.redeemedOffers.find((r) => r.id === activeOfferId) ?? null;
  const fallbackAppTimersRef = useRef<Record<string, { submittedAtMs?: number; withdrawnAtMs?: number }>>({});

  const applyClaimedOffer = (redeemedOfferId: string | null) => {
    setActiveOfferId(redeemedOfferId);
  };

  // Auto-accept submitted resident applications in 5s and remove withdrawn applications in 3s
  useEffect(() => {
    const timers: number[] = [];
    const now = Date.now();

    state.applications.forEach((app) => {
      if (app.status === 'Submitted' && (app.applicantId === state.localProfile.id || app.submittedAtMs != null)) {
        const entry = (fallbackAppTimersRef.current[app.id] ??= {});
        const baseMs = app.submittedAtMs ?? (entry.submittedAtMs ??= now);
        const delay = Math.max(0, baseMs + 5000 - now);
        const timer = window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            applications: prev.applications.map((a) =>
              a.id === app.id && a.status === 'Submitted'
                ? { ...a, status: 'Accepted', acceptedAtMs: Date.now() }
                : a
            ),
          }));
        }, delay);
        timers.push(timer);
      } else if (app.status === 'Withdrawn') {
        const entry = (fallbackAppTimersRef.current[app.id] ??= {});
        const baseMs = app.withdrawnAtMs ?? (entry.withdrawnAtMs ??= now);
        const delay = Math.max(0, baseMs + 3000 - now);
        const timer = window.setTimeout(() => {
          delete fallbackAppTimersRef.current[app.id];
          setState((prev) => ({
            ...prev,
            applications: prev.applications.filter((a) => !(a.id === app.id && a.status === 'Withdrawn')),
          }));
        }, delay);
        timers.push(timer);
      }
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [state.applications, state.localProfile.id]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist Dhafra Connect state:', err);
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.language]);

  // Passive real-device location listener for automatic arrival stamp detection inside Al Dhafra
  useEffect(() => {
    if (state.activeRole !== 'visitor') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    let watchId: number | null = null;
    try {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const coords: LatLng = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          if (isInsideAlDhafra(coords)) {
            setState((prev) => ({ ...prev, simulatedUserLocation: coords }));
          }
        },
        () => {
          // Ignore denied/unavailable browser geolocation cleanly
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 }
      );
    } catch {
      // Ignore geolocation errors
    }
    return () => {
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [state.activeRole]);

  // Auto-detect proximity to any destination & award its stamp automatically
  useEffect(() => {
    if (state.activeRole !== 'visitor' || !state.simulatedUserLocation) return;
    const loc = state.simulatedUserLocation;

    setState((prev) => {
      const collectedDefIds = new Set(prev.stamps.map((s) => s.stampDefId).filter(Boolean));
      const collectedBizIds = new Set(prev.stamps.map((s) => s.businessId));

      const unlockedDefs = STAMP_CATALOG.filter((def) => {
        if (collectedDefIds.has(def.id)) return false;
        if (def.businessId && collectedBizIds.has(def.businessId)) return false;
        const biz = prev.businesses.find((b) => b.id === def.businessId);
        if (!biz) return false;
        return haversineKm(loc, biz.coords) <= 3.5;
      });

      if (unlockedDefs.length === 0) return prev;

      const today = new Date().toISOString().slice(0, 10);
      const nowMs = Date.now();
      let bonusPoints = 0;
      const newStamps = [...prev.stamps];
      const newTxs = [...prev.pointTransactions];
      const newNotifs = [...prev.notifications];
      const nextCheckIns = { ...prev.analytics.visitorCheckIns };

      unlockedDefs.forEach((def, idx) => {
        const biz = prev.businesses.find((b) => b.id === def.businessId);
        const earned = def.pointsReward;
        bonusPoints += earned;
        newStamps.unshift({
          id: `stamp-auto-${nowMs}-${idx}`,
          stampDefId: def.id,
          businessId: biz?.id ?? def.businessId ?? def.id,
          businessName: def.title,
          logoInitials: biz?.logoInitials ?? 'AD',
          logoColor: def.accentColor,
          visitDate: today,
          pointsEarned: earned,
          method: 'location_demo',
        });
        newTxs.unshift({
          id: `tx-auto-${nowMs}-${idx}`,
          title: `Location Stamp · ${def.title}`,
          delta: earned,
          date: today,
          type: 'earned',
        });
        newNotifs.unshift({
          id: `notif-auto-${nowMs}-${idx}`,
          title: `Arrived · Stamp unlocked (+${earned} pts)`,
          message: `You reached ${biz?.name ?? def.title}!`,
          pointsDelta: earned,
          createdAt: new Date().toISOString(),
          read: false,
        });
        if (biz?.id) {
          nextCheckIns[biz.id] = (nextCheckIns[biz.id] ?? 0) + 1;
        }
      });

      return {
        ...prev,
        stamps: newStamps,
        pointsBalance: prev.pointsBalance + bonusPoints,
        pointTransactions: newTxs,
        notifications: newNotifs,
        analytics: {
          ...prev.analytics,
          visitorCheckIns: nextCheckIns,
        },
      };
    });
  }, [state.activeRole, state.simulatedUserLocation]);

  const setRole = (role: UserRole | null) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  };

  const setLanguage = (language: Language) => {
    setState((prev) => ({ ...prev, language }));
  };

  const setSimulatedLocation = (simulatedUserLocation: LatLng | null) => {
    setState((prev) => ({ ...prev, simulatedUserLocation }));
  };

  const updateVisitorProfile = (patch: Partial<AppState['visitorProfile']>) => {
    setState((prev) => ({
      ...prev,
      visitorProfile: { ...prev.visitorProfile, ...patch },
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  const recordBusinessView = (businessId: string) => {
    setState((prev) => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        profileViews: {
          ...prev.analytics.profileViews,
          [businessId]: (prev.analytics.profileViews[businessId] ?? 0) + 1,
        },
      },
    }));
  };

  const toggleSaveBusiness = (businessId: string) => {
    setState((prev) => {
      const exists = prev.savedBusinessIds.includes(businessId);
      const savedBusinessIds = exists
        ? prev.savedBusinessIds.filter((id) => id !== businessId)
        : [...prev.savedBusinessIds, businessId];
      const delta = exists ? -1 : 1;
      return {
        ...prev,
        savedBusinessIds,
        analytics: {
          ...prev.analytics,
          businessSaves: {
            ...prev.analytics.businessSaves,
            [businessId]: Math.max(0, (prev.analytics.businessSaves[businessId] ?? 0) + delta),
          },
        },
      };
    });
  };

  const recordDirectionsClick = (businessId: string) => {
    setState((prev) => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        directionsClicks: {
          ...prev.analytics.directionsClicks,
          [businessId]: (prev.analytics.directionsClicks[businessId] ?? 0) + 1,
        },
      },
    }));
  };

  const updateCustomPlanDraft = (patch: Partial<CustomPlanDraft>) => {
    setState((prev) => ({
      ...prev,
      customPlanDraft: { ...prev.customPlanDraft, ...patch },
    }));
  };

  const addItinerary = (itinerary: Itinerary) => {
    setState((prev) => {
      const nextAdditions = { ...prev.analytics.itineraryAdditions };
      itinerary.stops.forEach((s) => {
        nextAdditions[s.businessId] = (nextAdditions[s.businessId] ?? 0) + 1;
      });
      return {
        ...prev,
        itineraries: [...prev.itineraries, itinerary],
        selectedItineraryId: itinerary.id,
        analytics: {
          ...prev.analytics,
          itineraryAdditions: nextAdditions,
        },
      };
    });
  };

  const selectItinerary = (id: string) => {
    setState((prev) => ({ ...prev, selectedItineraryId: id }));
  };

  const updateItinerary = (itinerary: Itinerary) => {
    setState((prev) => {
      const recalculated = recalculateTripTravelTimes(itinerary, prev.businesses);
      return {
        ...prev,
        itineraries: prev.itineraries.map((t) => (t.id === recalculated.id ? recalculated : t)),
      };
    });
  };

  const deleteItinerary = (id: string) => {
    setState((prev) => {
      const remaining = prev.itineraries.filter((t) => t.id !== id);
      return {
        ...prev,
        itineraries: remaining,
        selectedItineraryId:
          prev.selectedItineraryId === id ? remaining[0]?.id ?? null : prev.selectedItineraryId,
      };
    });
  };

  const bookPremadePackage = (pkg: TripPackage, date: string, adults: number, children: number) => {
    const matchedOffer = doesOfferMatchPackage(activeOffer, pkg) ? activeOffer : null;
    setState((prev) => {
      const baseTotal = adults * pkg.adultPriceAed + children * pkg.childPriceAed;
      const totalAed = computeDiscountedPrice(baseTotal, matchedOffer).final;
      const startBiz = prev.businesses.find((b) => b.id === pkg.participatingBusinessIds[0]);
      const startCoords = startBiz?.coords ?? { lat: 23.6512, lng: 53.7024 };

      const newItinerary: Itinerary = {
        id: `trip-pkg-${Date.now()}`,
        title: pkg.name,
        type: 'premade',
        packageId: pkg.id,
        startDate: date,
        endDate: date,
        days: pkg.durationDays,
        adults,
        children,
        startingTown: pkg.pickupLocation,
        startingCoords: startCoords,
        transportMode: 'own_car',
        stops: pkg.schedule.map((s, idx) => ({
          id: `pkg-stop-${idx}-${Date.now()}`,
          day: s.day,
          startTime: s.time,
          businessId: s.businessId,
          activityName: s.activity,
          durationMinutes: s.durationMinutes,
          travelMinutes: idx === 0 ? 15 : 25,
          bookingRequired: false,
          bookingConfirmed: true,
        })),
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const booking = {
        id: `bkg-${Date.now()}`,
        businessId: pkg.organiserBusinessId,
        itemType: 'package' as const,
        itemId: pkg.id,
        itemName: pkg.name,
        adults,
        children,
        totalAed,
        date,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'Package booked (Demo)',
        message: `${pkg.name} added to Home schedule for ${date}.`,
        createdAt: new Date().toISOString(),
        read: false,
      };

      return {
        ...prev,
        itineraries: [...prev.itineraries, newItinerary],
        selectedItineraryId: newItinerary.id,
        bookings: [booking, ...prev.bookings],
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const bookExperience = (
    businessId: string,
    exp: Experience,
    option: ExperienceOption,
    date: string,
    adults: number,
    children: number
  ) => {
    const childRate = Math.round(option.priceAed * 0.5);
    const baseTotal = adults * option.priceAed + children * childRate;
    const matchedOffer = doesOfferMatchBusiness(activeOffer, businessId) ? activeOffer : null;
    const totalAed = computeDiscountedPrice(baseTotal, matchedOffer).final;
    setState((prev) => {
      const booking = {
        id: `bkg-${Date.now()}`,
        businessId,
        itemType: 'experience' as const,
        itemId: exp.id,
        itemName: `${exp.name} · ${option.name}`,
        adults,
        children,
        totalAed,
        date,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'Experience booked (Demo)',
        message: `${exp.name} (${option.name}) confirmed for ${date} · AED ${totalAed}.`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        bookings: [booking, ...prev.bookings],
        notifications: [notif, ...prev.notifications],
      };
    });
    return { ok: true, totalAed };
  };

  const addStopToActiveTrip = (businessId: string, day = 1) => {
    const biz = state.businesses.find((b) => b.id === businessId);
    if (!biz) return { ok: false, tripTitle: '' };

    const activeTrip =
      state.itineraries.find((it) => it.id === state.selectedItineraryId) ??
      state.itineraries[0] ??
      null;

    const targetTripTitle = activeTrip ? activeTrip.title : 'Al Dhafra Custom Route';

    setState((prev) => {
      const targetBiz = prev.businesses.find((b) => b.id === businessId);
      if (!targetBiz) return prev;

      const curTrip =
        prev.itineraries.find((it) => it.id === prev.selectedItineraryId) ??
        prev.itineraries[0] ??
        null;

      const nextAdditions = {
        ...prev.analytics.itineraryAdditions,
        [businessId]: (prev.analytics.itineraryAdditions[businessId] ?? 0) + 1,
      };

      if (!curTrip) {
        const newTrip: Itinerary = {
          id: `trip-quick-${Date.now()}`,
          title: 'Al Dhafra Custom Route',
          type: 'custom',
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
          days: 1,
          adults: 2,
          children: 0,
          startingTown: targetBiz.area,
          startingCoords: targetBiz.coords,
          transportMode: 'own_car',
          stops: [
            {
              id: `stop-${targetBiz.id}-${Date.now()}`,
              day: 1,
              startTime: '10:00',
              businessId: targetBiz.id,
              activityName: `${targetBiz.category.split(' ')[0]} · Visit`,
              durationMinutes: 90,
              travelMinutes: 15,
              bookingRequired: targetBiz.bookingRequired,
              bookingConfirmed: false,
              bookingUrl: targetBiz.bookingUrl,
            },
          ],
          createdAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          itineraries: [newTrip, ...prev.itineraries],
          selectedItineraryId: newTrip.id,
          analytics: { ...prev.analytics, itineraryAdditions: nextAdditions },
        };
      }

      const targetDay = Math.min(Math.max(1, day), curTrip.days);
      const dayStops = curTrip.stops.filter((s) => s.day === targetDay);
      const slotTimes = ['09:30', '12:00', '15:00', '17:30', '19:30'];
      const nextTime = slotTimes[Math.min(dayStops.length, slotTimes.length - 1)];

      const newStop = {
        id: `stop-${targetBiz.id}-${Date.now()}`,
        day: targetDay,
        startTime: nextTime,
        businessId: targetBiz.id,
        activityName: `${targetBiz.category.split(' ')[0]} · Visit`,
        durationMinutes: 90,
        travelMinutes: 20,
        bookingRequired: targetBiz.bookingRequired,
        bookingConfirmed: false,
        bookingUrl: targetBiz.bookingUrl,
      };
      const updated = recalculateTripTravelTimes(
        { ...curTrip, stops: [...curTrip.stops, newStop] },
        prev.businesses
      );

      return {
        ...prev,
        itineraries: prev.itineraries.map((it) => (it.id === updated.id ? updated : it)),
        analytics: { ...prev.analytics, itineraryAdditions: nextAdditions },
      };
    });

    return { ok: true, tripTitle: targetTripTitle };
  };

  const addReview = (
    businessId: string,
    rating: number,
    text: string,
    reviewerName?: string
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const clampedRating = Math.max(1, Math.min(5, Math.round(rating)));
    setState((prev) => {
      const newRev: Review = {
        id: `rev-${Date.now()}`,
        businessId,
        reviewerName: reviewerName?.trim() || prev.visitorProfile.name || 'Al Dhafra Visitor',
        rating: clampedRating,
        text: cleanText,
        date: new Date().toISOString().slice(0, 10),
      };
      const nextReviews = [newRev, ...prev.reviews];
      const bizRevs = nextReviews.filter((r) => r.businessId === businessId);
      const avg =
        bizRevs.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, bizRevs.length);

      return {
        ...prev,
        reviews: nextReviews,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? {
                ...b,
                rating: Number(avg.toFixed(1)),
                reviewCount: Math.max(b.reviewCount + 1, bizRevs.length),
              }
            : b
        ),
      };
    });
  };

  const addProductReview = (
    productId: string,
    rating: number,
    text: string,
    reviewerName?: string
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const star = Math.max(1, Math.min(5, Math.round(rating))) as 1 | 2 | 3 | 4 | 5;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const currentBreakdown = p.ratingBreakdown ?? { 5: 1, 4: 0, 3: 0, 2: 0, 1: 0 };
        const nextBreakdown = {
          ...currentBreakdown,
          [star]: (currentBreakdown[star] ?? 0) + 1,
        };
        const totalVotes = (Object.values(nextBreakdown) as number[]).reduce((a, b) => a + b, 0);
        const weightedSum = ([1, 2, 3, 4, 5] as const).reduce(
          (sum, k) => sum + k * (nextBreakdown[k] ?? 0),
          0
        );
        const nextRating = totalVotes > 0 ? Number((weightedSum / totalVotes).toFixed(1)) : p.rating;
        const nextReview = {
          id: `prev-${Date.now()}`,
          reviewerName: reviewerName?.trim() || prev.visitorProfile.name || 'Al Dhafra Visitor',
          rating: star,
          text: cleanText,
          date: new Date().toISOString().slice(0, 10),
        };
        return {
          ...p,
          rating: nextRating,
          ratingCount: Math.max(p.ratingCount + 1, totalVotes),
          ratingBreakdown: nextBreakdown,
          reviews: [nextReview, ...(p.reviews ?? [])],
        };
      }),
    }));
  };

  const queueBusinessForCustomTrip = (businessId: string) => {
    setCustomQueuedBusinessIds((prev) =>
      prev.includes(businessId) ? prev : [...prev, businessId]
    );
  };

  const toggleCustomQueuedBusiness = (businessId: string) => {
    setCustomQueuedBusinessIds((prev) =>
      prev.includes(businessId) ? prev.filter((id) => id !== businessId) : [...prev, businessId]
    );
  };

  const removeQueuedBusinessForCustomTrip = (businessId: string) => {
    setCustomQueuedBusinessIds((prev) => prev.filter((id) => id !== businessId));
  };

  const clearQueuedCustomTrip = () => {
    setCustomQueuedBusinessIds([]);
  };

  const commitCustomTripToItinerary = () => {
    const activeBusinesses = state.businesses.filter((b) => b.approvalStatus === 'Active');
    const chosenIds = customQueuedBusinessIds.filter((id) =>
      activeBusinesses.some((b) => b.id === id)
    );
    if (chosenIds.length === 0) return { ok: false };

    const itinerary = buildItineraryFromSelection(
      state.customPlanDraft,
      chosenIds,
      {},
      activeBusinesses,
      state.experiences
    );
    addItinerary(itinerary);
    setCustomQueuedBusinessIds([]);
    return { ok: true, itinerary };
  };

  const toggleTripBundleBusiness = (businessId: string) => {
    setTripBundleIds((prev) =>
      prev.includes(businessId) ? prev.filter((id) => id !== businessId) : [...prev, businessId]
    );
  };

  const addTripBundleBusinesses = (businessIds: string[]) => {
    setTripBundleIds((prev) => {
      const next = [...prev];
      businessIds.forEach((id) => {
        if (!next.includes(id)) next.push(id);
      });
      return next;
    });
  };

  const clearTripBundle = () => {
    setTripBundleIds([]);
  };

  const commitTripBundleToItinerary = (titleOverride?: string) => {
    const activeBusinesses = state.businesses.filter((b) => b.approvalStatus === 'Active');
    const chosenIds = tripBundleIds.filter((id) =>
      activeBusinesses.some((b) => b.id === id)
    );
    if (chosenIds.length === 0) return { ok: false };

    const built = buildItineraryFromSelection(
      {
        ...state.customPlanDraft,
        days: Math.max(1, Math.min(4, Math.ceil(chosenIds.length / 3))),
      },
      chosenIds,
      {},
      activeBusinesses,
      state.experiences
    );
    const itinerary: Itinerary = {
      ...built,
      id: `trip-bundle-${Date.now()}`,
      type: 'premade',
      title: titleOverride || `Al Dhafra Curated Route (${chosenIds.length} Stops)`,
    };
    addItinerary(itinerary);
    setTripBundleIds([]);
    return { ok: true, itinerary };
  };

  const placeDemoOrder = (
    product: Product,
    quantity: number,
    buyerName: string,
    deliveryMethod: string
  ) => {
    const matchedOffer = doesOfferMatchProduct(activeOffer, product) ? activeOffer : null;
    setState((prev) => {
      const target = prev.products.find((p) => p.id === product.id);
      if (!target || quantity <= 0 || quantity > target.stock) return prev;
      const baseTotal = target.priceAed * quantity;
      const totalAed = computeDiscountedPrice(baseTotal, matchedOffer, quantity).final;
      const order = {
        id: `ord-${Date.now()}`,
        productId: target.id,
        businessId: target.businessId,
        productName: target.name,
        quantity,
        totalAed,
        buyerName,
        deliveryMethod,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'Demo order placed',
        message: `${quantity}x ${target.name} (AED ${totalAed}) simulated checkout complete.`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === target.id
            ? { ...p, stock: Math.max(0, p.stock - quantity), salesCount: p.salesCount + quantity }
            : p
        ),
        orders: [order, ...prev.orders],
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const addToCart = (product: Product, quantity: number, deliveryMethod: string) => {
    if (quantity <= 0) return;
    setState((prev) => {
      const target = prev.products.find((p) => p.id === product.id);
      if (!target || target.stock <= 0) return prev;
      const existing = prev.cart.find((c) => c.productId === product.id);
      const nextCart: CartItem[] = existing
        ? prev.cart.map((c) =>
            c.productId === product.id
              ? {
                  ...c,
                  quantity: Math.min(target.stock, c.quantity + quantity),
                  deliveryMethod,
                }
              : c
          )
        : [
            ...prev.cart,
            {
              productId: product.id,
              quantity: Math.min(target.stock, quantity),
              deliveryMethod,
            },
          ];
      return { ...prev, cart: nextCart };
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return { ...prev, cart: prev.cart.filter((c) => c.productId !== productId) };
      }
      const prod = prev.products.find((p) => p.id === productId);
      const maxStock = prod?.stock ?? quantity;
      return {
        ...prev,
        cart: prev.cart.map((c) =>
          c.productId === productId ? { ...c, quantity: Math.min(maxStock, quantity) } : c
        ),
      };
    });
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const checkoutCart = (buyerName: string) => {
    let orderCount = 0;
    let totalAed = 0;
    const validOrders = state.cart
      .map((item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod || prod.stock <= 0) return null;
        const qty = Math.min(item.quantity, prod.stock);
        if (qty <= 0) return null;
        return { prod, qty, deliveryMethod: item.deliveryMethod };
      })
      .filter((x): x is { prod: Product; qty: number; deliveryMethod: string } => Boolean(x));

    if (validOrders.length === 0) {
      return { ok: false, orderCount: 0, totalAed: 0 };
    }

    orderCount = validOrders.length;
    totalAed = validOrders.reduce((sum, x) => {
      const matched = doesOfferMatchProduct(activeOffer, x.prod) ? activeOffer : null;
      return sum + computeDiscountedPrice(x.prod.priceAed * x.qty, matched, x.qty).final;
    }, 0);

    setState((prev) => {
      const today = new Date().toISOString().slice(0, 10);
      const nowMs = Date.now();
      const createdOrders = validOrders.map((entry, idx) => {
        const matched = doesOfferMatchProduct(activeOffer, entry.prod) ? activeOffer : null;
        return {
          id: `ord-${nowMs}-${idx}`,
          productId: entry.prod.id,
          businessId: entry.prod.businessId,
          productName: entry.prod.name,
          quantity: entry.qty,
          totalAed: computeDiscountedPrice(entry.prod.priceAed * entry.qty, matched, entry.qty).final,
          buyerName,
          deliveryMethod: entry.deliveryMethod,
          createdAt: today,
        };
      });
      const qtyById = new Map(validOrders.map((x) => [x.prod.id, x.qty]));
      const notif: AppNotification = {
        id: `notif-${nowMs}`,
        title: 'Cart checkout complete',
        message: `${createdOrders.length} items ordered (AED ${totalAed}).`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        products: prev.products.map((p) => {
          const orderedQty = qtyById.get(p.id) ?? 0;
          return orderedQty > 0
            ? { ...p, stock: Math.max(0, p.stock - orderedQty), salesCount: p.salesCount + orderedQty }
            : p;
        }),
        orders: [...createdOrders, ...prev.orders],
        cart: [],
        notifications: [notif, ...prev.notifications],
      };
    });

    return { ok: true, orderCount, totalAed };
  };

  const collectStamp = (
    businessId: string,
    method: 'qr_demo' | 'location_demo',
    stampDefId?: string
  ) => {
    const matchedDef = stampDefId
      ? STAMP_CATALOG.find((d) => d.id === stampDefId)
      : STAMP_CATALOG.find((d) => d.businessId === businessId);

    const targetBizId = matchedDef?.businessId ?? businessId;
    const biz = state.businesses.find((b) => b.id === targetBizId);
    if (!biz && !matchedDef) return { ok: false, message: 'Place not found.' };

    const alreadyCollected = state.stamps.some(
      (s) =>
        (matchedDef && s.stampDefId === matchedDef.id) ||
        (!matchedDef && s.businessId === targetBizId)
    );
    if (alreadyCollected) {
      return { ok: false, message: 'Stamp already collected!' };
    }

    const today = new Date().toISOString().slice(0, 10);
    const earned = matchedDef?.pointsReward ?? 15;
    const stampTitle = matchedDef?.title ?? biz?.name ?? 'Al Dhafra Stamp';

    setState((prev) => {
      if (
        prev.stamps.some(
          (s) =>
            (matchedDef && s.stampDefId === matchedDef.id) ||
            (!matchedDef && s.businessId === targetBizId)
        )
      ) {
        return prev;
      }
      const newStamp = {
        id: `stamp-${Date.now()}`,
        stampDefId: matchedDef?.id,
        businessId: biz?.id ?? targetBizId,
        businessName: stampTitle,
        logoInitials: biz?.logoInitials ?? 'AD',
        logoColor: matchedDef?.accentColor ?? biz?.logoColor ?? '#154C3B',
        visitDate: today,
        pointsEarned: earned,
        method,
      };
      const tx = {
        id: `tx-${Date.now()}`,
        title: `Visit Stamp · ${stampTitle}`,
        delta: earned,
        date: today,
        type: 'earned' as const,
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Stamp collected: +${earned} points`,
        message: `${stampTitle} unlocked!`,
        pointsDelta: earned,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        stamps: [newStamp, ...prev.stamps],
        pointsBalance: prev.pointsBalance + earned,
        pointTransactions: [tx, ...prev.pointTransactions],
        notifications: [notif, ...prev.notifications],
        analytics: {
          ...prev.analytics,
          visitorCheckIns: {
            ...prev.analytics.visitorCheckIns,
            [targetBizId]: (prev.analytics.visitorCheckIns[targetBizId] ?? 0) + 1,
          },
        },
      };
    });
    return { ok: true, message: `+${earned} points earned!`, pointsEarned: earned };
  };

  const redeemOffer = (offerId: string) => {
    const offer = state.offers.find((o) => o.id === offerId);
    if (!offer) return { ok: false, error: 'Offer not found.' };
    if (offer.quantityRemaining <= 0) return { ok: false, error: 'This offer has no remaining stock.' };
    if (state.pointsBalance < offer.pointsCost) {
      return { ok: false, error: `You need ${offer.pointsCost - state.pointsBalance} more points.` };
    }

    const code = `DHAFRA-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const today = new Date().toISOString().slice(0, 10);

    setState((prev) => {
      const target = prev.offers.find((o) => o.id === offerId);
      if (!target || prev.pointsBalance < target.pointsCost || target.quantityRemaining <= 0) {
        return prev;
      }
      const redeemed: RedeemedOffer = {
        id: `red-${Date.now()}`,
        offerId: target.id,
        businessId: target.businessId,
        offerName: target.name,
        voucherCode: code,
        pointsCost: target.pointsCost,
        redeemedAt: today,
        instructions: target.instructions,
        offerType: target.offerType ?? (target.category === 'Shopping & Products' ? 'product' : 'booking'),
        targetProductId: target.targetProductId,
        targetPackageId: target.targetPackageId,
        discountPercent: target.discountPercent,
        discountAmountAed: target.discountAmountAed,
      };
      const tx = {
        id: `tx-${Date.now()}`,
        title: `Redeemed · ${target.name}`,
        delta: -target.pointsCost,
        date: today,
        type: 'redeemed' as const,
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'Offer redeemed successfully',
        message: `${target.name} · Voucher ${code}`,
        pointsDelta: -target.pointsCost,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        pointsBalance: prev.pointsBalance - target.pointsCost,
        pointTransactions: [tx, ...prev.pointTransactions],
        redeemedOffers: [redeemed, ...prev.redeemedOffers],
        offers: prev.offers.map((o) =>
          o.id === target.id
            ? {
                ...o,
                quantityRemaining: Math.max(0, o.quantityRemaining - 1),
                redemptionsCount: o.redemptionsCount + 1,
              }
            : o
        ),
        notifications: [notif, ...prev.notifications],
      };
    });

    return { ok: true, voucherCode: code };
  };

  const dismissNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const updateLocalProfile = (patch: Partial<LocalProfile>) => {
    setState((prev) => ({
      ...prev,
      localProfile: { ...prev.localProfile, ...patch },
    }));
  };

  const submitApplication = (opportunityId: string, introduction: string, skillsSummary: string) => {
    setState((prev) => {
      const opp = prev.opportunities.find((o) => o.id === opportunityId);
      if (!opp) return prev;
      const already = prev.applications.some(
        (a) =>
          a.opportunityId === opportunityId &&
          a.applicantId === prev.localProfile.id &&
          a.status !== 'Withdrawn'
      );
      if (already) return prev;

      const nowMs = Date.now();
      const app: LocalApplication = {
        id: `app-${nowMs}`,
        opportunityId,
        businessId: opp.businessId,
        applicantId: prev.localProfile.id,
        applicantName: prev.localProfile.displayName,
        applicantAgeBand: prev.localProfile.ageBand,
        applicantEmail: prev.localProfile.email,
        applicantPhone: prev.localProfile.phone,
        applicantArea: prev.localProfile.residentialArea,
        introduction,
        skillsSummary,
        status: 'Submitted',
        submittedAt: new Date(nowMs).toISOString().slice(0, 10),
        submittedAtMs: nowMs,
      };
      return {
        ...prev,
        applications: [app, ...prev.applications],
      };
    });
  };

  const withdrawApplication = (applicationId: string) => {
    const nowMs = Date.now();
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId ? { ...a, status: 'Withdrawn', withdrawnAtMs: nowMs } : a
      ),
    }));
  };

  const switchActiveBusiness = (businessId: string) => {
    setState((prev) => {
      if (!prev.ownerAccount.ownedBusinessIds.includes(businessId)) return prev;
      return {
        ...prev,
        ownerAccount: { ...prev.ownerAccount, activeBusinessId: businessId },
      };
    });
  };

  const updateOwnerAccount = (patch: Partial<AppState['ownerAccount']>) => {
    setState((prev) => ({
      ...prev,
      ownerAccount: { ...prev.ownerAccount, ...patch },
    }));
  };

  const saveDraft = (businessId: string, serviceId: ServiceId, payload: Record<string, unknown>) => {
    setState((prev) => {
      const currentStatuses = prev.businessServiceStatuses[businessId] ?? {
        business_discovery: 'Not applied',
        product_marketplace: 'Not applied',
        experiences_activities: 'Not applied',
        trip_packages: 'Not applied',
        rewards_offers: 'Not applied',
        seasonal_campaigns: 'Not applied',
        local_opportunities: 'Not applied',
      };
      const existingStatus: ServiceStatus = currentStatuses[serviceId] ?? 'Not applied';
      return {
        ...prev,
        drafts: {
          ...prev.drafts,
          [businessId]: {
            ...(prev.drafts[businessId] ?? {}),
            [serviceId]: payload,
          },
        },
        businessServiceStatuses: {
          ...prev.businessServiceStatuses,
          [businessId]: {
            ...currentStatuses,
            [serviceId]: existingStatus === 'Not applied' ? 'Draft' : existingStatus,
          },
        },
      };
    });
  };

  const registerBusinessProfile = (
    businessData: Omit<
      Business,
      'id' | 'ownerId' | 'rating' | 'reviewCount' | 'isDemo' | 'approvalStatus' | 'createdAt'
    >,
    existingBusinessId?: string
  ) => {
    const id = existingBusinessId || `biz-custom-${Date.now()}`;
    const safeCoords = resolveAlDhafraCoords(businessData.area, businessData.coords);
    const safeBizData = { ...businessData, coords: safeCoords };
    setState((prev) => {
      const exists = prev.businesses.find((b) => b.id === id);
      const updatedBiz: Business = exists
        ? {
            ...exists,
            ...safeBizData,
            approvalStatus: exists.approvalStatus === 'Active' ? 'Active' : 'Pending',
          }
        : {
            ...safeBizData,
            id,
            ownerId: prev.ownerAccount.id,
            rating: 5.0,
            reviewCount: 1,
            isDemo: true,
            approvalStatus: 'Pending',
            createdAt: new Date().toISOString().slice(0, 10),
          };

      const ownedIds = prev.ownerAccount.ownedBusinessIds.includes(id)
        ? prev.ownerAccount.ownedBusinessIds
        : [...prev.ownerAccount.ownedBusinessIds, id];

      const prevStatuses = prev.businessServiceStatuses[id] ?? {
        business_discovery: 'Pending',
        product_marketplace: 'Not applied',
        experiences_activities: 'Not applied',
        trip_packages: 'Not applied',
        rewards_offers: 'Not applied',
        seasonal_campaigns: 'Not applied',
        local_opportunities: 'Not applied',
      };

      return {
        ...prev,
        businesses: exists
          ? prev.businesses.map((b) => (b.id === id ? updatedBiz : b))
          : [...prev.businesses, updatedBiz],
        ownerAccount: {
          ...prev.ownerAccount,
          ownedBusinessIds: ownedIds,
          activeBusinessId: id,
        },
        businessServiceStatuses: {
          ...prev.businessServiceStatuses,
          [id]: {
            ...prevStatuses,
            business_discovery: exists && exists.approvalStatus === 'Active' ? 'Active' : 'Pending',
          },
        },
      };
    });
    return id;
  };

  const completeBusinessApproval = (businessId: string) => {
    setState((prev) => {
      const prevStatuses = prev.businessServiceStatuses[businessId] ?? {
        business_discovery: 'Active',
        product_marketplace: 'Not applied',
        experiences_activities: 'Not applied',
        trip_packages: 'Not applied',
        rewards_offers: 'Not applied',
        seasonal_campaigns: 'Not applied',
        local_opportunities: 'Not applied',
      };
      return {
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, approvalStatus: 'Active' } : b
        ),
        businessServiceStatuses: {
          ...prev.businessServiceStatuses,
          [businessId]: {
            ...prevStatuses,
            business_discovery: 'Active',
          },
        },
      };
    });
  };

  const markServiceActive = (prev: AppState, businessId: string, serviceId: ServiceId) => {
    const cur = prev.businessServiceStatuses[businessId] ?? {
      business_discovery: 'Active',
      product_marketplace: 'Not applied',
      experiences_activities: 'Not applied',
      trip_packages: 'Not applied',
      rewards_offers: 'Not applied',
      seasonal_campaigns: 'Not applied',
      local_opportunities: 'Not applied',
    };
    return {
      ...prev.businessServiceStatuses,
      [businessId]: {
        ...cur,
        [serviceId]: 'Active' as ServiceStatus,
      },
    };
  };

  const upsertProduct = (
    product: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount' | 'createdAt'>,
    existingId?: string
  ) => {
    setState((prev) => {
      const id = existingId || `prod-${Date.now()}`;
      const exists = prev.products.find((p) => p.id === id);
      const nextProd: Product = exists
        ? { ...exists, ...product }
        : {
            ...product,
            id,
            rating: 5.0,
            ratingCount: 1,
            salesCount: 0,
            createdAt: new Date().toISOString().slice(0, 10),
          };
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === id ? nextProd : p))
          : [nextProd, ...prev.products],
        businessServiceStatuses: markServiceActive(prev, product.businessId, 'product_marketplace'),
      };
    });
  };

  const toggleArchiveProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, available: !p.available } : p
      ),
    }));
  };

  const upsertExperience = (exp: Omit<Experience, 'id'>, existingId?: string) => {
    setState((prev) => {
      const id = existingId || `exp-${Date.now()}`;
      const exists = prev.experiences.find((e) => e.id === id);
      const next: Experience = { ...exp, id };
      return {
        ...prev,
        experiences: exists
          ? prev.experiences.map((e) => (e.id === id ? next : e))
          : [next, ...prev.experiences],
        businessServiceStatuses: markServiceActive(prev, exp.businessId, 'experiences_activities'),
      };
    });
  };

  const upsertTripPackage = (pkg: Omit<TripPackage, 'id'>, existingId?: string) => {
    setState((prev) => {
      const id = existingId || `pkg-${Date.now()}`;
      const exists = prev.packages.find((p) => p.id === id);
      const next: TripPackage = { ...pkg, id };
      return {
        ...prev,
        packages: exists
          ? prev.packages.map((p) => (p.id === id ? next : p))
          : [next, ...prev.packages],
        businessServiceStatuses: markServiceActive(prev, pkg.organiserBusinessId, 'trip_packages'),
      };
    });
  };

  const upsertOffer = (offer: Omit<Offer, 'id' | 'redemptionsCount'>, existingId?: string) => {
    setState((prev) => {
      const id = existingId || `offer-${Date.now()}`;
      const exists = prev.offers.find((o) => o.id === id);
      const next: Offer = exists ? { ...exists, ...offer } : { ...offer, id, redemptionsCount: 0 };
      return {
        ...prev,
        offers: exists ? prev.offers.map((o) => (o.id === id ? next : o)) : [next, ...prev.offers],
        businessServiceStatuses: markServiceActive(prev, offer.businessId, 'rewards_offers'),
      };
    });
  };

  const upsertCampaign = (campaign: Omit<SeasonalCampaign, 'id'>, existingId?: string) => {
    setState((prev) => {
      const id = existingId || `camp-${Date.now()}`;
      const exists = prev.campaigns.find((c) => c.id === id);
      const next: SeasonalCampaign = { ...campaign, id };
      return {
        ...prev,
        campaigns: exists
          ? prev.campaigns.map((c) => (c.id === id ? next : c))
          : [next, ...prev.campaigns],
        businessServiceStatuses: markServiceActive(prev, campaign.businessId, 'seasonal_campaigns'),
      };
    });
  };

  const upsertOpportunity = (opp: Omit<Opportunity, 'id'>, existingId?: string) => {
    setState((prev) => {
      const id = existingId || `opp-${Date.now()}`;
      const exists = prev.opportunities.find((o) => o.id === id);
      const next: Opportunity = { ...opp, id };
      return {
        ...prev,
        opportunities: exists
          ? prev.opportunities.map((o) => (o.id === id ? next : o))
          : [next, ...prev.opportunities],
        businessServiceStatuses: markServiceActive(prev, opp.businessId, 'local_opportunities'),
      };
    });
  };

  const updateApplicationStatus = (applicationId: string, status: ApplicationStatus) => {
    const nowMs = Date.now();
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status,
              acceptedAtMs: status === 'Accepted' ? nowMs : a.acceptedAtMs,
              withdrawnAtMs: status === 'Withdrawn' ? nowMs : a.withdrawnAtMs,
            }
          : a
      ),
    }));
  };

  return (
    <DhafraContext.Provider
      value={{
        state,
        setRole,
        setLanguage,
        setSimulatedLocation,
        updateVisitorProfile,
        resetDemoData,
        recordBusinessView,
        toggleSaveBusiness,
        recordDirectionsClick,
        updateCustomPlanDraft,
        addItinerary,
        selectItinerary,
        updateItinerary,
        deleteItinerary,
        bookPremadePackage,
        bookExperience,
        addStopToActiveTrip,
        addReview,
        addProductReview,
        customQueuedBusinessIds,
        queueBusinessForCustomTrip,
        toggleCustomQueuedBusiness,
        removeQueuedBusinessForCustomTrip,
        clearQueuedCustomTrip,
        commitCustomTripToItinerary,
        tripBundleIds,
        toggleTripBundleBusiness,
        addTripBundleBusinesses,
        clearTripBundle,
        commitTripBundleToItinerary,
        placeDemoOrder,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        checkoutCart,
        collectStamp,
        redeemOffer,
        activeOfferId,
        activeOffer,
        applyClaimedOffer,
        dismissNotification,
        updateLocalProfile,
        submitApplication,
        withdrawApplication,
        switchActiveBusiness,
        updateOwnerAccount,
        saveDraft,
        registerBusinessProfile,
        completeBusinessApproval,
        upsertProduct,
        toggleArchiveProduct,
        upsertExperience,
        upsertTripPackage,
        upsertOffer,
        upsertCampaign,
        upsertOpportunity,
        updateApplicationStatus,
      }}
    >
      {children}
    </DhafraContext.Provider>
  );
}

export function useDhafra() {
  const ctx = useContext(DhafraContext);
  if (!ctx) throw new Error('useDhafra must be used within DhafraProvider');
  return ctx;
}
