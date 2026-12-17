import type {
  AdminDriver,
  AdminEnquiry,
  AdminPackage,
  AdminSettings,
  AdminVehicle,
  CarTripLog,
} from '../types';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function sbFetch<T>(tablePath: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${tablePath}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

// ---------- Mappers ----------
const fromEnquiry = (r: Record<string, unknown>): AdminEnquiry => ({
  id: String(r.id),
  reference: String(r.reference),
  createdAt: String(r.created_at_display || ''),
  name: String(r.name || ''),
  phone: String(r.phone || ''),
  email: String(r.email || ''),
  tripType: String(r.trip_type || 'Outstation'),
  pickup: String(r.pickup || ''),
  destination: String(r.destination || ''),
  travelDate: String(r.travel_date || ''),
  vehicleName: String(r.vehicle_name || ''),
  passengers: Number(r.passengers) || 2,
  estimatedFare: r.estimated_fare != null ? Number(r.estimated_fare) : undefined,
  notes: String(r.notes || ''),
  status: (r.status as AdminEnquiry['status']) || 'New',
  assignedChauffeur: String(r.assigned_chauffeur || 'Unassigned'),
  assignedChauffeurPhone: String(r.assigned_chauffeur_phone || ''),
  vehicleReg: String(r.vehicle_reg || 'Pending'),
});

const toEnquiry = (c: Partial<AdminEnquiry>) => {
  const out: Record<string, unknown> = {};
  if ('id' in c) out.id = c.id;
  if ('reference' in c) out.reference = c.reference;
  if ('createdAt' in c) out.created_at_display = c.createdAt;
  if ('name' in c) out.name = c.name;
  if ('phone' in c) out.phone = c.phone;
  if ('email' in c) out.email = c.email;
  if ('tripType' in c) out.trip_type = c.tripType;
  if ('pickup' in c) out.pickup = c.pickup;
  if ('destination' in c) out.destination = c.destination;
  if ('travelDate' in c) out.travel_date = c.travelDate;
  if ('vehicleName' in c) out.vehicle_name = c.vehicleName;
  if ('passengers' in c) out.passengers = c.passengers;
  if ('estimatedFare' in c) out.estimated_fare = c.estimatedFare ?? null;
  if ('notes' in c) out.notes = c.notes;
  if ('status' in c) out.status = c.status;
  if ('assignedChauffeur' in c) out.assigned_chauffeur = c.assignedChauffeur;
  if ('assignedChauffeurPhone' in c) out.assigned_chauffeur_phone = c.assignedChauffeurPhone;
  if ('vehicleReg' in c) out.vehicle_reg = c.vehicleReg;
  return out;
};

const fromDriver = (r: Record<string, unknown>): AdminDriver => ({
  id: String(r.id),
  name: String(r.name),
  phone: String(r.phone),
  licenseNo: String(r.license_no),
  experienceYears: Number(r.experience_years) || 0,
  policeVerified: Boolean(r.police_verified),
  hillCertified: Boolean(r.hill_certified),
  status: (r.status as AdminDriver['status']) || 'Available',
});

const toDriver = (c: Partial<AdminDriver>) => {
  const out: Record<string, unknown> = {};
  if ('id' in c) out.id = c.id;
  if ('name' in c) out.name = c.name;
  if ('phone' in c) out.phone = c.phone;
  if ('licenseNo' in c) out.license_no = c.licenseNo;
  if ('experienceYears' in c) out.experience_years = c.experienceYears;
  if ('policeVerified' in c) out.police_verified = c.policeVerified;
  if ('hillCertified' in c) out.hill_certified = c.hillCertified;
  if ('status' in c) out.status = c.status;
  return out;
};

const fromFleet = (r: Record<string, unknown>): AdminVehicle => ({
  id: String(r.id),
  name: String(r.name),
  category: (r.category as AdminVehicle['category']) || 'SUVs & MUVs',
  regNumber: String(r.reg_number),
  assignedDriverId: r.assigned_driver_id ? String(r.assigned_driver_id) : null,
  seats: String(r.seats || ''),
  luggage: String(r.luggage || ''),
  idealFor: String(r.ideal_for || ''),
  silhouetteType: (r.silhouette_type as AdminVehicle['silhouetteType']) || 'suv',
  fuelType: String(r.fuel_type || 'Diesel'),
  odometerKm: Number(r.odometer_km) || 0,
  permitExpiry: String(r.permit_expiry || ''),
  image: String(r.image || ''),
  ratePerKm: Number(r.rate_per_km) || 0,
  localPackage8Hr: Number(r.local_package_8hr) || 0,
  localPackageLabel: String(r.local_package_label || 'Local 8 hr / 80 km'),
  driverAllowancePerDay: Number(r.driver_allowance_per_day) || 0,
  status: (r.status as AdminVehicle['status']) || 'Available',
});

const toFleet = (c: Partial<AdminVehicle>) => {
  const out: Record<string, unknown> = {};
  if ('id' in c) out.id = c.id;
  if ('name' in c) out.name = c.name;
  if ('category' in c) out.category = c.category;
  if ('regNumber' in c) out.reg_number = c.regNumber;
  if ('assignedDriverId' in c) out.assigned_driver_id = c.assignedDriverId || null;
  if ('seats' in c) out.seats = c.seats;
  if ('luggage' in c) out.luggage = c.luggage;
  if ('idealFor' in c) out.ideal_for = c.idealFor;
  if ('silhouetteType' in c) out.silhouette_type = c.silhouetteType;
  if ('fuelType' in c) out.fuel_type = c.fuelType;
  if ('odometerKm' in c) out.odometer_km = c.odometerKm;
  if ('permitExpiry' in c) out.permit_expiry = c.permitExpiry || null;
  if ('image' in c) out.image = c.image || '';
  if ('ratePerKm' in c) out.rate_per_km = c.ratePerKm;
  if ('localPackage8Hr' in c) out.local_package_8hr = c.localPackage8Hr;
  if ('localPackageLabel' in c) out.local_package_label = c.localPackageLabel || 'Local 8 hr / 80 km';
  if ('driverAllowancePerDay' in c) out.driver_allowance_per_day = c.driverAllowancePerDay;
  if ('status' in c) out.status = c.status;
  return out;
};

const fromTripLog = (r: Record<string, unknown>): CarTripLog => ({
  id: String(r.id),
  bookingRef: String(r.booking_ref),
  vehicleId: r.vehicle_id ? String(r.vehicle_id) : undefined,
  vehicleName: String(r.vehicle_name || ''),
  vehicleReg: String(r.vehicle_reg || ''),
  driverId: r.driver_id ? String(r.driver_id) : undefined,
  driverName: String(r.driver_name || ''),
  route: String(r.route || ''),
  departureDate: String(r.departure_date || ''),
  departureTime: String(r.departure_time || ''),
  startKm: Number(r.start_km) || 0,
  returnDate: String(r.return_date || ''),
  returnTime: String(r.return_time || ''),
  endKm: Number(r.end_km) || 0,
  tollAmount: Number(r.toll_amount) || 0,
  driverAllowance: Number(r.driver_allowance) || 0,
  fuelOrOtherExpense: Number(r.fuel_or_other_expense) || 0,
  totalBillAmount: Number(r.total_bill_amount) || 0,
  paymentStatus: (r.payment_status as CarTripLog['paymentStatus']) || 'Pending',
  remarks: String(r.remarks || ''),
});

const toTripLog = (c: Partial<CarTripLog>) => {
  const out: Record<string, unknown> = {};
  if ('id' in c) out.id = c.id;
  if ('bookingRef' in c) out.booking_ref = c.bookingRef;
  if ('vehicleId' in c) out.vehicle_id = c.vehicleId || null;
  if ('vehicleName' in c) out.vehicle_name = c.vehicleName;
  if ('vehicleReg' in c) out.vehicle_reg = c.vehicleReg;
  if ('driverId' in c) out.driver_id = c.driverId || null;
  if ('driverName' in c) out.driver_name = c.driverName;
  if ('route' in c) out.route = c.route;
  if ('departureDate' in c) out.departure_date = c.departureDate;
  if ('departureTime' in c) out.departure_time = c.departureTime;
  if ('startKm' in c) out.start_km = c.startKm;
  if ('returnDate' in c) out.return_date = c.returnDate;
  if ('returnTime' in c) out.return_time = c.returnTime;
  if ('endKm' in c) out.end_km = c.endKm;
  if ('tollAmount' in c) out.toll_amount = c.tollAmount;
  if ('driverAllowance' in c) out.driver_allowance = c.driverAllowance;
  if ('fuelOrOtherExpense' in c) out.fuel_or_other_expense = c.fuelOrOtherExpense;
  if ('totalBillAmount' in c) out.total_bill_amount = c.totalBillAmount;
  if ('paymentStatus' in c) out.payment_status = c.paymentStatus;
  if ('remarks' in c) out.remarks = c.remarks;
  return out;
};

const fromPackage = (r: Record<string, unknown>): AdminPackage => ({
  id: String(r.id),
  title: String(r.title || ''),
  region: String(r.region || ''),
  category: (r.category as AdminPackage['category']) || 'Heritage',
  duration: String(r.duration || ''),
  startingPrice: Number(r.starting_price) || 0,
  vehicleClass: String(r.vehicle_class || ''),
  summary: String(r.summary || ''),
  image: String(r.image || ''),
  routeStops: Array.isArray(r.route_stops) ? (r.route_stops as string[]) : [],
  active: Boolean(r.active),
});

const toPackage = (c: Partial<AdminPackage>) => {
  const out: Record<string, unknown> = {};
  if ('id' in c) out.id = c.id;
  if ('title' in c) out.title = c.title;
  if ('region' in c) out.region = c.region;
  if ('category' in c) out.category = c.category;
  if ('duration' in c) out.duration = c.duration;
  if ('startingPrice' in c) out.starting_price = c.startingPrice;
  if ('vehicleClass' in c) out.vehicle_class = c.vehicleClass ?? '';
  if ('summary' in c) out.summary = c.summary;
  if ('image' in c) out.image = c.image || '';
  if ('routeStops' in c) out.route_stops = c.routeStops;
  if ('active' in c) out.active = c.active;
  return out;
};

// ---------- CRUD API ----------
export const db = {
  // Enquiries
  listEnquiries: async () =>
    (await sbFetch<Array<Record<string, unknown>>>('enquiries?select=*&order=created_at.desc')).map(
      fromEnquiry
    ),
  createEnquiry: async (item: AdminEnquiry) =>
    sbFetch('enquiries', { method: 'POST', body: JSON.stringify(toEnquiry(item)) }),
  updateEnquiry: async (id: string, patch: Partial<AdminEnquiry>) =>
    sbFetch(`enquiries?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(toEnquiry(patch)),
    }),
  deleteEnquiry: async (id: string) =>
    sbFetch(`enquiries?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Drivers
  listDrivers: async () =>
    (await sbFetch<Array<Record<string, unknown>>>('drivers?select=*&order=name.asc')).map(
      fromDriver
    ),
  createDriver: async (item: AdminDriver) =>
    sbFetch('drivers', { method: 'POST', body: JSON.stringify(toDriver(item)) }),
  updateDriver: async (id: string, patch: Partial<AdminDriver>) =>
    sbFetch(`drivers?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(toDriver(patch)),
    }),
  deleteDriver: async (id: string) =>
    sbFetch(`drivers?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Fleet
  listFleet: async () =>
    (
      await sbFetch<Array<Record<string, unknown>>>(
        'fleet_vehicles?select=*&order=category.asc,name.asc'
      )
    ).map(fromFleet),
  createVehicle: async (item: AdminVehicle) =>
    sbFetch('fleet_vehicles', { method: 'POST', body: JSON.stringify(toFleet(item)) }),
  updateVehicle: async (id: string, patch: Partial<AdminVehicle>) =>
    sbFetch(`fleet_vehicles?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(toFleet(patch)),
    }),
  deleteVehicle: async (id: string) =>
    sbFetch(`fleet_vehicles?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Trip Logs
  listTripLogs: async () =>
    (
      await sbFetch<Array<Record<string, unknown>>>(
        'car_trip_logs?select=*&order=departure_date.desc'
      )
    ).map(fromTripLog),
  createTripLog: async (item: CarTripLog) =>
    sbFetch('car_trip_logs', { method: 'POST', body: JSON.stringify(toTripLog(item)) }),
  updateTripLog: async (id: string, patch: Partial<CarTripLog>) =>
    sbFetch(`car_trip_logs?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(toTripLog(patch)),
    }),
  deleteTripLog: async (id: string) =>
    sbFetch(`car_trip_logs?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Packages
  listPackages: async () => {
    const rows = (
      await sbFetch<Array<Record<string, unknown>>>('tour_packages?select=*')
    ).map(fromPackage);
    return rows.sort((a, b) => {
      const aTs = /^pkg-(\d+)$/.exec(a.id)?.[1];
      const bTs = /^pkg-(\d+)$/.exec(b.id)?.[1];
      if (aTs && bTs) return Number(bTs) - Number(aTs);
      if (aTs) return -1;
      if (bTs) return 1;
      return a.startingPrice - b.startingPrice;
    });
  },
  createPackage: async (item: AdminPackage) =>
    sbFetch('tour_packages', { method: 'POST', body: JSON.stringify(toPackage(item)) }),
  updatePackage: async (id: string, patch: Partial<AdminPackage>) =>
    sbFetch(`tour_packages?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(toPackage(patch)),
    }),
  deletePackage: async (id: string) =>
    sbFetch(`tour_packages?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Settings
  getSettings: async (): Promise<AdminSettings | null> => {
    const rows = await sbFetch<Array<Record<string, unknown>>>('dispatch_settings?id=eq.1&select=*');
    const r = rows && rows[0];
    if (!r) return null;
    return {
      dispatchPhone: String(r.dispatch_phone || ''),
      dispatchEmail: String(r.dispatch_email || ''),
      jaipurOffice: String(r.jaipur_office || ''),
      delhiOffice: String(r.delhi_office || ''),
      minOutstationKmPerDay: Number(r.min_outstation_km_per_day) || 250,
      bookingAdvancePercent: Number(r.booking_advance_percent) || 20,
      airportWaitBufferMin: Number(r.airport_wait_buffer_min) || 45,
      freeCancellationHours: Number(r.free_cancellation_hours) || 24,
      defaultOutstationKm: Number(r.default_outstation_km) || 280,
      airportTransferPercent: Number(r.airport_transfer_percent) || 58,
      tourPackageKm: Number(r.tour_package_km) || 750,
      tourPackageDays: Number(r.tour_package_days) || 3,
      siteContent:
        r.site_content && typeof r.site_content === 'object'
          ? (r.site_content as AdminSettings['siteContent'])
          : {},
    };
  },
  saveSettings: async (s: AdminSettings) =>
    sbFetch('dispatch_settings?id=eq.1', {
      method: 'PATCH',
      body: JSON.stringify({
        dispatch_phone: s.dispatchPhone,
        dispatch_email: s.dispatchEmail,
        jaipur_office: s.jaipurOffice,
        delhi_office: s.delhiOffice,
        min_outstation_km_per_day: s.minOutstationKmPerDay,
        booking_advance_percent: s.bookingAdvancePercent,
        airport_wait_buffer_min: s.airportWaitBufferMin,
        free_cancellation_hours: s.freeCancellationHours,
        default_outstation_km: s.defaultOutstationKm,
        airport_transfer_percent: s.airportTransferPercent,
        tour_package_km: s.tourPackageKm,
        tour_package_days: s.tourPackageDays,
        site_content: s.siteContent || {},
      }),
    }),
};
