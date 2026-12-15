export type UserRole = 'visitor' | 'local' | 'business';

export type Language = 'en' | 'ar';

export interface LatLng {
  lat: number;
  lng: number;
}

export type BusinessCategory =
  | 'Seasonal Highlights'
  | 'Hidden Gems'
  | 'Food & Dining'
  | 'Arts & Crafts'
  | 'Heritage & Culture'
  | 'Shopping & Retail'
  | 'Farms & Local Produce'
  | 'Wellness & Leisure'
  | 'Tours & Guides'
  | 'Nature & Outdoors'
  | 'Family & Recreation'
  | 'Accommodation'
  | 'Events & Seasonal Experiences'
  | 'Transport';

export type OfferCategory =
  | 'Food & Dining'
  | 'Shopping & Products'
  | 'Experiences'
  | 'Tours & Guides'
  | 'Transport'
  | 'Accommodation'
  | 'Seasonal Offers';

export type OpportunityCategory =
  | 'Retail & Customer Service'
  | 'Hospitality & Food'
  | 'Events & Tourism'
  | 'Agriculture'
  | 'Creative & Media'
  | 'Digital & Technology'
  | 'Training & Internships';

export type ServiceId =
  | 'business_discovery'
  | 'product_marketplace'
  | 'experiences_activities'
  | 'trip_packages'
  | 'rewards_offers'
  | 'seasonal_campaigns'
  | 'local_opportunities';

export type ServiceStatus = 'Not applied' | 'Draft' | 'Pending' | 'Active';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn';

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  category: BusinessCategory;
  categories: BusinessCategory[];
  area: string;
  address: string;
  coords: LatLng;
  shortDescription: string;
  fullDescription: string;
  story?: string;
  bannerUrl: string;
  logoColor: string;
  logoInitials: string;
  gallery: string[];
  operatingHours: string;
  openHour: number;
  closeHour: number;
  phone: string;
  email: string;
  website?: string;
  tags: string[];
  priceTier: 'Budget' | 'Mid-range' | 'Premium';
  bookingRequired: boolean;
  bookingUrl?: string;
  isHiddenGem?: boolean;
  rating: number;
  reviewCount: number;
  isDemo: boolean;
  approvalStatus: 'Pending' | 'Active';
  createdAt: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  category: string;
  description: string;
  specifications?: ProductSpecification[];
  details?: string[];
  ratingBreakdown?: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews?: ProductReview[];
  priceAed: number;
  imageUrl: string;
  stock: number;
  deliveryOptions?: string[];
  collectionOptions?: string[];
  available: boolean;
  rating: number;
  ratingCount: number;
  salesCount: number;
  createdAt: string;
}

export interface ExperienceOption {
  id: string;
  name: string;
  durationMinutes: number;
  priceAed: number;
}

export interface Experience {
  id: string;
  businessId: string;
  name: string;
  category: BusinessCategory;
  description: string;
  location: string;
  priceAed: number;
  durationMinutes: number;
  availableDates: string;
  openingTimes: string;
  bookingRequired: boolean;
  options: ExperienceOption[];
  status: 'Active' | 'Paused';
}

export interface TripPackageStop {
  day: number;
  time: string;
  businessId: string;
  activity: string;
  durationMinutes: number;
}

export interface TripPackage {
  id: string;
  organiserBusinessId: string;
  name: string;
  description: string;
  coverImage: string;
  durationDays: number;
  participatingBusinessIds: string[];
  schedule: TripPackageStop[];
  transport: string;
  pickupLocation: string;
  returnLocation: string;
  meals: string;
  activities: string[];
  adultPriceAed: number;
  childPriceAed: number;
  childAgeRange: string;
  availableDates: string[];
  capacity: number;
  status: 'Active' | 'Paused';
}

export interface ItineraryStop {
  id: string;
  day: number;
  startTime: string;
  businessId: string;
  activityName: string;
  durationMinutes: number;
  travelMinutes: number;
  bookingRequired: boolean;
  bookingConfirmed: boolean;
  bookingUrl?: string;
}

export interface Itinerary {
  id: string;
  title: string;
  type: 'custom' | 'premade';
  packageId?: string;
  startDate: string;
  endDate: string;
  days: number;
  adults: number;
  children: number;
  startingTown: string;
  startingCoords: LatLng;
  transportMode: 'own_car' | 'taxi' | 'bus' | 'needed' | 'other';
  stops: ItineraryStop[];
  createdAt: string;
}

export interface CustomPlanDraft {
  interests: BusinessCategory[];
  startDate: string;
  endDate: string;
  days: number;
  adults: number;
  children: number;
  startingTown: string;
  transportMode: 'own_car' | 'taxi' | 'bus' | 'needed' | 'other';
  budget: 'Budget' | 'Mid-range' | 'Premium';
  pace: 'Relaxed' | 'Balanced' | 'Packed';
  mealPreference: string;
}

export interface Offer {
  id: string;
  businessId: string;
  name: string;
  description: string;
  category: OfferCategory;
  offerType?: 'product' | 'booking';
  targetProductId?: string;
  targetPackageId?: string;
  discountPercent?: number;
  discountAmountAed?: number;
  pointsCost: number;
  expiryDate: string;
  quantityRemaining: number;
  instructions: string;
  imageUrl?: string;
  status: 'Active' | 'Paused';
  redemptionsCount: number;
}

