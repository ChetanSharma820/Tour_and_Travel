import heroRoadtripImg from '../assets/images/hero_india_roadtrip_1796869134332.jpg';
import fleetLuxurySuvImg from '../assets/images/fleet_luxury_suv_1796869136574.jpg';
import pkgRajasthanPalaceImg from '../assets/images/pkg_rajasthan_palace_1796869133510.jpg';
import pkgHimalayaValleyImg from '../assets/images/pkg_himalaya_valley_1796869134800.jpg';
import pkgVaranasiGhatsImg from '../assets/images/pkg_varanasi_ghats_1796869135154.jpg';
import pkgTajHeritageImg from '../assets/images/pkg_taj_heritage_1796869135584.jpg';
import type {
  FaqItem,
  FleetCategory,
  FleetVehicle,
  PackageCategory,
  PopularRoute,
  RouteDistanceInfo,
  ServiceItem,
  StatItem,
  Testimonial,
  TourPackage,
  TripType,
} from '../types';

export const HERO_IMAGE = heroRoadtripImg;
export const FLEET_IMAGE = fleetLuxurySuvImg;

export const SERVICES: ServiceItem[] = [
  {
    number: '01.',
    id: 'outstation',
    title: 'Outstation Chauffeur Drives',
    tripType: 'Outstation',
    description:
      'Intercity round-trips and one-way highway drops across Rajasthan, Delhi NCR, Uttar Pradesh, Himachal, and Gujarat with uniformed commercial chauffeurs and upfront per-kilometre billing.',
    deliverable: 'GPS-tracked AC fleet · Transparent km logs · Zero hidden night-halt surprises',
    spanWide: true,
  },
  {
    number: '02.',
    id: 'airport',
    title: '24/7 Airport & Rail Transfers',
    tripType: 'Airport Transfer',
    description:
      'Flight-tracked terminal pickups and timely drops at IGI Delhi, Jaipur International, Udaipur, and Agra with complimentary 45-minute buffer waiting on flight delays.',
    deliverable: 'Fixed terminal fare · Name-placard meet & greet · 24/7 dispatch desk',
  },
  {
    number: '03.',
    id: 'local',
    title: 'Local Sightseeing & Wedding Convoys',
    tripType: 'Local Sightseeing',
    description:
      'Flexible 8-hour/80-km and 12-hour/120-km city charters for family sightseeing, corporate delegations, and coordinated destination wedding guest transport.',
    deliverable: 'Dedicated fleet coordinator · Clean floral-ready cars · Multi-car dispatch',
  },
  {
    number: '04.',
    id: 'packages',
    title: 'Custom India Holiday Packages',
    tripType: 'Tour Package',
    description:
      'End-to-end family vacations, heritage circuits, and spiritual yatras bundling private AC transport, vetted heritage stays, breakfast plans, and local licensed guides.',
    deliverable: 'Tailored day-by-day itineraries · Verified 3★ to 5★ stays · Single point of contact',
    spanWide: true,
  },
];

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'royal-rajasthan-circuit',
    title: 'Royal Rajasthan Heritage Circuit',
    region: 'Jaipur · Jodhpur · Udaipur',
    category: 'Heritage',
    duration: '6 Days / 5 Nights',
    nights: 5,
    days: 6,
    startingPrice: 18500,
    vehicleClass: 'Private AC Innova Crysta',
    routeStops: ['Jaipur', 'Pushkar', 'Jodhpur', 'Udaipur'],
    image: pkgRajasthanPalaceImg,
    imageAlt: 'Sandstone palace architecture overlooking calm lake waters in Rajasthan at sunrise',
    summary:
      'Explore Rajputana hill forts, lakeside havelis, and artisanal bazaars at an unhurried family pace with an experienced Rajasthan highway chauffeur.',
    inclusions: [
      'Private air-conditioned SUV with fuel, tolls, state permits, and driver allowance',
      '5 nights in verified 4-star heritage hotels with daily buffet breakfast',
      'Guided sunrise visits to Amber Fort, Mehrangarh Fort, and City Palace Udaipur',
      'Evening boat cruise on Lake Pichola and all sightseeing transfers',
    ],
    exclusions: [
      'Monument entry tickets and camera fees',
      'Lunches, dinners, and personal expenses',
      'Airfare or rail tickets to Jaipur / from Udaipur',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Jaipur & Chokhi Dhani',
        summary:
          'Airport or railway pickup, hotel check-in, and an evening walk past Hawa Mahal and Johari Bazaar.',
      },
      {
        day: 2,
        title: 'Amber Fort, Nahargarh & City Palace',
        summary:
          'Morning ascent to Amber Fort, Jal Mahal photo stop, Jantar Mantar observatory, and sunset from Nahargarh.',
      },
      {
        day: 3,
        title: 'Jaipur to Jodhpur via Pushkar',
        summary:
          'Scenic highway drive with a serene mid-day stop at Pushkar Lake and Brahma Temple before reaching the Blue City.',
      },
      {
        day: 4,
        title: 'Mehrangarh Fort to Udaipur via Ranakpur',
        summary:
          'Tour Mehrangarh Fort and Jaswant Thada, then drive across the Aravallis stopping at Ranakpur Jain Temples.',
      },
      {
        day: 5,
        title: 'Udaipur Lakes & Palaces',
        summary:
          'Full day covering City Palace, Jagdish Temple, Saheliyon Ki Bari, and a sunset boat ride on Lake Pichola.',
      },
      {
        day: 6,
        title: 'Departure Transfer',
        summary: 'Relaxed morning breakfast followed by punctual airport or station drop.',
      },
    ],
  },
  {
    id: 'himachal-shimla-manali',
    title: 'Himachal Pine Valley & Manali Escape',
    region: 'Shimla · Kullu · Manali · Atal Tunnel',
    category: 'Mountains',
    duration: '6 Days / 5 Nights',
    nights: 5,
    days: 6,
    startingPrice: 16900,
    vehicleClass: 'Hill-Certified AC SUV / Tempo',
    routeStops: ['Chandigarh', 'Shimla', 'Kullu', 'Manali', 'Sissu'],
    image: pkgHimalayaValleyImg,
    imageAlt: 'Winding mountain highway through deodar pine forests with snow-capped Himalayan peaks',
    summary:
      'A crisp Himalayan road journey driven exclusively by hill-certified chauffeurs, linking colonial ridges, cedar valleys, and high-altitude snow viewpoints.',
    inclusions: [
      'Pickup and drop from Chandigarh or Delhi in a hill-serviced AC vehicle',
      '5 nights in mountain-view boutique resorts with breakfast and dinner',
      'Excursions to Kufri, Solang Valley, Atal Tunnel, and Sissu waterfall',
      'All Himachal green tax, highway tolls, and driver allowances included',
    ],
    exclusions: [
      'Adventure sports (paragliding, rafting, ropeway tickets)',
      'Rohtang Pass special NGT permit fee if requested in summer',
      'Personal winter gear rentals',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Chandigarh to Shimla',
        summary:
          'Meet your driver at Chandigarh airport/station and ascend the Kalka–Shimla highway by afternoon.',
      },
      {
        day: 2,
        title: 'Kufri & The Ridge Heritage Walk',
        summary:
          'Visit Kufri pine trails, Jakhoo Temple, Christ Church, and Mall Road at leisure.',
      },
      {
        day: 3,
        title: 'Shimla to Manali via Kullu Valley',
        summary:
          'Follow the Beas River through Pandoh Dam and Kullu shawl weaving cooperatives into Manali.',
      },
      {
        day: 4,
        title: 'Solang Valley & Atal Tunnel to Sissu',
        summary:
          'Cross the 9 km Atal Tunnel into Lahaul valley for panoramic glacier vistas and Sissu lakeside.',
      },
      {
        day: 5,
        title: 'Old Manali, Hadimba Temple & Vashisht',
        summary:
          'Explore cedar-shaded Hadimba Devi Temple, Vashisht hot springs, and river cafes.',
      },
      {
        day: 6,
        title: 'Return Drive to Chandigarh',
        summary: 'Early departure along the expressway with evening drop-off.',
      },
    ],
  },
  {
    id: 'kashi-ayodhya-yatra',
    title: 'Varanasi, Ayodhya & Prayagraj Yatra',
    region: 'Varanasi · Sarnath · Prayagraj · Ayodhya',
    category: 'Pilgrimage',
    duration: '5 Days / 4 Nights',
    nights: 4,
    days: 5,
    startingPrice: 14800,
    vehicleClass: 'Private AC Ertiga / Crysta',
    routeStops: ['Varanasi', 'Sarnath', 'Prayagraj', 'Ayodhya'],
    image: pkgVaranasiGhatsImg,
    imageAlt: 'Historic stone ghats of Varanasi along the calm Ganges river with wooden boats at sunrise',
    summary:
      'Senior-friendly spiritual circuit planned with calm early-morning darshan windows, clean vegetarian hotel dining, and courteous local drivers.',
    inclusions: [
      'Private AC vehicle with dedicated chauffeur experienced in temple zone access',
      '4 nights in clean, elevator-equipped hotels with sattvic breakfast',
      'Sunrise wooden boat ride across Assi to Manikarnika Ghat and Ganga Aarti seating coordination',
      'Sarnath Buddhist ruins, Triveni Sangam boat transfer, and Shri Ram Janmabhoomi darshan transfers',
    ],
    exclusions: [
      'Special VIP temple darshan donation slips (assisted on request at actuals)',
      'Lunches, dinners, and personal offerings',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrive Varanasi & Evening Ganga Aarti',
        summary:
          'Airport pickup, refresh at hotel, and proceed to Dashashwamedh Ghat for the evening aarti.',
      },
      {
        day: 2,
        title: 'Sunrise Boat Ride, Kashi Vishwanath & Sarnath',
        summary:
          'Dawn boat excursion, Kashi Vishwanath Corridor darshan, and afternoon visit to Sarnath Stupa.',
      },
      {
        day: 3,
        title: 'Varanasi to Prayagraj Triveni Sangam',
        summary:
          'Morning drive to Prayagraj for Sangam boat snan, Bade Hanuman Temple, and Anand Bhawan.',
      },
      {
        day: 4,
        title: 'Drive to Ayodhya & Sarayu Aarti',
        summary:
          'Journey to Ayodhya for Shri Ram Janmabhoomi Mandir, Hanuman Garhi, and evening Sarayu Aarti.',
      },
      {
        day: 5,
        title: 'Ayodhya Airport / Lucknow Departure',
        summary: 'Morning temple visit and timely transfer to Ayodhya or Lucknow airport.',
      },
    ],
  },
  {
    id: 'golden-triangle-classic',
    title: 'Golden Triangle Express: Delhi, Agra & Jaipur',
    region: 'New Delhi · Agra · Fatehpur Sikri · Jaipur',
    category: 'Heritage',
    duration: '4 Days / 3 Nights',
    nights: 3,
    days: 4,
    startingPrice: 12400,
    vehicleClass: 'Private AC Sedan / Innova',
    routeStops: ['Delhi', 'Agra', 'Fatehpur Sikri', 'Jaipur'],
    image: pkgTajHeritageImg,
    imageAlt: 'Taj Mahal framed through a symmetrical red sandstone archway at soft dawn light',
    summary:
      'India’s signature cultural triangle via the Yamuna Expressway, optimized for international visitors, NRI families, and long-weekend travelers.',
    inclusions: [
      'Dedicated AC car from Delhi IGI Airport through Agra and Jaipur back to Delhi',
      '3 nights in curated 4-star hotels with breakfast',
      'Yamuna Expressway tolls, parking charges, and interstate border taxes',
      'Sunrise Taj Mahal visit, Agra Fort, Fatehpur Sikri, and full Jaipur city tour',
    ],
    exclusions: [
      'ASI monument tickets and optional battery cart charges',
      'Personal shopping and meals beyond breakfast',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Delhi Heritage & Drive to Agra',
        summary:
          'Morning tour of Humayun’s Tomb and Qutub Minar followed by a smooth 3.5-hour Yamuna Expressway drive.',
      },
      {
        day: 2,
        title: 'Taj Mahal Sunrise & Drive to Jaipur',
        summary:
          'Dawn viewing of the Taj Mahal, Agra Fort, and en-route stop at Fatehpur Sikri before evening arrival in Jaipur.',
      },
      {
        day: 3,
        title: 'Jaipur Forts & Royal Palaces',
        summary:
          'Explore Amber Fort, Panna Meena Ka Kund, City Palace, Jantar Mantar, and Pink City crafts.',
      },
      {
        day: 4,
        title: 'Return to Delhi IGI Airport',
        summary: 'Expressway drive back to New Delhi with direct terminal drop.',
      },
    ],
  },
  {
    id: 'udaipur-mount-abu-weekend',
    title: 'Udaipur, Kumbhalgarh & Mount Abu Retreat',
    region: 'Udaipur · Kumbhalgarh · Mount Abu',
    category: 'Weekend',
    duration: '4 Days / 3 Nights',
    nights: 3,
    days: 4,
    startingPrice: 11800,
    vehicleClass: 'Private AC Sedan / SUV',
    routeStops: ['Udaipur', 'Kumbhalgarh', 'Mount Abu'],
    imageAlt: 'Route map connecting Udaipur lakes, Kumbhalgarh fort wall, and Mount Abu hill station',
    summary:
      'Compact monsoon and winter getaway pairing Mewar’s 36-kilometre fortress wall with Rajasthan’s only hill station and marble Dilwara temples.',
    inclusions: [
      'Private AC vehicle for all hill and lakeside transfers',
      '3 nights boutique stay with morning breakfast',
      'Kumbhalgarh light-and-sound show transfer and Nakki Lake sightseeing',
    ],
    exclusions: ['Monument tickets and boat rentals', 'Personal meals and tips'],
    itinerary: [
      {
        day: 1,
        title: 'Udaipur Lakes & Sajjangarh Sunset',
        summary: 'Arrival pickup, lakeside promenade, and Monsoon Palace sunset view.',
      },
      {
        day: 2,
        title: 'Kumbhalgarh Fort Excursion',
        summary: 'Drive through scenic Aravalli passes to Kumbhalgarh UNESCO fortress.',
      },
      {
        day: 3,
        title: 'Mount Abu & Dilwara Temples',
        summary:
          'Ascend to Mount Abu for intricately carved Dilwara marble temples and Guru Shikhar.',
      },
      {
        day: 4,
        title: 'Return to Udaipur / Abu Road',
        summary: 'Unhurried morning by Nakki Lake followed by departure drop.',
      },
    ],
  },
  {
    id: 'rishikesh-mussoorie-weekend',
    title: 'Rishikesh Ganga Wellness & Mussoorie Hills',
    region: 'Haridwar · Rishikesh · Mussoorie',
    category: 'Weekend',
    duration: '3 Days / 2 Nights',
    nights: 2,
    days: 3,
    startingPrice: 9600,
    vehicleClass: 'Private AC Dzire / Innova',
    routeStops: ['Delhi NCR', 'Haridwar', 'Rishikesh', 'Mussoorie'],
    imageAlt: 'Route diagram from Delhi NCR to Haridwar, Rishikesh, and Mussoorie ridge',
    summary:
      'A crisp Friday-to-Sunday escape from Delhi NCR combining Ganga evening aarti, quiet riverside cafés, and misty Landour cedar walks.',
    inclusions: [
      'Doorstep pickup and drop from Delhi, Noida, or Gurugram',
      '2 nights stay (1 night Rishikesh riverside, 1 night Mussoorie hills) with breakfast',
      'All Uttarakhand state taxes, highway tolls, and parking fees',
    ],
    exclusions: ['River rafting or bungee fees', 'Meals other than breakfast'],
    itinerary: [
      {
        day: 1,
        title: 'Delhi NCR to Rishikesh via Haridwar',
        summary:
          'Early departure, brief Har Ki Pauri stop, and Triveni Ghat evening aarti in Rishikesh.',
      },
      {
        day: 2,
        title: 'Rishikesh Morning to Mussoorie & Landour',
        summary:
          'Explore Lakshman Jhula and Beatles Ashram before driving up to Landour bakehouses and Camel’s Back Road.',
      },
      {
        day: 3,
        title: 'Kempty Valley Morning & Return Drive',
        summary: 'Relaxed mountain breakfast and smooth return drive to Delhi NCR by evening.',
      },
    ],
  },
];

