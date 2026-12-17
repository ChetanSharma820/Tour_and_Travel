import { type FormEvent, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { type EstimatorResult, FareEstimator } from './components/FareEstimator';
import { Header } from './components/Header';
import { Reveal } from './components/Reveal';
import { RouteMapCard } from './components/RouteMapCard';
import { SafeImage } from './components/SafeImage';
import { VehicleSilhouette } from './components/VehicleSilhouette';
import {
  fetchActivePackagesFromDb,
  fetchFleetFromDb,
  fetchSiteSettingsFromDb,
  insertEnquiryToDb,
  isSupabaseConfigured,
} from './lib/supabaseDb';

const BookingDrawer = lazy(() =>
  import('./components/BookingDrawer').then((m) => ({ default: m.BookingDrawer }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
);
const PackageModal = lazy(() =>
  import('./components/PackageModal').then((m) => ({ default: m.PackageModal }))
);
import {
  FAQS,
  FLEET_CATEGORIES,
  FLEET_IMAGE,
  FLEET_VEHICLES,
  HERO_IMAGE,
  PACKAGE_CATEGORIES,
  POPULAR_ROUTES,
  STATS,
  TESTIMONIALS,
  TOUR_PACKAGES,
} from './data/travelData';
import type {
  BookingDraft,
  ContactInfo,
  FareRules,
  FleetCategory,
  FleetVehicle,
  PackageCategory,
  SavedEnquiry,
  SiteContent,
  TourPackage,
} from './types';

const DEFAULT_CONTACT_INFO: ContactInfo = {
  dispatchPhone: '+91 98290 44120',
  dispatchEmail: 'bookings@toursindia.com',
  jaipurOffice: '214 Panch Batti, M.I. Road, Jaipur 302001',
  delhiOffice: 'Mahipalpur / Aerocity, New Delhi',
};

const DEFAULT_SITE_CONTENT: SiteContent = {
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
  fleetEyebrow: 'Fleet & Vehicle Rentals',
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
  stats: STATS,
  testimonials: TESTIMONIALS.map((t) => ({ id: t.id, quote: t.quote, name: t.name })),
  contactEyebrow: 'Common Questions',
  contactTitle: 'Everything you need to know before booking.',
  contactFormTitle: 'Send a Trip Inquiry',
  contactFormDescription:
    'Share your cities, travel dates, or wedding fleet requirement and receive a written tariff sheet within 15 minutes.',
  faqs: FAQS,
  footerDescription:
    'Commercial outstation cab rentals, 24/7 airport transfers, Force Urbanias, and tailored India tour packages operating from Jaipur and Delhi NCR.',
  footerHoursText: 'Open 24 hours · 7 days a week for airport and highway dispatch.',
  popularRoutes: POPULAR_ROUTES,
};

const STORAGE_KEY = 'surya_travels_enquiries_v1';

function loadSavedEnquiries(): SavedEnquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [pkgFilter, setPkgFilter] = useState<PackageCategory>('All');
  const [fleetFilter, setFleetFilter] = useState<FleetCategory>('All');
  const [livePackages, setLivePackages] = useState<TourPackage[]>(() =>
    isSupabaseConfigured ? [] : TOUR_PACKAGES
  );
  const [liveFleet, setLiveFleet] = useState<FleetVehicle[]>(() =>
    isSupabaseConfigured ? [] : FLEET_VEHICLES
  );
  const [fareRules, setFareRules] = useState<FareRules | undefined>(undefined);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [contactInfo, setContactInfo] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [selectedTour, setSelectedTour] = useState<TourPackage | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [savedEnquiries, setSavedEnquiries] = useState<SavedEnquiry[]>(() =>
    loadSavedEnquiries()
  );

  // Contact form state
  const [ctName, setCtName] = useState('');
  const [ctPhone, setCtPhone] = useState('');
  const [ctEmail, setCtEmail] = useState('');
  const [ctSubject, setCtSubject] = useState('Custom Outstation or Holiday Quote');
  const [ctMessage, setCtMessage] = useState('');
  const [ctError, setCtError] = useState('');
  const [ctReference, setCtReference] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const feedbackScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollFeedback = (dir: 'left' | 'right') => {
    const el = feedbackScrollRef.current;
    if (!el) return;
    const step = Math.max(300, el.clientWidth * 0.75);
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEnquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedEnquiries]);

  // Sync live packages & fleet directly from Supabase DB in real time
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let lastPkgHash = '';
    let lastFleetHash = '';
    const syncCatalog = async () => {
      if (document.hidden) return;
      try {
        const [remotePkgs, remoteFleet, remoteSettings] = await Promise.all([
          fetchActivePackagesFromDb(),
          fetchFleetFromDb(),
          fetchSiteSettingsFromDb(),
        ]);
        if (remoteSettings) {
          setFareRules((prev) =>
            JSON.stringify(prev) === JSON.stringify(remoteSettings.fareRules)
              ? prev
              : remoteSettings.fareRules
          );
          const remoteSc = remoteSettings.siteContent || {};
          const remoteCards = Array.isArray(remoteSc.serviceCards) ? remoteSc.serviceCards : [];
          const mergedServiceCards =
            remoteCards.length > 0
              ? remoteCards.map((rc, idx) => {
                  const def = DEFAULT_SITE_CONTENT.serviceCards[idx] || {
                    number: `${String(idx + 1).padStart(2, '0')}.`,
                    id: rc.id || `svc-${idx + 1}`,
                    title: 'Travel Service',
                    description: '',
                    deliverable: '',
                    tripType: 'Outstation' as const,
                    spanWide: false,
                  };
                  return {
                    ...def,
                    ...rc,
                    number: rc.number || def.number,
                    title: rc.title?.trim() ? rc.title : def.title,
                    description: rc.description?.trim() ? rc.description : def.description,
                    deliverable: rc.deliverable?.trim() ? rc.deliverable : def.deliverable,
                    spanWide: typeof rc.spanWide === 'boolean' ? rc.spanWide : def.spanWide,
                  };
                })
              : DEFAULT_SITE_CONTENT.serviceCards;

          const mergedContent: SiteContent = {
            ...DEFAULT_SITE_CONTENT,
            ...Object.fromEntries(
              Object.entries(remoteSc).filter(
                ([, v]) => typeof v === 'string' && v.trim() !== ''
              )
            ),
            serviceCards: mergedServiceCards,
            theme: remoteSc.theme
              ? {
                  ...DEFAULT_SITE_CONTENT.theme!,
                  ...remoteSc.theme,
                }
              : DEFAULT_SITE_CONTENT.theme,
            stats:
              Array.isArray(remoteSc.stats) && remoteSc.stats.length > 0
                ? remoteSc.stats
                : DEFAULT_SITE_CONTENT.stats,
            testimonials:
              Array.isArray(remoteSc.testimonials) && remoteSc.testimonials.length > 0
                ? remoteSc.testimonials
                : DEFAULT_SITE_CONTENT.testimonials,
            faqs:
              Array.isArray(remoteSc.faqs) && remoteSc.faqs.length > 0
                ? remoteSc.faqs
                : DEFAULT_SITE_CONTENT.faqs,
            popularRoutes:
              Array.isArray(remoteSc.popularRoutes) && remoteSc.popularRoutes.length > 0
                ? remoteSc.popularRoutes
                : DEFAULT_SITE_CONTENT.popularRoutes,
          };
          setSiteContent((prev) =>
            JSON.stringify(prev) === JSON.stringify(mergedContent) ? prev : mergedContent
          );
          const nextContact: ContactInfo = {
            dispatchPhone:
              remoteSettings.contactInfo.dispatchPhone.trim() || DEFAULT_CONTACT_INFO.dispatchPhone,
            dispatchEmail:
              remoteSettings.contactInfo.dispatchEmail.trim() || DEFAULT_CONTACT_INFO.dispatchEmail,
            jaipurOffice:
              remoteSettings.contactInfo.jaipurOffice.trim() || DEFAULT_CONTACT_INFO.jaipurOffice,
            delhiOffice:
              remoteSettings.contactInfo.delhiOffice.trim() || DEFAULT_CONTACT_INFO.delhiOffice,
          };
          setContactInfo((prev) =>
            JSON.stringify(prev) === JSON.stringify(nextContact) ? prev : nextContact
          );
        }
        const pkgHash = JSON.stringify(remotePkgs);
        if (pkgHash !== lastPkgHash) {
          lastPkgHash = pkgHash;
          const merged = remotePkgs
            .filter((p) => p.active !== false)
            .map((p): TourPackage => {
              const base = TOUR_PACKAGES.find((t) => t.id === p.id);
              if (base) {
                return {
                  ...base,
                  title: p.title || base.title,
                  region: p.region || base.region,
                  category: (p.category as TourPackage['category']) || base.category,
                  duration: p.duration || base.duration,
                  startingPrice:
                    typeof p.startingPrice === 'number' ? p.startingPrice : base.startingPrice,
                  vehicleClass: p.vehicleClass ?? base.vehicleClass,
                  summary: p.summary || base.summary,
                  image: p.image && p.image.trim() ? p.image : base.image,
                };
              }
              const stops =
                Array.isArray(p.routeStops) && p.routeStops.length > 0
                  ? p.routeStops
                  : (p.region || 'Jaipur · Agra')
                    .split(/[·,->]/)
                    .map((s) => s.trim())
                    .filter(Boolean);
              return {
                id: p.id || `pkg-${Date.now()}`,
                title: p.title || 'Custom India Tour',
                region: p.region || 'Jaipur · Agra',
                category: (p.category as TourPackage['category']) || 'Heritage',
                duration: p.duration || '4 Days / 3 Nights',
                nights: 3,
                days: 4,
                startingPrice: Number(p.startingPrice) || 12000,
                vehicleClass: p.vehicleClass || '',
                routeStops: stops.length >= 2 ? stops : ['Jaipur', 'Custom Circuit'],
                image: p.image && p.image.trim() ? p.image : undefined,
                imageAlt: `Route map for ${p.title || 'Custom India Tour'}`,
                summary:
                  p.summary ||
                  `Private AC road journey covering ${p.region || 'India'} with verified chauffeurs.`,
                inclusions: [
                  'Private air-conditioned vehicle with fuel, tolls & driver allowance',
                  'Verified stays with daily breakfast',
                  'Flexible sightseeing & airport/station transfers',
                ],
                exclusions: ['Monument entry tickets', 'Personal expenses & lunches'],
                itinerary: stops.map((stop, i) => ({
                  day: i + 1,
                  title: `Explore ${stop}`,
                  summary: `Private sightseeing and comfortable hotel stay in ${stop}.`,
                })),
              };
            });
          setLivePackages(merged);
        }

        const fleetHash = JSON.stringify(remoteFleet);
        if (fleetHash !== lastFleetHash) {
          lastFleetHash = fleetHash;
          const mapped: FleetVehicle[] = remoteFleet.map((v) => {
            const base = FLEET_VEHICLES.find((f) => f.id === v.id);
            return {
              id: v.id || `car-${Date.now()}`,
              name: v.name || base?.name || 'Touring Vehicle',
              category: (v.category as FleetVehicle['category']) || base?.category || 'SUVs & MUVs',
              seats: v.seats || base?.seats || '6+1 Passengers',
              luggage: v.luggage || base?.luggage || '4 Large Bags',
              ratePerKm: Number(v.ratePerKm) || base?.ratePerKm || 15,
              localPackage8Hr: Number(v.localPackage8Hr) || base?.localPackage8Hr || 2500,
              localPackageLabel: v.localPackageLabel || 'Local 8 hr / 80 km',
              driverAllowancePerDay:
                Number(v.driverAllowancePerDay) || base?.driverAllowancePerDay || 350,
              idealFor:
                v.idealFor ||
                base?.idealFor ||
                'Outstation highway tours, family trips & airport transfers',
              features: v.features || base?.features || ['AC', 'GPS Tracked', 'Clean Cabin'],
              silhouetteType: v.silhouetteType || base?.silhouetteType || 'suv',
              image: v.image && v.image.trim() ? v.image : undefined,
            };
          });
          setLiveFleet(mapped);
        }
      } catch {
        // Fallback to static defaults if Supabase is unreachable
      }
    };
    void syncCatalog();
    const id = window.setInterval(() => {
      void syncCatalog();
    }, 2500);
    const onVisible = () => {
      if (!document.hidden) void syncCatalog();
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const filteredPackages = useMemo(
    () =>
      pkgFilter === 'All'
        ? livePackages
        : livePackages.filter((pkg) => pkg.category === pkgFilter),
    [pkgFilter, livePackages]
  );

  const filteredFleet = useMemo(
    () =>
      fleetFilter === 'All'
        ? liveFleet
        : liveFleet.filter((v) => v.category === fleetFilter),
    [fleetFilter, liveFleet]
  );

  const openBookingWithDraft = (draft: BookingDraft | null) => {
    setBookingDraft(draft);
    setDrawerOpen(true);
  };

  const handleProceedWithEstimate = (estimate: EstimatorResult) => {
    openBookingWithDraft({
      tripType: estimate.tripType,
      pickup: estimate.pickup,
      destination: estimate.destination,
      travelDate: estimate.travelDate,
      vehicleName: estimate.vehicleName,
      estimatedFare: estimate.estimatedFare,
      notes: estimate.fareSummary,
    });
  };

  const handleBookPackage = (tour: TourPackage) => {
    setSelectedTour(null);
    openBookingWithDraft({
      tripType: 'Tour Package',
      pickup: tour.routeStops[0] || 'Jaipur',
      destination: tour.title,
      travelDate: '',
      vehicleName: 'Toyota Innova Crysta',
      estimatedFare: tour.startingPrice * 2,
      notes: `${tour.duration} (${tour.region}) — ${tour.vehicleClass}`,
    });
  };

  const handleSaveEnquiry = (enquiry: SavedEnquiry) => {
    setSavedEnquiries((prev) => [enquiry, ...prev]);
    if (isSupabaseConfigured) {
      void insertEnquiryToDb(enquiry).catch(() => {
        // Keep local copy even if network is offline
      });
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const digits = ctPhone.replace(/\D/g, '');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (ctName.trim().length < 2) {
      setCtError('Please enter your name.');
      return;
    }
    if (digits.length < 10) {
      setCtError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!emailRegex.test(ctEmail.trim())) {
      setCtError('Please enter a valid email address so we can reply with a quote.');
      return;
    }
    if (ctMessage.trim().length < 10) {
      setCtError('Please include a brief note about your travel dates, cities, or group size.');
      return;
    }

    setCtError('');
    const ref = `ST-${Math.floor(100000 + Math.random() * 900000)}`;
    const enquiry: SavedEnquiry = {
      id: `${Date.now()}`,
      reference: ref,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      name: ctName.trim(),
      phone: ctPhone.trim(),
      email: ctEmail.trim(),
      tripType: 'Tour Package',
      pickup: 'Direct Contact Form',
      destination: ctSubject,
      travelDate: 'Flexible',
      vehicleName: 'To be confirmed',
      passengers: 2,
      notes: ctMessage.trim(),
    };

    handleSaveEnquiry(enquiry);
    setCtReference(ref);
    setCtName('');
    setCtPhone('');
    setCtEmail('');
    setCtMessage('');
  };

  useEffect(() => {
    const t = siteContent.theme || DEFAULT_SITE_CONTENT.theme!;
    const root = document.documentElement;
    root.style.setProperty('--theme-accent', t.accentColor);
    root.style.setProperty('--theme-accent-hover', t.accentHover);
    root.style.setProperty('--theme-accent-text', t.accentText);
    root.style.setProperty('--theme-accent-soft', t.accentSoft);
    root.style.setProperty('--theme-accent-border', t.accentBorder);
    root.style.setProperty('--theme-page-bg', t.pageBg);
    root.style.setProperty('--theme-dark-bg', t.darkBg);
    root.style.setProperty('--theme-accent-glow', `${t.accentColor}20`);
  }, [siteContent.theme]);

  return (
    <div id="home" className="customer-themed min-h-screen text-slate-900 flex flex-col">
      <div
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
        className="theme-progress-bar fixed top-0 left-0 right-0 h-[2.5px] z-50 origin-left transition-transform duration-75"
      />
      <Header
        brandName={siteContent.brandName}
        onOpenBooking={() => openBookingWithDraft(null)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="theme-hero-glow relative overflow-hidden">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-1 animate-fade-up">
                <div>
                  <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-xs font-medium text-amber-900 mb-5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    {siteContent.heroEyebrow}
                  </p>
                  <h1
                    className="font-editorial font-bold text-slate-900 tracking-tight leading-[1.08]"
                    style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
                  >
                    {siteContent.heroTitle}
                  </h1>
                  <p className="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-[50ch]">
                    {siteContent.heroDescription}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200/80 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#packages"
                      className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-xl shadow-md shadow-slate-900/10 hover:shadow-lg hover:shadow-amber-700/20 transition-all duration-150 whitespace-nowrap shrink-0"
                    >
                      Explore Tour Packages
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#fleet"
                      className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      View Fleet Tariffs
                    </a>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-ring" />
                      Verified Chauffeurs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      Transparent Km Logs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      24/7 Live Dispatch
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 animate-fade-up" style={{ animationDelay: '90ms' }}>
                <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 shadow-xl shadow-slate-900/10">
                  <SafeImage
                    src={siteContent.heroImage || HERO_IMAGE}
                    alt="Pearl-white luxury touring SUV cruising along a scenic Rajasthan mountain highway at golden hour"
                    fallbackTitle="Chauffeur-Driven India Highway Journeys"
                    priority
                    className="w-full h-full object-cover animate-ken-burns"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-950/55 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white">
                    <p className="text-xs sm:text-sm font-medium text-white">
                      {siteContent.heroRoutesTag}
                    </p>
                    <p className="font-mono text-xs text-amber-300 tabular-nums">
                      24/7 Dispatch · {contactInfo.dispatchPhone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Instant Fare Estimator */}
        <div className="animate-fade-up" style={{ animationDelay: '160ms' }}>
          <FareEstimator
            vehicles={liveFleet}
            fareRules={fareRules}
            onProceedWithEstimate={handleProceedWithEstimate}
          />
        </div>

        {/* Services Section */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-amber-800 mb-2">
                {siteContent.servicesEyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                {siteContent.servicesTitle}
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-sm">
              {siteContent.servicesDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-flow-dense gap-5">
            {siteContent.serviceCards.map((cardContent, idx) => (
              <Reveal
                key={cardContent.id || idx}
                delayMs={idx * 70}
                className={cardContent.spanWide ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'}
              >
                <article className="group h-full bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:border-amber-300/80 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/5">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200/70 font-mono text-xs font-medium text-amber-800 mb-4 tabular-nums">
                      {cardContent.number || `${String(idx + 1).padStart(2, '0')}.`}
                    </span>
                    <h3 className="text-xl font-semibold text-slate-900 tracking-tight">
                      {cardContent.title}
                    </h3>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-[64ch]">
                      {cardContent.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">{cardContent.deliverable}</p>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingWithDraft({
                          tripType: cardContent.tripType || 'Outstation',
                          pickup: 'Jaipur',
                          destination: cardContent.title,
                          travelDate: '',
                          vehicleName: 'Toyota Innova Crysta',
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Request quote
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Holiday Packages Section */}
        <section id="packages" className="bg-white border-y border-slate-200/80 py-20 lg:py-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-amber-800 mb-2">
                  {siteContent.packagesEyebrow}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  {siteContent.packagesTitle}
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter tour packages by category"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto"
              >
                {PACKAGE_CATEGORIES.map((category) => {
                  const active = pkgFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPkgFilter(category)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPackages.length === 0 ? (
                <div className="md:col-span-2 lg:col-span-3 bg-[#f8f9fa] border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
                  No tour packages published in this category yet.
                </div>
              ) : (
                filteredPackages.map((pkg, idx) => (
                  <Reveal key={pkg.id} delayMs={(idx % 3) * 70}>
                    <article className="group h-full bg-[#f8f9fa] border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-amber-300/80 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedTour(pkg)}
                          className="block w-full aspect-[4/3] overflow-hidden text-left cursor-pointer group"
                        >
                          {pkg.image ? (
                            <SafeImage
                              src={pkg.image}
                              alt={pkg.imageAlt}
                              fallbackTitle={pkg.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <RouteMapCard
                              stops={pkg.routeStops}
                              region={pkg.region}
                              duration={pkg.duration}
                            />
                          )}
                        </button>

                        <div className="p-6">
                          <p className="text-xs text-slate-500">
                            {pkg.duration} · {pkg.category}
                            {pkg.vehicleClass ? ` · ${pkg.vehicleClass}` : ''}
                          </p>
                          <h3 className="mt-2 font-editorial text-xl font-bold text-slate-900 leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedTour(pkg)}
                              className="text-left hover:text-amber-800 transition-colors cursor-pointer"
                            >
                              {pkg.title}
                            </button>
                          </h3>
                          <p className="mt-1 text-xs font-medium text-slate-600">{pkg.region}</p>
                          <p className="mt-3 text-sm text-slate-600 leading-relaxed">{pkg.summary}</p>
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-4 border-t border-slate-200/70 flex items-center justify-between gap-4">
                        <div>
                          <span className="block text-[11px] text-slate-500">From (per person)</span>
                          <span className="font-mono text-base font-medium text-slate-900 tabular-nums">
                            ₹{pkg.startingPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedTour(pkg)}
                          className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-300 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View Itinerary
                        </button>
                      </div>
                    </article>
                  </Reveal>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Fleet Section */}
        <section id="fleet" className="max-w-[1200px] mx-auto px-5 sm:px-6 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-amber-800 mb-2">
                  {siteContent.fleetEyebrow}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  {siteContent.fleetTitle}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {siteContent.fleetDescription}
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                <div>
                  <dt className="text-xs text-slate-500">Outstation minimum</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
                    250 km / day
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Highway tolls &amp; taxes</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    Actual FASTag receipts
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Chauffeur credentials</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    Police-verified · 5+ yrs exp.
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Booking advance</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
                    20% refundable
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={siteContent.fleetImage || FLEET_IMAGE}
                  alt="Pristine metallic silver executive touring MPV parked neatly at a limestone hotel porte-cochere"
                  fallbackTitle="Executive AC Touring Fleet"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Standard Outstation &amp; Local Tariff
            </h3>
            <div
              role="tablist"
              aria-label="Filter fleet by vehicle class"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
            >
              {FLEET_CATEGORIES.map((category) => {
                const active = fleetFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFleetFilter(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFleet.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
                No vehicles currently available in this class.
              </div>
            ) : (
              filteredFleet.map((vehicle, idx) => (
                <Reveal key={vehicle.id} delayMs={(idx % 3) * 70}>
                  <article className="h-full bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-all duration-200 hover:border-slate-300 hover:-translate-y-1 hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                        <span>{vehicle.category}</span>
                        <span className="font-mono tabular-nums">{vehicle.seats}</span>
                      </div>

                      {vehicle.image ? (
                        <div className="overflow-hidden rounded-lg mb-5 bg-[#f8f9fa] aspect-[16/9]">
                          <SafeImage
                            src={vehicle.image}
                            alt={vehicle.name}
                            fallbackTitle={vehicle.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="py-3 px-2 bg-[#f8f9fa] rounded-lg mb-5">
                          <VehicleSilhouette type={vehicle.silhouetteType} />
                        </div>
                      )}

                      <h4 className="text-lg font-semibold text-slate-900">{vehicle.name}</h4>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{vehicle.idealFor}</p>

                      <dl className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Outstation rate</dt>
                          <dd className="font-mono font-medium text-slate-900 tabular-nums">
                            ₹{vehicle.ratePerKm} / km
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">
                            {vehicle.localPackageLabel || 'Local 8 hr / 80 km'}
                          </dt>
                          <dd className="font-mono font-medium text-slate-900 tabular-nums">
                            ₹{vehicle.localPackage8Hr.toLocaleString('en-IN')}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Driver allowance</dt>
                          <dd className="font-mono text-slate-700 tabular-nums">
                            ₹{vehicle.driverAllowancePerDay} / day
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Luggage space</dt>
                          <dd className="text-slate-700">{vehicle.luggage}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          openBookingWithDraft({
                            tripType: 'Outstation',
                            pickup: 'Jaipur',
                            destination: 'Outstation Rental',
                            travelDate: '',
                            vehicleName: vehicle.name,
                            notes: `Selected ${vehicle.name} at ₹${vehicle.ratePerKm}/km`,
                          })
                        }
                        className="w-full py-2.5 px-4 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-lg transition-colors duration-150 cursor-pointer"
                      >
                        Book {vehicle.name.split(' ')[0]} {vehicle.name.split(' ')[1] || ''}
                      </button>
                    </div>
                  </article>
                </Reveal>
              ))
            )}
          </div>
        </section>

        {/* About & Testimonials Section */}
        <section
          id="about"
          className="theme-dark-section text-slate-100 py-20 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-slate-800">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-amber-400 mb-2">
                  {siteContent.aboutEyebrow}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {siteContent.aboutTitle}
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-slate-300 leading-relaxed tracking-[0.01em]">
                <p>{siteContent.aboutPara1}</p>
                <p>{siteContent.aboutPara2}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-12 border-b border-slate-800">
              {siteContent.stats.map((stat, idx) => (
                <Reveal key={`${stat.label}-${idx}`} delayMs={idx * 70}>
                  <div>
                    <p className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {stat.label}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="pt-12">
              <div className="flex items-center justify-between gap-4 mb-6">
                <p className="text-xs font-medium text-slate-400">
                  Recent Traveller Feedback ({siteContent.testimonials.length})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollFeedback('left')}
                    aria-label="Scroll feedback left"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-700 bg-slate-800/70 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollFeedback('right')}
                    aria-label="Scroll feedback right"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-700 bg-slate-800/70 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div
                ref={feedbackScrollRef}
                className="custom-scrollbar flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
              >
                {siteContent.testimonials.map((item, idx) => (
                  <Reveal
                    key={item.id}
                    delayMs={idx * 60}
                    className="min-w-[85%] sm:min-w-[47%] lg:min-w-[32%] shrink-0 snap-start"
                  >
                    <figure className="h-full bg-slate-800/50 backdrop-blur-xs border border-slate-700/70 hover:border-amber-500/40 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1">
                      <blockquote className="text-sm text-slate-200 leading-relaxed">
                        “{item.quote}”
                      </blockquote>
                      <figcaption className="mt-6 pt-4 border-t border-slate-700/80">
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact & FAQ Section */}
        <section id="contact" className="max-w-[1200px] mx-auto px-5 sm:px-6 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-amber-800 mb-2">
                {siteContent.contactEyebrow}
              </p>
              <h2 className="font-editorial text-3xl font-bold text-slate-900 tracking-tight mb-8">
                {siteContent.contactTitle}
              </h2>

              <div className="custom-scrollbar max-h-[420px] overflow-y-auto pr-2 divide-y divide-slate-200 border-y border-slate-200">
                {siteContent.faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-sm sm:text-[15px] font-semibold text-slate-900">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-amber-700' : ''
                            }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-5 text-sm text-slate-600 leading-relaxed pr-6">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              {siteContent.faqs.length > 4 && (
                <p className="mt-2 text-[11px] text-slate-400">
                  Scroll inside the list to view all {siteContent.faqs.length} questions.
                </p>
              )}

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1.5">
                    24/7 Booking &amp; WhatsApp Desk
                  </p>
                  <a
                    href={`tel:${contactInfo.dispatchPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 font-mono text-sm font-medium text-slate-900 hover:text-amber-800 tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-amber-700" />
                    {contactInfo.dispatchPhone}
                  </a>
                  <p className="mt-2">
                    <a
                      href={`mailto:${contactInfo.dispatchEmail}`}
                      className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
                    >
                      <Mail className="w-4 h-4 text-slate-400" />
                      {contactInfo.dispatchEmail}
                    </a>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Head Dispatch Offices</p>
                  <div className="flex items-start gap-2 text-sm text-slate-600 leading-relaxed">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    <span>
                      {contactInfo.jaipurOffice}
                      {contactInfo.delhiOffice ? ` · Branch Desk: ${contactInfo.delhiOffice}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
                <h3 className="font-editorial text-2xl font-bold text-slate-900">
                  {siteContent.contactFormTitle}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {siteContent.contactFormDescription}
                </p>

                {ctReference ? (
                  <div className="mt-6 border border-emerald-200 bg-emerald-50/50 rounded-xl p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Message received — Reference {ctReference}
                        </p>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                          Our travel coordinator has logged your request and will contact you shortly
                          with vehicle availability and pricing.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCtReference(null)}
                      className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-6 space-y-4" noValidate>
                    {ctError && (
                      <div
                        role="alert"
                        className="px-4 py-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg"
                      >
                        {ctError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="ct-name"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Your Name *
                        </label>
                        <input
                          id="ct-name"
                          type="text"
                          required
                          value={ctName}
                          onChange={(e) => setCtName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] text-slate-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ct-phone"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="ct-phone"
                          type="tel"
                          required
                          value={ctPhone}
                          onChange={(e) => setCtPhone(e.target.value)}
                          placeholder="+91 98XXX XXXXX"
                          className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] text-slate-900 tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="ct-email"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Email Address *
                        </label>
                        <input
                          id="ct-email"
                          type="email"
                          required
                          value={ctEmail}
                          onChange={(e) => setCtEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] text-slate-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ct-subject"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Enquiry Topic
                        </label>
                        <select
                          id="ct-subject"
                          value={ctSubject}
                          onChange={(e) => setCtSubject(e.target.value)}
                          className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] text-slate-900"
                        >
                          <option value="Custom Outstation or Holiday Quote">
                            Custom Holiday / Outstation
                          </option>
                          <option value="Airport Pickup / Drop">Airport Pickup / Drop</option>
                          <option value="Tempo Traveller / Coach Charter">
                            Tempo Traveller / Coach
                          </option>
                          <option value="Corporate or Wedding Fleet">
                            Corporate / Wedding Fleet
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ct-msg"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Itinerary Details *
                      </label>
                      <textarea
                        id="ct-msg"
                        rows={4}
                        required
                        value={ctMessage}
                        onChange={(e) => setCtMessage(e.target.value)}
                        placeholder="Share pickup city, destination, tentative travel dates, and number of travellers..."
                        className="w-full p-3.5 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] text-slate-900 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-5 text-sm font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors duration-150 cursor-pointer"
                    >
                      Submit Inquiry
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
            <div>
              <a href="#home" className="font-editorial text-xl font-bold text-slate-900">
                {siteContent.brandName}
              </a>
              <p className="mt-3 text-xs text-slate-600 leading-relaxed max-w-xs">
                {siteContent.footerDescription}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-900 mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <a href="#home" className="hover:text-slate-900">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#packages" className="hover:text-slate-900">
                    Tour Packages
                  </a>
                </li>
                <li>
                  <a href="#fleet" className="hover:text-slate-900">
                    Fleet &amp; Tariffs
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-slate-900">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-slate-900">
                    Contact &amp; FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-900 mb-3">Popular Routes</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                {siteContent.popularRoutes.map((route, idx) => (
                  <li key={`${route.label}-${idx}`}>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingWithDraft({
                          tripType: 'Outstation',
                          pickup: route.pickup,
                          destination: route.destination,
                          travelDate: '',
                          vehicleName: 'Toyota Innova Crysta',
                        })
                      }
                      className="hover:text-amber-800 text-left transition-colors cursor-pointer"
                    >
                      {route.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-900 mb-3">Dispatch &amp; Enquiries</h4>
              <p className="font-mono text-xs text-slate-800 tabular-nums">
                {contactInfo.dispatchPhone}
              </p>
              <p className="text-xs text-slate-600 mt-1">{contactInfo.dispatchEmail}</p>
              <p className="text-xs text-slate-500 mt-3">{siteContent.footerHoursText}</p>
              {savedEnquiries.length > 0 && (
                <button
                  type="button"
                  onClick={() => openBookingWithDraft(null)}
                  className="mt-3 text-xs font-medium text-amber-800 hover:underline cursor-pointer"
                >
                  View Saved Enquiries ({savedEnquiries.length})
                </button>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {siteContent.brandName}. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Booking &amp; Cancellation Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Quick Quote Button */}
      <button
        type="button"
        onClick={() => openBookingWithDraft(null)}
        aria-label="Open quick trip quote desk"
        className="btn-shimmer animate-float-gentle fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-amber-900/25 hover:shadow-xl hover:scale-[1.04] active:scale-[0.98] transition-all duration-150 cursor-pointer"
      >
        <MessageSquare className="w-4 h-4" />
        <span className="whitespace-nowrap">Quick Quote</span>
      </button>

      {/* Modals & Drawers */}
      <Suspense fallback={null}>
        {selectedTour && (
          <PackageModal
            tour={selectedTour}
            onClose={() => setSelectedTour(null)}
            onBookPackage={handleBookPackage}
          />
        )}

        {drawerOpen && (
          <BookingDrawer
            open={drawerOpen}
            initialDraft={bookingDraft}
            savedEnquiries={savedEnquiries}
            vehicles={liveFleet}
            onClose={() => setDrawerOpen(false)}
            onSaveEnquiry={handleSaveEnquiry}
            onDeleteEnquiry={(id) =>
              setSavedEnquiries((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}

        {legalDoc && <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />}
      </Suspense>
    </div>
  );
}

export default App;
