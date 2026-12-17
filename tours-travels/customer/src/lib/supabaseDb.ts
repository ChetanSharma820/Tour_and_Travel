import type { ContactInfo, FareRules, FleetVehicle, SavedEnquiry, SiteContent, TourPackage } from '../types';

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
    throw new Error(`Supabase error (${res.status})`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function fetchActivePackagesFromDb(): Promise<Array<Partial<TourPackage> & { active?: boolean }>> {
  const rows = await sbFetch<Array<Record<string, unknown>>>(
    'tour_packages?select=*&active=eq.true'
  );
  const mapped = (rows || []).map((r) => ({
    id: String(r.id || ''),
    title: String(r.title || ''),
    region: String(r.region || ''),
    category: (r.category as TourPackage['category']) || 'Heritage',
    duration: String(r.duration || ''),
    startingPrice: Number(r.starting_price) || 0,
    vehicleClass: String(r.vehicle_class || ''),
    summary: String(r.summary || ''),
    image: r.image ? String(r.image) : undefined,
    routeStops: Array.isArray(r.route_stops) ? (r.route_stops as string[]) : [],
    active: Boolean(r.active),
  }));

  // Show newly created packages (pkg-<timestamp>) first, newest on top
  return mapped.sort((a, b) => {
    const aTs = /^pkg-(\d+)$/.exec(a.id)?.[1];
    const bTs = /^pkg-(\d+)$/.exec(b.id)?.[1];
    if (aTs && bTs) return Number(bTs) - Number(aTs);
    if (aTs) return -1;
    if (bTs) return 1;
    return a.startingPrice - b.startingPrice;
  });
}

export async function fetchFleetFromDb(): Promise<Array<Partial<FleetVehicle>>> {
  const rows = await sbFetch<Array<Record<string, unknown>>>(
    'fleet_vehicles?select=*&order=category.asc,name.asc'
  );
  return (rows || []).map((r) => ({
    id: String(r.id || ''),
    name: String(r.name || ''),
    category: (r.category as FleetVehicle['category']) || 'SUVs & MUVs',
    seats: String(r.seats || ''),
    luggage: String(r.luggage || ''),
    ratePerKm: Number(r.rate_per_km) || 0,
    localPackage8Hr: Number(r.local_package_8hr) || 0,
    localPackageLabel: String(r.local_package_label || 'Local 8 hr / 80 km'),
    driverAllowancePerDay: Number(r.driver_allowance_per_day) || 0,
    idealFor: String(r.ideal_for || ''),
    silhouetteType: (r.silhouette_type as FleetVehicle['silhouetteType']) || 'suv',
    image: r.image ? String(r.image) : undefined,
  }));
}

export async function fetchSiteSettingsFromDb(): Promise<{
  fareRules: FareRules;
  siteContent: Partial<SiteContent>;
  contactInfo: ContactInfo;
} | null> {
  const rows = await sbFetch<Array<Record<string, unknown>>>('dispatch_settings?id=eq.1&select=*');
  const r = rows && rows[0];
  if (!r) return null;
  return {
    fareRules: {
      minOutstationKmPerDay: Number(r.min_outstation_km_per_day) || 250,
      defaultOutstationKm: Number(r.default_outstation_km) || 280,
      airportTransferPercent: Number(r.airport_transfer_percent) || 58,
      tourPackageKm: Number(r.tour_package_km) || 750,
      tourPackageDays: Number(r.tour_package_days) || 3,
      airportWaitBufferMin: Number(r.airport_wait_buffer_min) || 45,
    },
    siteContent:
      r.site_content && typeof r.site_content === 'object'
        ? (r.site_content as Partial<SiteContent>)
        : {},
    contactInfo: {
      dispatchPhone: String(r.dispatch_phone || ''),
      dispatchEmail: String(r.dispatch_email || ''),
      jaipurOffice: String(r.jaipur_office || ''),
      delhiOffice: String(r.delhi_office || ''),
    },
  };
}

export async function fetchFareRulesFromDb(): Promise<FareRules | null> {
  const rows = await sbFetch<Array<Record<string, unknown>>>('dispatch_settings?id=eq.1&select=*');
  const r = rows && rows[0];
  if (!r) return null;
  return {
    minOutstationKmPerDay: Number(r.min_outstation_km_per_day) || 250,
    defaultOutstationKm: Number(r.default_outstation_km) || 280,
    airportTransferPercent: Number(r.airport_transfer_percent) || 58,
    tourPackageKm: Number(r.tour_package_km) || 750,
    tourPackageDays: Number(r.tour_package_days) || 3,
    airportWaitBufferMin: Number(r.airport_wait_buffer_min) || 45,
  };
}

export async function insertEnquiryToDb(enquiry: SavedEnquiry): Promise<void> {
  await sbFetch('enquiries', {
    method: 'POST',
    body: JSON.stringify({
      id: enquiry.id,
      reference: enquiry.reference,
      created_at_display: enquiry.createdAt,
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email || '',
      trip_type: enquiry.tripType,
      pickup: enquiry.pickup,
      destination: enquiry.destination,
      travel_date: enquiry.travelDate,
      vehicle_name: enquiry.vehicleName,
      passengers: enquiry.passengers,
      estimated_fare: enquiry.estimatedFare ?? null,
      notes: enquiry.notes || '',
      status: 'New',
      assigned_chauffeur: 'Unassigned',
      assigned_chauffeur_phone: '',
      vehicle_reg: 'Pending',
    }),
  });
}
