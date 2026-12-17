export type TripType =
  | 'Outstation'
  | 'Airport Transfer'
  | 'Local Sightseeing'
  | 'Tour Package';

export type PackageCategory =
  | 'All'
  | 'Heritage'
  | 'Mountains'
  | 'Pilgrimage'
  | 'Weekend';

export type FleetCategory =
  | 'All'
  | 'Sedans'
  | 'SUVs & MUVs'
  | 'Tempo Travellers'
  | 'Coaches';

export type VehicleSilhouetteType = 'sedan' | 'suv' | 'van' | 'coach';

export interface ServiceItem {
  number: string;
  id: string;
  title: string;
  tripType: TripType;
  description: string;
  deliverable: string;
  spanWide?: boolean;
}

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
}

export interface TourPackage {
  id: string;
  title: string;
  region: string;
  category: Exclude<PackageCategory, 'All'>;
  duration: string;
  nights: number;
  days: number;
  startingPrice: number;
  vehicleClass: string;
  routeStops: string[];
  image?: string;
  imageAlt: string;
  summary: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
}

export interface FleetVehicle {
  id: string;
  name: string;
  category: Exclude<FleetCategory, 'All'>;
  seats: string;
  luggage: string;
  ratePerKm: number;
  localPackage8Hr: number;
  localPackageLabel?: string;
  driverAllowancePerDay: number;
  idealFor: string;
  features: string[];
  featured?: boolean;
  silhouetteType: VehicleSilhouetteType;
  image?: string;
}

export interface RouteDistanceInfo {
  distanceKm: number;
  durationHrs: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  tripTaken: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PopularRoute {
  label: string;
  pickup: string;
  destination: string;
}

export interface BookingDraft {
  tripType: TripType;
  pickup: string;
  destination: string;
  travelDate: string;
  vehicleName: string;
  estimatedFare?: number;
  notes?: string;
}

export interface SavedEnquiry {
  id: string;
  reference: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  tripType: string;
  pickup: string;
  destination: string;
  travelDate: string;
  vehicleName: string;
  passengers: number;
  estimatedFare?: number;
  notes: string;
}

export interface ServiceCardContent {
  number: string;
  id: string;
  title: string;
  description: string;
  deliverable: string;
  tripType?: TripType;
  spanWide?: boolean;
}

export interface SiteTheme {
  presetId: string;
  accentColor: string;
  accentHover: string;
  accentText: string;
  accentSoft: string;
  accentBorder: string;
  pageBg: string;
  darkBg: string;
}

export interface SiteContent {
  theme?: SiteTheme;
  brandName: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroRoutesTag: string;
  heroImage: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesDescription: string;
  serviceCards: ServiceCardContent[];
  packagesEyebrow: string;
  packagesTitle: string;
  fleetEyebrow: string;
  fleetTitle: string;
  fleetDescription: string;
  fleetImage: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutPara1: string;
  aboutPara2: string;
  stats: StatItem[];
  testimonials: Array<{ id: string; quote: string; name: string }>;
  contactEyebrow: string;
  contactTitle: string;
  contactFormTitle: string;
  contactFormDescription: string;
  faqs: FaqItem[];
  footerDescription: string;
  footerHoursText: string;
  popularRoutes: PopularRoute[];
}

export interface ContactInfo {
  dispatchPhone: string;
  dispatchEmail: string;
  jaipurOffice: string;
  delhiOffice: string;
}

export interface FareRules {
  minOutstationKmPerDay: number;
  defaultOutstationKm: number;
  airportTransferPercent: number;
  tourPackageKm: number;
  tourPackageDays: number;
  airportWaitBufferMin: number;
}
