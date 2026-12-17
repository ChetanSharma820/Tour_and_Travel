export type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'tripLogs'
  | 'drivers'
  | 'fleet'
  | 'packages'
  | 'siteContent'
  | 'settings';

export type EnquiryStatus = 'New' | 'Quoted' | 'Confirmed' | 'Cancelled';

export type VehicleStatus = 'Available' | 'On Trip' | 'Maintenance';

export type DriverStatus = 'Available' | 'On Duty' | 'On Leave';

export type TripPaymentStatus = 'Pending' | 'Partial' | 'Paid';

export interface AdminEnquiry {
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
  status: EnquiryStatus;
  assignedChauffeur: string;
  assignedChauffeurPhone: string;
  vehicleReg: string;
}

export interface AdminDriver {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  experienceYears: number;
  policeVerified: boolean;
  hillCertified: boolean;
  status: DriverStatus;
}

export interface AdminVehicle {
  id: string;
  name: string;
  category: 'Sedans' | 'SUVs & MUVs' | 'Tempo Travellers' | 'Coaches';
  regNumber: string;
  assignedDriverId: string | null;
  seats: string;
  luggage: string;
  idealFor: string;
  silhouetteType: 'sedan' | 'suv' | 'van' | 'coach';
  fuelType: string;
  odometerKm: number;
  permitExpiry: string;
  image?: string;
  ratePerKm: number;
  localPackage8Hr: number;
  localPackageLabel?: string;
  driverAllowancePerDay: number;
  status: VehicleStatus;
}

export interface CarTripLog {
  id: string;
  bookingRef: string;
  vehicleId?: string;
  vehicleName: string;
  vehicleReg: string;
  driverId?: string;
  driverName: string;
  route: string;
  departureDate: string;
  departureTime: string;
  startKm: number;
  returnDate: string;
  returnTime: string;
  endKm: number;
  tollAmount: number;
  driverAllowance: number;
  fuelOrOtherExpense: number;
  totalBillAmount: number;
  paymentStatus: TripPaymentStatus;
  remarks: string;
}

export interface AdminPackage {
  id: string;
  title: string;
  region: string;
  category: 'Heritage' | 'Mountains' | 'Pilgrimage' | 'Weekend';
  duration: string;
  startingPrice: number;
  vehicleClass: string;
  summary: string;
  image?: string;
  routeStops: string[];
  active: boolean;
}

export interface ServiceCardContent {
  number: string;
  id: string;
  title: string;
  description: string;
  deliverable: string;
  tripType?: 'Outstation' | 'Airport Transfer' | 'Local Sightseeing' | 'Tour Package';
  spanWide?: boolean;
}

export interface SiteStatItem {
  value: string;
  label: string;
}

export interface SiteTestimonialItem {
  id: string;
  quote: string;
  name: string;
}

export interface SiteFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SitePopularRoute {
  label: string;
  pickup: string;
  destination: string;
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
  stats: SiteStatItem[];
  testimonials: SiteTestimonialItem[];
  contactEyebrow: string;
  contactTitle: string;
  contactFormTitle: string;
  contactFormDescription: string;
  faqs: SiteFaqItem[];
  footerDescription: string;
  footerHoursText: string;
  popularRoutes: SitePopularRoute[];
}

export interface AdminSettings {
  dispatchPhone: string;
  dispatchEmail: string;
  jaipurOffice: string;
  delhiOffice: string;
  minOutstationKmPerDay: number;
  bookingAdvancePercent: number;
  airportWaitBufferMin: number;
  freeCancellationHours: number;
  defaultOutstationKm: number;
  airportTransferPercent: number;
  tourPackageKm: number;
  tourPackageDays: number;
  siteContent?: Partial<SiteContent>;
}
