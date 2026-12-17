import type {
  AdminDriver,
  AdminEnquiry,
  AdminPackage,
  AdminSettings,
  AdminVehicle,
  CarTripLog,
  SiteContent,
  SiteTheme,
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

export const THEME_PRESETS: Array<{ name: string; badge: string; theme: SiteTheme }> = [
  {
    name: 'Modern Indigo & Slate',
    badge: 'Default Modern',
    theme: {
      presetId: 'indigo',
      accentColor: '#4f46e5',
      accentHover: '#4338ca',
      accentText: '#3730a3',
      accentSoft: '#eef2ff',
      accentBorder: '#c7d2fe',
      pageBg: '#f8fafc',
      darkBg: '#0f172a',
    },
  },
  {
    name: 'Royal Amber & Charcoal',
    badge: 'Classic Luxury',
    theme: {
      presetId: 'amber',
      accentColor: '#b45309',
      accentHover: '#92400e',
      accentText: '#92400e',
      accentSoft: '#fffbeb',
      accentBorder: '#fde68a',
      pageBg: '#faf9f6',
      darkBg: '#0f172a',
    },
  },
  {
    name: 'Emerald & Midnight',
    badge: 'Fresh Eco',
    theme: {
      presetId: 'emerald',
      accentColor: '#059669',
      accentHover: '#047857',
      accentText: '#065f46',
      accentSoft: '#ecfdf5',
      accentBorder: '#a7f3d0',
      pageBg: '#f4fbf8',
      darkBg: '#06281e',
    },
  },
  {
    name: 'Oceanic Sky & Navy',
    badge: 'Coastal Clean',
    theme: {
      presetId: 'ocean',
      accentColor: '#0284c7',
      accentHover: '#0369a1',
      accentText: '#075985',
      accentSoft: '#f0f9ff',
      accentBorder: '#bae6fd',
      pageBg: '#f4f9fc',
      darkBg: '#082f49',
    },
  },
  {
    name: 'Crimson & Obsidian',
    badge: 'Bold Heritage',
    theme: {
      presetId: 'crimson',
      accentColor: '#be123c',
      accentHover: '#9f1239',
      accentText: '#9f1239',
      accentSoft: '#fff1f2',
      accentBorder: '#fecdd3',
      pageBg: '#fdf8f9',
      darkBg: '#1c0a10',
    },
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: THEME_PRESETS[0].theme,
  brandName: 'Tours & Travels',
  heroEyebrow: 'Pan-India Commercial Permit · Jaipur & Delhi NCR Dispatch',
  heroTitle: 'Chauffeur-driven road journeys across India, planned without friction.',
  heroDescription:
    'Reliable outstation sedans, Toyota Innova Crystas, Force Urbanias, and tailor-made holiday circuits backed by verified highway chauffeurs and upfront per-kilometre tariffs.',
  heroRoutesTag: 'Jaipur · Udaipur · Agra · Himachal · Varanasi',
  heroImage: '',
  servicesEyebrow: 'Our Specialities',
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
      tripType: 'Outstation',
      spanWide: true,
    },
    {
      number: '02.',
      id: 'airport',
      title: '24/7 Airport & Rail Transfers',
      description:
        'Flight-tracked terminal pickups and timely drops at IGI Delhi, Jaipur International, Udaipur, and Agra with complimentary 45-minute buffer waiting on flight delays.',
      deliverable: 'Fixed terminal fare · Name-placard meet & greet · 24/7 dispatch desk',
      tripType: 'Airport Transfer',
      spanWide: false,
    },
    {
      number: '03.',
      id: 'local',
      title: 'Local Sightseeing & Wedding Convoys',
      description:
        'Flexible 8-hour/80-km and 12-hour/120-km city charters for family sightseeing, corporate delegations, and coordinated destination wedding guest transport.',
      deliverable: 'Dedicated fleet coordinator · Clean floral-ready cars · Multi-car dispatch',
      tripType: 'Local Sightseeing',
      spanWide: false,
    },
    {
      number: '04.',
      id: 'packages',
      title: 'Custom India Holiday Packages',
      description:
        'End-to-end family vacations, heritage circuits, and spiritual yatras bundling private AC transport, vetted heritage stays, breakfast plans, and local licensed guides.',
      deliverable: 'Tailored day-by-day itineraries · Verified 3★ to 5★ stays · Single point of contact',
      tripType: 'Tour Package',
      spanWide: true,
    },
  ],
  packagesEyebrow: 'Holiday Packages & Trips',
  packagesTitle: 'Curated India itineraries with private AC vehicles.',
  fleetEyebrow: 'Our Fleet',
  fleetTitle: 'Sanitized AC vehicles for every group size, from solo sedans to 45-seater coaches.',
  fleetDescription:
    'Every vehicle in our garage undergoes pre-trip brake, tyre, and AC checks before reporting. Odometer readings are shared transparently at your doorstep pickup.',
  fleetImage: '',
  aboutEyebrow: 'About Tours & Travels',
  aboutTitle: 'Built on family-run reliability since 2025.',
  aboutPara1:
    'Started with three commercial sedans in Jaipur, Tours & Travels now coordinates private road journeys, corporate delegations, and wedding logistics across Rajasthan, Delhi NCR, Uttar Pradesh, and the Himachal corridor.',
  aboutPara2:
    'Unlike aggregator apps that reassign drivers last minute, we assign your chauffeur and vehicle registration at least four hours prior to pickup—backed by a live 24/7 dispatch team that answers the phone in seconds.',
  stats: [
    { value: '18,400+', label: 'Completed highway & airport trips since 2014' },
    { value: '99.2%', label: 'On-time terminal pickup record (2025 dispatch audit)' },
    { value: '45+', label: 'Owned & vetted commercial AC vehicles across North India' },
    { value: '15 min', label: 'Average quote & chauffeur confirmation turnaround' },
  ],
  testimonials: [
    {
      id: 't1',
      quote:
        'We booked an Innova Crysta for a 6-day Rajasthan circuit with my 72-year-old parents. The car arrived spotless 15 minutes early at Jaipur airport, and our chauffeur Devendra adjusted lunch stops smoothly without rushing a single fort.',
      name: 'Anirudh Kulkarni',
    },
    {
      id: 't2',
      quote:
        'Managing 42 outstation wedding guests arriving on staggered flights used to be our biggest headache. Their dispatch desk ran two Force Urbanias and four sedans on a live schedule with zero missed pickups across three days.',
      name: 'Meenakshi Rathore',
    },
    {
      id: 't3',
      quote:
        'Transparent odometer reading at pickup, exact toll receipts at the end, and no last-minute bargaining over night allowance. Easily the most reliable outstation cab service we have used for Delhi–Agra client visits.',
      name: 'Rajiv & Sunita Malhotra',
    },
  ],
  contactEyebrow: 'Common Questions',
  contactTitle: 'Everything you need to know before booking.',
  contactFormTitle: 'Send a Trip Inquiry',
  contactFormDescription:
    'Share your cities, travel dates, or wedding fleet requirement and receive a written tariff sheet within 15 minutes.',
  faqs: [
    {
      id: 'faq-1',
      question: 'How is outstation cab billing calculated? Are there hidden charges?',
      answer:
        'Outstation trips are billed transparently on actual garage-to-garage or pickup-to-drop kilometres (minimum 250 km per calendar day as per standard highway norms) plus a fixed daily driver allowance. Highway tolls, state border taxes, and parking are billed strictly at actual FASTag/receipt value—never marked up.',
    },
    {
      id: 'faq-2',
      question: 'What happens if my flight or train is delayed for an airport transfer?',
      answer:
        'Share your flight or PNR number when booking. Our 24/7 dispatch desk tracks live arrival status and adjusts driver reporting automatically, including 45 minutes of complimentary buffer waiting after actual landing.',
    },
    {
      id: 'faq-3',
      question: 'Can we customize a holiday package itinerary or swap hotels?',
      answer:
        'Yes. Every itinerary on our website is a starting blueprint. You can add extra nights, upgrade to 5-star heritage palaces, switch between sedan, Innova Crysta, or Tempo Traveller, or request pure vehicle-only charters if you already booked your own stays.',
    },
    {
      id: 'faq-4',
      question: 'What is your booking confirmation and cancellation policy?',
      answer:
        'Vehicle reservations are confirmed with a 20% refundable booking advance, and chauffeur name plus vehicle registration details are sent via SMS and WhatsApp at least 4 hours before pickup. Cancellations made 24+ hours prior to scheduled pickup receive a 100% refund with no deduction.',
    },
    {
      id: 'faq-5',
      question: 'Are your drivers verified and comfortable with hill driving?',
      answer:
        'All chauffeurs carry commercial badges, police verification, and at least 5 years of highway experience. For Himachal and Uttarakhand mountain routes, we assign exclusively hill-certified drivers and inspect brake pads, tyres, and AC systems before every departure.',
    },
  ],
  footerDescription:
    'Commercial outstation cab rentals, 24/7 airport transfers, Force Urbanias, and tailored India tour packages operating from Jaipur and Delhi NCR.',
  footerHoursText: 'Open 24 hours · 7 days a week for airport and highway dispatch.',
  popularRoutes: [
    { label: 'Delhi to Jaipur Cab', pickup: 'New Delhi / IGI Airport', destination: 'Jaipur' },
    { label: 'Jaipur to Udaipur Outstation', pickup: 'Jaipur', destination: 'Udaipur' },
    { label: 'Delhi to Agra Taj Express', pickup: 'New Delhi / IGI Airport', destination: 'Agra' },
    { label: 'Chandigarh to Manali SUV', pickup: 'Chandigarh', destination: 'Shimla & Manali' },
    { label: 'Varanasi to Ayodhya Yatra', pickup: 'Varanasi', destination: 'Ayodhya & Varanasi' },
  ],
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
