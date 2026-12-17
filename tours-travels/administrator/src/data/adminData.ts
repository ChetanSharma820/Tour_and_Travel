import type {
  AdminDriver,
  AdminEnquiry,
  AdminPackage,
  AdminSettings,
  AdminVehicle,
  CarTripLog,
  SiteContent,
} from '../types';

export const INITIAL_ENQUIRIES: AdminEnquiry[] = [
  {
    id: 'enq-1',
    reference: 'ST-482910',
    createdAt: '10 Dec 2026',
    name: 'Anirudh Kulkarni',
    phone: '+91 98201 55432',
    email: 'anirudh.k@finedge.in',
    tripType: 'Tour Package',
    pickup: 'Jaipur',
    destination: 'Royal Rajasthan Heritage Circuit',
    travelDate: '2026-12-14',
    vehicleName: 'Toyota Innova Crysta',
    passengers: 4,
    estimatedFare: 37000,
    notes: 'Senior-friendly pace, 4-star heritage stays requested.',
    status: 'Confirmed',
    assignedChauffeur: 'Devendra Singh',
    assignedChauffeurPhone: '+91 98291 10021',
    vehicleReg: 'RJ-14-TD-4821',
  },
];

export const INITIAL_DRIVERS: AdminDriver[] = [
  {
    id: 'drv-1',
    name: 'Devendra Singh',
    phone: '+91 98291 10021',
    licenseNo: 'RJ14-20160048291',
    experienceYears: 10,
    policeVerified: true,
    hillCertified: true,
    status: 'On Duty',
  },
  {
    id: 'drv-2',
    name: 'Vikram Shekhawat',
    phone: '+91 98291 10045',
    licenseNo: 'RJ14-20180091234',
    experienceYears: 8,
    policeVerified: true,
    hillCertified: false,
    status: 'Available',
  },
];

export const INITIAL_FLEET: AdminVehicle[] = [
  {
    id: 'innova-crysta',
    name: 'Toyota Innova Crysta',
    category: 'SUVs & MUVs',
    regNumber: 'RJ-14-TD-4821',
    assignedDriverId: 'drv-1',
    seats: '6+1 / 7+1 Passengers',
    luggage: '4 Large + 2 Cabin Bags',
    idealFor: 'Family outstation tours, senior citizens & executive highway travel',
    silhouetteType: 'suv',
    fuelType: 'Diesel',
    odometerKm: 64280,
    permitExpiry: '2027-08-15',
    ratePerKm: 19,
    localPackage8Hr: 3200,
    driverAllowancePerDay: 400,
    status: 'On Trip',
  },
];

export const INITIAL_TRIP_LOGS: CarTripLog[] = [
  {
    id: 'log-1',
    bookingRef: 'ST-482105',
    vehicleId: 'innova-crysta',
    vehicleName: 'Toyota Innova Crysta',
    vehicleReg: 'RJ-14-TD-4821',
    driverId: 'drv-1',
    driverName: 'Devendra Singh',
    route: 'Jaipur → Agra → Jaipur',
    departureDate: '2026-12-08',
    departureTime: '06:30',
    startKm: 63770,
    returnDate: '2026-12-09',
    returnTime: '21:15',
    endKm: 64280,
    tollAmount: 1180,
    driverAllowance: 800,
    fuelOrOtherExpense: 3200,
    totalBillAmount: 11670,
    paymentStatus: 'Paid',
    remarks: 'FASTag tolls verified; customer paid via UPI.',
  },
];

