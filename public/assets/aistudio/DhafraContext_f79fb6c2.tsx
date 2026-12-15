import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppNotification,
  AppState,
  ApplicationStatus,
  Business,
  CustomPlanDraft,
  Experience,
  Itinerary,
  Language,
  LatLng,
  LocalApplication,
  LocalProfile,
  Offer,
  Opportunity,
  Product,
  SeasonalCampaign,
  ServiceId,
  ServiceStatus,
  TripPackage,
  UserRole,
} from './dhafra';
import { createInitialSeedState } from './seed';
import { recalculateTripTravelTimes } from './scheduler';

const STORAGE_KEY = 'dhafra_connect_v3';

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

  // Marketplace Orders
  placeDemoOrder: (
    product: Product,
    quantity: number,
    buyerName: string,
    deliveryMethod: string
  ) => void;

  // Rewards & Pass (RewardsService)
  collectStamp: (businessId: string, method: 'qr_demo' | 'location_demo') => { ok: boolean; message: string };
  redeemOffer: (offerId: string) => { ok: boolean; voucherCode?: string; error?: string };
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
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const seed = createInitialSeedState();
    return {
      ...seed,
      ...parsed,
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
    return createInitialSeedState();
  }
}

export function DhafraProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadPersistedState);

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
        itineraries: [itinerary, ...prev.itineraries],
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
    setState((prev) => {
      const totalAed = adults * pkg.adultPriceAed + children * pkg.childPriceAed;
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
        itineraries: [newItinerary, ...prev.itineraries],
        selectedItineraryId: newItinerary.id,
        bookings: [booking, ...prev.bookings],
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const placeDemoOrder = (
    product: Product,
    quantity: number,
    buyerName: string,
    deliveryMethod: string
  ) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === product.id);
      if (!target || quantity <= 0 || quantity > target.stock) return prev;
      const totalAed = target.priceAed * quantity;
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

  const collectStamp = (businessId: string, method: 'qr_demo' | 'location_demo') => {
    const today = new Date().toISOString().slice(0, 10);
    const alreadyToday = state.stamps.some(
      (s) => s.businessId === businessId && s.visitDate === today
    );
    if (alreadyToday) {
      return { ok: false, message: 'Stamp already collected for this business today.' };
    }
    const biz = state.businesses.find((b) => b.id === businessId);
    if (!biz) return { ok: false, message: 'Business not found.' };

    const earned = 15;
    setState((prev) => {
      if (prev.stamps.some((s) => s.businessId === businessId && s.visitDate === today)) {
        return prev;
      }
      const newStamp = {
        id: `stamp-${Date.now()}`,
        businessId: biz.id,
        businessName: biz.name,
        logoInitials: biz.logoInitials,
        logoColor: biz.logoColor,
        visitDate: today,
        pointsEarned: earned,
        method,
      };
      const tx = {
        id: `tx-${Date.now()}`,
        title: `Visit Stamp · ${biz.name}`,
        delta: earned,
        date: today,
        type: 'earned' as const,
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Stamp collected: +${earned} points`,
        message: `Checked in at ${biz.name} (${method === 'qr_demo' ? 'QR Demo' : 'Location Demo'}).`,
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
            [biz.id]: (prev.analytics.visitorCheckIns[biz.id] ?? 0) + 1,
          },
        },
      };
    });
    return { ok: true, message: `+${earned} points earned!` };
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
      const redeemed = {
        id: `red-${Date.now()}`,
        offerId: target.id,
        businessId: target.businessId,
        offerName: target.name,
        voucherCode: code,
        pointsCost: target.pointsCost,
        redeemedAt: today,
        instructions: target.instructions,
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

      const app: LocalApplication = {
        id: `app-${Date.now()}`,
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
        submittedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        applications: [app, ...prev.applications],
      };
    });
  };

  const withdrawApplication = (applicationId: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId ? { ...a, status: 'Withdrawn' } : a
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
    setState((prev) => {
      const exists = prev.businesses.find((b) => b.id === id);
      const updatedBiz: Business = exists
        ? {
            ...exists,
            ...businessData,
            approvalStatus: exists.approvalStatus === 'Active' ? 'Active' : 'Pending',
          }
        : {
            ...businessData,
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
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId ? { ...a, status } : a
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
        placeDemoOrder,
        collectStamp,
        redeemOffer,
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