export const FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'innova-crysta',
    name: 'Toyota Innova Crysta',
    category: 'SUVs & MUVs',
    seats: '6+1 / 7+1 Passengers',
    luggage: '4 Large + 2 Cabin Bags',
    ratePerKm: 19,
    localPackage8Hr: 3200,
    driverAllowancePerDay: 400,
    idealFor: 'Family outstation tours, senior citizens & executive highway travel',
    features: [
      'Captain seats option',
      'Dual-zone rear AC',
      'Carrier available on request',
      'Commercial GPS',
    ],
    featured: true,
    silhouetteType: 'suv',
  },
  {
    id: 'swift-dzire',
    name: 'Maruti Swift Dzire / Honda Amaze',
    category: 'Sedans',
    seats: '4+1 Passengers',
    luggage: '2 Large + 2 Cabin Bags',
    ratePerKm: 12,
    localPackage8Hr: 1900,
    driverAllowancePerDay: 300,
    idealFor: 'Airport pickups, couples, solo business travel & city meetings',
    features: ['Clean fabric upholstery', 'Fast AC cooling', 'USB charging ports', 'Bottled water'],
    silhouetteType: 'sedan',
  },
  {
    id: 'maruti-ertiga',
    name: 'Maruti Ertiga / Kia Carens',
    category: 'SUVs & MUVs',
    seats: '6+1 Passengers',
    luggage: '3 Medium Bags',
    ratePerKm: 15,
    localPackage8Hr: 2500,
    driverAllowancePerDay: 350,
    idealFor: 'Budget family vacations, weekend trips & intercity airport groups',
    features: ['Roof-mounted AC vents', 'Foldable 3rd row', 'Smooth suspension', 'Music & Bluetooth'],
    silhouetteType: 'suv',
  },
  {
    id: 'force-urbania-12',
    name: 'Force Urbania 12-Seater',
    category: 'Tempo Travellers',
    seats: '12+1 Passengers',
    luggage: '10 Suitcases (Dedicated Boot)',
    ratePerKm: 32,
    localPackage8Hr: 6200,
    driverAllowancePerDay: 600,
    idealFor: 'Executive offsites, NRI family reunions & multi-city heritage circuits',
    features: [
      'Individual AC louvers',
      'Panoramic sealed windows',
      'Reclining pushback seats',
      'Air suspension feel',
    ],
    silhouetteType: 'van',
  },
  {
    id: 'tempo-traveller-17',
    name: 'Maharaja Tempo Traveller 17-Seater',
    category: 'Tempo Travellers',
    seats: '17+1 Passengers',
    luggage: '14 Bags + Roof Carrier',
    ratePerKm: 26,
    localPackage8Hr: 5200,
    driverAllowancePerDay: 550,
    idealFor: 'Extended family pilgrimages, wedding guests & group hill tours',
    features: ['2x1 pushback seating', 'Icebox & first-aid kit', 'Reading lamps', 'Mic & audio system'],
    silhouetteType: 'van',
  },
  {
    id: 'volvo-coach-45',
    name: '45-Seater Luxury AC Coach',
    category: 'Coaches',
    seats: '45 Passengers',
    luggage: 'Full Under-Deck Luggage Bay',
    ratePerKm: 62,
    localPackage8Hr: 14500,
    driverAllowancePerDay: 1000,
    idealFor: 'Corporate conferences, destination weddings & university tours',
    features: [
      'Air suspension',
      'Individual charging points',
      'PA microphone',
      '2-driver long-haul crew',
    ],
    silhouetteType: 'coach',
  },
];