export interface RedeemedOffer {
  id: string;
  offerId: string;
  businessId: string;
  offerName: string;
  voucherCode: string;
  pointsCost: number;
  redeemedAt: string;
  instructions: string;
  offerType?: 'product' | 'booking';
  targetProductId?: string;
  targetPackageId?: string;
  discountPercent?: number;
  discountAmountAed?: number;
}

export type StampIconType =
  | 'fort'
  | 'palm'
  | 'dune'
  | 'kayak'
  | 'pearl'
  | 'dallah'
  | 'pottery'
  | 'lantern'
  | 'falcon'
  | 'camel'
  | 'watchtower'
  | 'honey'
  | 'coffee'
  | 'sadu'
  | 'fossil'
  | 'spa'
  | 'compass'
  | 'solar'
  | 'spice'
  | 'boat'
  | 'island';

export interface StampDefinition {
  id: string;
  title: string;
  titleAr: string;
  area: string;
  requirementText: string;
  requirementTextAr: string;
  pointsReward: number;
  iconType: StampIconType;
  accentColor: string;
  businessId?: string;
}

export interface Stamp {
  id: string;
  stampDefId?: string;
  businessId: string;
  businessName: string;
  logoInitials: string;
  logoColor: string;
  visitDate: string;
  pointsEarned: number;
  method: 'qr_demo' | 'location_demo';
}

export interface PointTransaction {
  id: string;
  title: string;
  delta: number;
  date: string;
  type: 'earned' | 'redeemed';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  pointsDelta?: number;
  createdAt: string;
  read: boolean;
}

export interface Review {
  id: string;
  businessId: string;
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
}

export interface SeasonalCampaign {
  id: string;
  businessId: string;
  name: string;
  description: string;
  season: string;
  bannerUrl: string;
  startDate: string;
  endDate: string;
  participatingIds: string[];
  locations: string[];
  promoDetails: string;
  status: 'Active' | 'Paused';
}

export interface Opportunity {
  id: string;
  businessId: string;
  roleTitle: string;
  category: OpportunityCategory;
  description: string;
  responsibilities: string[];
  skillsRequired: string[];
  experienceLevel: 'No experience needed' | 'Beginner' | 'Intermediate';
  minimumAge: number;
  youthFriendly: boolean;
  paymentAmountAed: number;
  paymentBasis: 'Per shift' | 'Per hour' | 'Per day' | 'Unpaid training';
  isPaid: boolean;
  workingDays: string[];
  dailyHours: number;
  shiftStart: string;
  shiftEnd: string;
  duration: string;
  location: string;
  coords: LatLng;
  workMode: 'In-person' | 'Remote' | 'Hybrid';
  positions: number;
  deadline: string;
  opportunityType: string;
  status: 'Active' | 'Paused';
}

export interface LocalProfile {
  id: string;
  displayName: string;
  ageBand: '16-17' | '18-24' | '25-34' | '35+';
  email: string;
  phone: string;
  residentialArea: string;
  educationLevel: string;
  skills: string[];
  portfolioNote: string;
}

export interface LocalApplication {
  id: string;
  opportunityId: string;
  businessId: string;
  applicantId: string;
  applicantName: string;
  applicantAgeBand: LocalProfile['ageBand'];
  applicantEmail: string;
  applicantPhone: string;
  applicantArea: string;
  introduction: string;
  skillsSummary: string;
  status: ApplicationStatus;
  submittedAt: string;
  submittedAtMs?: number;
  acceptedAtMs?: number;
  withdrawnAtMs?: number;
}

export interface Order {
  id: string;
  productId: string;
  businessId: string;
  productName: string;
  quantity: number;
  totalAed: number;
  buyerName: string;
  deliveryMethod: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  deliveryMethod: string;
}

export interface Booking {
  id: string;
  businessId: string;
  itemType: 'experience' | 'package';
  itemId: string;
  itemName: string;
  adults: number;
  children: number;
  totalAed: number;
  date: string;
  createdAt: string;
}

export interface OwnerAccount {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  ownedBusinessIds: string[];
  activeBusinessId: string;
  notificationsEnabled: boolean;
}

export interface AppState {
  activeRole: UserRole | null;
  language: Language;
  simulatedUserLocation: LatLng | null;
  visitorProfile: {
    name: string;
    email: string;
    homeCity: string;
  };
  savedBusinessIds: string[];
  businesses: Business[];
  products: Product[];
  experiences: Experience[];
  packages: TripPackage[];
  itineraries: Itinerary[];
  selectedItineraryId: string | null;
  customPlanDraft: CustomPlanDraft;
  offers: Offer[];
  redeemedOffers: RedeemedOffer[];
  stamps: Stamp[];
  pointsBalance: number;
  pointTransactions: PointTransaction[];
  notifications: AppNotification[];
  reviews: Review[];
  campaigns: SeasonalCampaign[];
  opportunities: Opportunity[];
  localProfile: LocalProfile;
  applications: LocalApplication[];
  orders: Order[];
  cart: CartItem[];
  bookings: Booking[];
  ownerAccount: OwnerAccount;
  businessServiceStatuses: Record<string, Record<ServiceId, ServiceStatus>>;
  drafts: Record<string, Partial<Record<ServiceId, Record<string, unknown>>>>;
  analytics: {
    profileViews: Record<string, number>;
    businessSaves: Record<string, number>;
    searchAppearances: Record<string, number>;
    directionsClicks: Record<string, number>;
    itineraryAdditions: Record<string, number>;
    visitorCheckIns: Record<string, number>;
  };
}