export const INITIAL_PACKAGES: AdminPackage[] = [
  {
    id: 'royal-rajasthan-circuit',
    title: 'Royal Rajasthan Heritage Circuit',
    region: 'Jaipur · Jodhpur · Udaipur',
    category: 'Heritage',
    duration: '6 Days / 5 Nights',
    startingPrice: 18500,
    vehicleClass: 'Private AC Innova Crysta',
    summary:
      'Explore Rajputana hill forts, lakeside havelis, and artisanal bazaars at an unhurried family pace with an experienced Rajasthan highway chauffeur.',
    routeStops: ['Jaipur', 'Pushkar', 'Jodhpur', 'Udaipur'],
    active: true,
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroEyebrow: 'Pan-India Commercial Permit · Jaipur & Delhi NCR Dispatch',
  heroTitle: 'Chauffeur-driven road journeys across India, planned without friction.',
  heroDescription:
    'Reliable outstation sedans, Toyota Innova Crystas, Force Urbanias, and tailor-made holiday circuits backed by verified highway chauffeurs and upfront per-kilometre tariffs.',
  servicesTitle: 'Four travel services built around punctual dispatch and honest billing.',
  servicesDescription:
    'Whether booking a single airport pickup or a 10-day family circuit, one coordinator handles your itinerary end-to-end.',
  serviceCards: [
    {
      number: '01.',
      id: 'outstation',
      title: 'Outstation Chauffeur Drives',
      description:
        'Intercity round-trips and one-way highway drops across Rajasthan, Delhi NCR, Uttar Pradesh, Himachal, and Gujarat with uniformed commercial chauffeurs and upfront per-kilometre billing.',
      deliverable: 'GPS-tracked AC fleet · Transparent km logs · Zero hidden night-halt surprises',
    },
    {
      number: '02.',
      id: 'airport',
      title: '24/7 Airport & Rail Transfers',
      description:
        'Flight-tracked terminal pickups and timely drops at IGI Delhi, Jaipur International, Udaipur, and Agra with complimentary 45-minute buffer waiting on flight delays.',
      deliverable: 'Fixed terminal fare · Name-placard meet & greet · 24/7 dispatch desk',
    },
    {
      number: '03.',
      id: 'local',
      title: 'Local Sightseeing & Wedding Convoys',
      description:
        'Flexible 8-hour/80-km and 12-hour/120-km city charters for family sightseeing, corporate delegations, and coordinated destination wedding guest transport.',
      deliverable: 'Dedicated fleet coordinator · Clean floral-ready cars · Multi-car dispatch',
    },
    {
      number: '04.',
      id: 'packages',
      title: 'Custom India Holiday Packages',
      description:
        'End-to-end family vacations, heritage circuits, and spiritual yatras bundling private AC transport, vetted heritage stays, breakfast plans, and local licensed guides.',
      deliverable: 'Tailored day-by-day itineraries · Verified 3★ to 5★ stays · Single point of contact',
    },
  ],
  packagesTitle: 'Curated India itineraries with private AC vehicles.',
  fleetTitle: 'Sanitized AC vehicles for every group size, from solo sedans to 45-seater coaches.',
  fleetDescription:
    'Every vehicle in our garage undergoes pre-trip brake, tyre, and AC checks before reporting. Odometer readings are shared transparently at your doorstep pickup.',
  aboutTitle: 'Built on family-run reliability since 2025.',
  aboutPara1:
    'Started with three commercial sedans in Jaipur, Tours & Travels now coordinates private road journeys, corporate delegations, and wedding logistics across Rajasthan, Delhi NCR, Uttar Pradesh, and the Himachal corridor.',
  aboutPara2:
    'Unlike aggregator apps that reassign drivers last minute, we assign your chauffeur and vehicle registration at least four hours prior to pickup—backed by a live 24/7 dispatch team that answers the phone in seconds.',
  contactTitle: 'Everything you need to know before booking.',
  contactFormDescription:
    'Share your cities, travel dates, or wedding fleet requirement and receive a written tariff sheet within 15 minutes.',
  footerDescription:
    'Commercial outstation cab rentals, 24/7 airport transfers, Force Urbanias, and tailored India tour packages operating from Jaipur and Delhi NCR.',
};

export const INITIAL_SETTINGS: AdminSettings = {
  dispatchPhone: '+91 98290 44120',
  dispatchEmail: 'bookings@toursindia.com',
  jaipurOffice: '214 Panch Batti, M.I. Road, Jaipur 302001',
  delhiOffice: 'Mahipalpur / Aerocity, New Delhi',
  minOutstationKmPerDay: 250,
  bookingAdvancePercent: 20,
  airportWaitBufferMin: 45,
  freeCancellationHours: 24,
  defaultOutstationKm: 280,
  airportTransferPercent: 58,
  tourPackageKm: 750,
  tourPackageDays: 3,
};