export const ROUTE_DISTANCES: Record<string, RouteDistanceInfo> = {
  'Delhi|Jaipur': { distanceKm: 275, durationHrs: '4.5 hrs' },
  'Delhi|Agra': { distanceKm: 235, durationHrs: '3.5 hrs' },
  'Delhi|Rishikesh': { distanceKm: 245, durationHrs: '5 hrs' },
  'Delhi|Shimla': { distanceKm: 350, durationHrs: '7.5 hrs' },
  'Jaipur|Udaipur': { distanceKm: 395, durationHrs: '6.5 hrs' },
  'Jaipur|Jodhpur': { distanceKm: 335, durationHrs: '5.5 hrs' },
  'Jaipur|Agra': { distanceKm: 240, durationHrs: '4 hrs' },
  'Varanasi|Ayodhya': { distanceKm: 215, durationHrs: '4 hrs' },
  'Chandigarh|Manali': { distanceKm: 305, durationHrs: '7.5 hrs' },
};

export const PICKUP_CITIES = [
  'Jaipur',
  'New Delhi / IGI Airport',
  'Agra',
  'Udaipur',
  'Chandigarh',
  'Varanasi',
  'Jodhpur',
];

export const DESTINATION_CITIES = [
  'Jaipur',
  'Udaipur',
  'Agra',
  'Jodhpur',
  'Shimla & Manali',
  'Rishikesh',
  'Ayodhya & Varanasi',
  'Local Airport / City',
];

export const TRIP_TYPES: TripType[] = [
  'Outstation',
  'Airport Transfer',
  'Local Sightseeing',
  'Tour Package',
];

export const PACKAGE_CATEGORIES: PackageCategory[] = [
  'All',
  'Heritage',
  'Mountains',
  'Pilgrimage',
  'Weekend',
];

export const FLEET_CATEGORIES: FleetCategory[] = [
  'All',
  'Sedans',
  'SUVs & MUVs',
  'Tempo Travellers',
  'Coaches',
];

export const STATS: StatItem[] = [
  { value: '18,400+', label: 'Completed highway & airport trips since 2014' },
  { value: '99.2%', label: 'On-time terminal pickup record (2025 dispatch audit)' },
  { value: '45+', label: 'Owned & vetted commercial AC vehicles across North India' },
  { value: '15 min', label: 'Average quote & chauffeur confirmation turnaround' },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'We booked an Innova Crysta for a 6-day Rajasthan circuit with my 72-year-old parents. The car arrived spotless 15 minutes early at Jaipur airport, and our chauffeur Devendra adjusted lunch stops smoothly without rushing a single fort.',
    name: 'Anirudh Kulkarni',
    role: 'VP Operations, FinEdge Technologies · Pune',
    tripTaken: '6-Day Jaipur–Jodhpur–Udaipur Family Tour',
  },
  {
    id: 't2',
    quote:
      'Managing 42 outstation wedding guests arriving on staggered flights used to be our biggest headache. Their dispatch desk ran two Force Urbanias and four sedans on a live schedule with zero missed pickups across three days.',
    name: 'Meenakshi Rathore',
    role: 'Hospitality Lead, Amber Courtyard Events · Jaipur',
    tripTaken: '3-Day Destination Wedding Fleet Charter',
  },
  {
    id: 't3',
    quote:
      'Transparent odometer reading at pickup, exact toll receipts at the end, and no last-minute bargaining over night allowance. Easily the most reliable outstation cab service we have used for Delhi–Agra client visits.',
    name: 'Rajiv & Sunita Malhotra',
    role: 'Principal Architect, Malhotra Studio · Gurugram',
    tripTaken: 'Golden Triangle & Corporate Airport Transfers',
  },
];

export const FAQS: FaqItem[] = [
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
];

export const POPULAR_ROUTES: PopularRoute[] = [
  { label: 'Delhi to Jaipur Cab', pickup: 'New Delhi / IGI Airport', destination: 'Jaipur' },
  { label: 'Jaipur to Udaipur Outstation', pickup: 'Jaipur', destination: 'Udaipur' },
  { label: 'Delhi to Agra Taj Express', pickup: 'New Delhi / IGI Airport', destination: 'Agra' },
  { label: 'Chandigarh to Manali SUV', pickup: 'Chandigarh', destination: 'Shimla & Manali' },
  { label: 'Varanasi to Ayodhya Yatra', pickup: 'Varanasi', destination: 'Ayodhya & Varanasi' },
];
