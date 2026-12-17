import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CalendarCheck,
  Car,
  Check,
  ClipboardList,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Route,
  Search,
  Settings,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_CONTENT, INITIAL_SETTINGS, THEME_PRESETS } from './data/adminData';
import { db, isSupabaseConfigured } from './lib/supabaseDb';
import type {
  AdminDriver,
  AdminEnquiry,
  AdminPackage,
  AdminSettings,
  AdminTab,
  AdminVehicle,
  CarTripLog,
  DriverStatus,
  EnquiryStatus,
  SiteContent,
  SiteTheme,
  TripPaymentStatus,
  VehicleStatus,
} from './types';

const CUSTOMER_URL = import.meta.env.VITE_CUSTOMER_URL || 'http://localhost:5173';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  Quoted: 'bg-sky-50 text-sky-800 border-sky-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-800 border-red-200',
};

const VEHICLE_BADGE: Record<VehicleStatus, string> = {
  Available: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'On Trip': 'bg-amber-50 text-amber-800 border-amber-200',
  Maintenance: 'bg-slate-100 text-slate-700 border-slate-300',
};

const DRIVER_BADGE: Record<DriverStatus, string> = {
  Available: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'On Duty': 'bg-amber-50 text-amber-800 border-amber-200',
  'On Leave': 'bg-slate-100 text-slate-700 border-slate-300',
};

const PAYMENT_BADGE: Record<TripPaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Partial: 'bg-amber-50 text-amber-800 border-amber-200',
  Pending: 'bg-red-50 text-red-700 border-red-200',
};

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function formatWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function buildWhatsAppMessage(item: AdminEnquiry, dispatchPhone: string): string {
  const fareLine = item.estimatedFare
    ? `Tariff: INR ${item.estimatedFare.toLocaleString('en-IN')}`
    : '';

  if (item.status === 'Confirmed') {
    const driverContact = item.assignedChauffeurPhone
      ? `${item.assignedChauffeur} (${item.assignedChauffeurPhone})`
      : item.assignedChauffeur;

    return [
      `*Tours & Travels — Booking CONFIRMED (${item.reference})*`,
      `Hello ${item.name}, your trip is confirmed!`,
      `Route: ${item.pickup} -> ${item.destination}`,
      `Date: ${item.travelDate} | Guests: ${item.passengers}`,
      `Vehicle: ${item.vehicleName} (${item.vehicleReg})`,
      `Driver: ${driverContact}`,
      fareLine,
      `24/7 Dispatch Desk: ${dispatchPhone}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (item.status === 'Quoted') {
    return [
      `*Tours & Travels — Trip Quote (${item.reference})*`,
      `Hello ${item.name}, thank you for contacting us.`,
      `Route: ${item.pickup} -> ${item.destination}`,
      `Date: ${item.travelDate} | Guests: ${item.passengers}`,
      `Vehicle: ${item.vehicleName}`,
      fareLine,
      `Reply to confirm your booking or call ${dispatchPhone}.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (item.status === 'Cancelled') {
    return [
      `*Tours & Travels — Booking Cancelled (${item.reference})*`,
      `Hello ${item.name}, your booking for ${item.pickup} -> ${item.destination} (${item.travelDate}) has been cancelled.`,
      `For any assistance or rebooking, please call ${dispatchPhone}.`,
    ].join('\n');
  }

  return [
    `*Tours & Travels — Enquiry Received (${item.reference})*`,
    `Hello ${item.name}, we have received your enquiry for ${item.pickup} -> ${item.destination} (${item.travelDate}).`,
    `Vehicle: ${item.vehicleName} | Guests: ${item.passengers}`,
    fareLine,
    `Our dispatch desk (${dispatchPhone}) will share availability shortly.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function App() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>(() =>
    isSupabaseConfigured ? [] : loadState('surya_admin_enquiries_v1', [])
  );
  const [drivers, setDrivers] = useState<AdminDriver[]>(() =>
    isSupabaseConfigured ? [] : loadState('surya_admin_drivers_v1', [])
  );
  const [fleet, setFleet] = useState<AdminVehicle[]>(() =>
    isSupabaseConfigured ? [] : loadState('surya_admin_fleet_v1', [])
  );
  const [tripLogs, setTripLogs] = useState<CarTripLog[]>(() =>
    isSupabaseConfigured ? [] : loadState('surya_admin_trip_logs_v1', [])
  );
  const [packages, setPackages] = useState<AdminPackage[]>(() =>
    isSupabaseConfigured ? [] : loadState('surya_admin_packages_v1', [])
  );
  const [settings, setSettings] = useState<AdminSettings>(() =>
    loadState('surya_admin_settings_v1', INITIAL_SETTINGS)
  );

  // Filters & UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [syncOnline, setSyncOnline] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Reports filter state (Daily + Monthly)
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));

  // Enquiry Edit & Add
  const [editingEnquiryId, setEditingEnquiryId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPickup, setNewPickup] = useState('Jaipur');
  const [newDest, setNewDest] = useState('Udaipur');
  const [newVehicle, setNewVehicle] = useState('Toyota Innova Crysta');
  const [newDate, setNewDate] = useState('2026-12-15');

  // Trip Log Add / Edit
  const [showAddTripLog, setShowAddTripLog] = useState(false);
  const [editingTripLogId, setEditingTripLogId] = useState<string | null>(null);
  const [logRef, setLogRef] = useState('');
  const [logVehicleReg, setLogVehicleReg] = useState('RJ-14-TD-4821');
  const [logDriverId, setLogDriverId] = useState('drv-1');
  const [logRoute, setLogRoute] = useState('Jaipur → Udaipur → Jaipur');
  const [logDepDate, setLogDepDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logDepTime, setLogDepTime] = useState('07:00');
  const [logStartKm, setLogStartKm] = useState(64280);
  const [logRetDate, setLogRetDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logRetTime, setLogRetTime] = useState('20:00');
  const [logEndKm, setLogEndKm] = useState(65070);
  const [logToll, setLogToll] = useState(1250);
  const [logBhatta, setLogBhatta] = useState(800);
  const [logExpense, setLogExpense] = useState(3500);
  const [logBill, setLogBill] = useState(17060);
  const [logPayStatus, setLogPayStatus] = useState<TripPaymentStatus>('Pending');
  const [logRemarks, setLogRemarks] = useState('');

  // Driver Add
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [drvName, setDrvName] = useState('');
  const [drvPhone, setDrvPhone] = useState('');
  const [drvLicense, setDrvLicense] = useState('');
  const [drvExp, setDrvExp] = useState(5);

  // Car Add
  const [showAddCar, setShowAddCar] = useState(false);
  const [carName, setCarName] = useState('');
  const [carCategory, setCarCategory] = useState<AdminVehicle['category']>('SUVs & MUVs');
  const [carReg, setCarReg] = useState('');
  const [carSeats, setCarSeats] = useState('6+1 Passengers');
  const [carRate, setCarRate] = useState(19);
  const [carDriverId, setCarDriverId] = useState<string>('');
  const [carImage, setCarImage] = useState('');
  const [contentSaved, setContentSaved] = useState(false);

  // Package Add
  const [showAddPackage, setShowAddPackage] = useState(false);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgRegion, setPkgRegion] = useState('');
  const [pkgCategory, setPkgCategory] = useState<AdminPackage['category']>('Heritage');
  const [pkgDuration, setPkgDuration] = useState('4 Days / 3 Nights');
  const [pkgPrice, setPkgPrice] = useState(14500);
  const [pkgVehicleClass, setPkgVehicleClass] = useState('');
  const [pkgSummary, setPkgSummary] = useState('');
  const [pkgImage, setPkgImage] = useState('');

  const patchTimersRef = useRef<Record<string, number>>({});

  const queuePatch = useCallback((key: string, fn: () => Promise<unknown>, immediate = false) => {
    if (!isSupabaseConfigured) return;
    if (patchTimersRef.current[key]) {
      window.clearTimeout(patchTimersRef.current[key]);
    }
    if (immediate) {
      void fn().catch(() => {});
      return;
    }
    patchTimersRef.current[key] = window.setTimeout(() => {
      delete patchTimersRef.current[key];
      void fn().catch(() => {});
    }, 250);
  }, []);

  const syncAllFromServer = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setIsSyncing(true);
    try {
      const [enqData, drvData, fltData, logData, pkgData, setData] = await Promise.all([
        db.listEnquiries(),
        db.listDrivers(),
        db.listFleet(),
        db.listTripLogs(),
        db.listPackages(),
        db.getSettings(),
      ]);
      setEnquiries((prev) =>
        editingEnquiryId
          ? enqData.map((item) =>
              item.id === editingEnquiryId
                ? prev.find((p) => p.id === editingEnquiryId) || item
                : item
            )
          : enqData
      );
      setDrivers(drvData);
      setFleet(fltData);
      setTripLogs((prev) =>
        editingTripLogId
          ? logData.map((item) =>
              item.id === editingTripLogId
                ? prev.find((p) => p.id === editingTripLogId) || item
                : item
            )
          : logData
      );
      setPackages(pkgData);
      if (setData && setData.dispatchPhone) setSettings(setData);
      setSyncOnline(true);
    } catch {
      setSyncOnline(false);
    } finally {
      setIsSyncing(false);
    }
  }, [editingEnquiryId, editingTripLogId]);

  useEffect(() => {
    void syncAllFromServer();
  }, [syncAllFromServer]);

  useEffect(() => {
    window.localStorage.setItem('surya_admin_enquiries_v1', JSON.stringify(enquiries));
  }, [enquiries]);
  useEffect(() => {
    window.localStorage.setItem('surya_admin_drivers_v1', JSON.stringify(drivers));
  }, [drivers]);
  useEffect(() => {
    window.localStorage.setItem('surya_admin_fleet_v1', JSON.stringify(fleet));
  }, [fleet]);
  useEffect(() => {
    window.localStorage.setItem('surya_admin_trip_logs_v1', JSON.stringify(tripLogs));
  }, [tripLogs]);
  useEffect(() => {
    window.localStorage.setItem('surya_admin_packages_v1', JSON.stringify(packages));
  }, [packages]);
  useEffect(() => {
    window.localStorage.setItem('surya_admin_settings_v1', JSON.stringify(settings));
  }, [settings]);

  const driverById = useMemo(() => {
    const map = new Map<string, AdminDriver>();
    drivers.forEach((d) => map.set(d.id, d));
    return map;
  }, [drivers]);

  const stats = useMemo(() => {
    const confirmed = enquiries.filter((e) => e.status === 'Confirmed').length;
    const pending = enquiries.filter((e) => e.status === 'New' || e.status === 'Quoted').length;
    const availableVehicles = fleet.filter((v) => v.status === 'Available').length;
    const availableDrivers = drivers.filter((d) => d.status === 'Available').length;
    const totalTripKm = tripLogs.reduce((acc, t) => acc + Math.max(0, t.endKm - t.startKm), 0);
    const totalTripRevenue = tripLogs.reduce((acc, t) => acc + t.totalBillAmount, 0);
    return {
      confirmed,
      pending,
      availableVehicles,
      availableDrivers,
      totalTripKm,
      totalTripRevenue,
    };
  }, [enquiries, fleet, drivers, tripLogs]);

  // Driver Daily & Monthly Report
  const driverReport = useMemo(() => {
    return drivers.map((drv) => {
      const assignedCar = fleet.find((v) => v.assignedDriverId === drv.id);
      const drvLogs = tripLogs.filter(
        (t) =>
          t.driverId === drv.id ||
          t.driverName.trim().toLowerCase() === drv.name.trim().toLowerCase()
      );
      const dayLogs = drvLogs.filter((t) => t.departureDate === reportDate);
      const monthLogs = drvLogs.filter((t) => t.departureDate.startsWith(reportMonth));
      const dayKm = dayLogs.reduce((acc, t) => acc + Math.max(0, t.endKm - t.startKm), 0);
      const monthKm = monthLogs.reduce((acc, t) => acc + Math.max(0, t.endKm - t.startKm), 0);
      return {
        driver: drv,
        assignedCarReg: assignedCar ? assignedCar.regNumber : 'Unassigned',
        dayTrips: dayLogs.length,
        dayKm,
        monthTrips: monthLogs.length,
        monthKm,
      };
    });
  }, [drivers, fleet, tripLogs, reportDate, reportMonth]);

  // Car Monthly Running Report
  const carMonthlyReport = useMemo(() => {
    return fleet.map((car) => {
      const monthLogs = tripLogs.filter(
        (t) =>
          t.departureDate.startsWith(reportMonth) &&
          (t.vehicleId === car.id || t.vehicleReg === car.regNumber)
      );
      const monthKm = monthLogs.reduce((acc, t) => acc + Math.max(0, t.endKm - t.startKm), 0);
      const monthBilling = monthLogs.reduce((acc, t) => acc + t.totalBillAmount, 0);
      const assignedDrv = car.assignedDriverId ? driverById.get(car.assignedDriverId) : null;
      return {
        car,
        driverName: assignedDrv ? assignedDrv.name : 'Unassigned',
        trips: monthLogs.length,
        km: monthKm,
        billing: monthBilling,
      };
    });
  }, [fleet, tripLogs, reportMonth, driverById]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.pickup.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiries, statusFilter, searchQuery]);

  // Enquiry Handlers
  const handleUpdateEnquiry = (id: string, patch: Partial<AdminEnquiry>) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    const immediate = 'status' in patch || 'vehicleReg' in patch;
    queuePatch(`enq-${id}`, () => db.updateEnquiry(id, patch), immediate);
  };

  // Assigning a Car automatically links its registered Driver + Driver Phone!
  const handleAssignCarToEnquiry = (enquiryId: string, regNumber: string) => {
    const car = fleet.find((v) => v.regNumber === regNumber);
    if (!car) {
      handleUpdateEnquiry(enquiryId, {
        vehicleReg: regNumber || 'Pending',
      });
      return;
    }
    const drv = car.assignedDriverId ? driverById.get(car.assignedDriverId) : null;
    handleUpdateEnquiry(enquiryId, {
      vehicleReg: car.regNumber,
      vehicleName: car.name,
      assignedChauffeur: drv ? drv.name : 'Unassigned',
      assignedChauffeurPhone: drv ? drv.phone : '',
    });
  };

  const handleDeleteEnquiry = (id: string) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    if (isSupabaseConfigured) void db.deleteEnquiry(id).catch(() => {});
  };

  const handleCopyDispatch = async (item: AdminEnquiry) => {
    const msg = buildWhatsAppMessage(item, settings.dispatchPhone);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleAddManualEnquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const ref = `ST-${Math.floor(100000 + Math.random() * 900000)}`;
    const car = fleet.find((v) => v.name === newVehicle);
    const drv = car?.assignedDriverId ? driverById.get(car.assignedDriverId) : null;
    const created: AdminEnquiry = {
      id: `enq-${Date.now()}`,
      reference: ref,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      name: newName.trim(),
      phone: newPhone.trim(),
      email: '',
      tripType: 'Outstation',
      pickup: newPickup,
      destination: newDest,
      travelDate: newDate,
      vehicleName: newVehicle,
      passengers: 4,
      notes: 'Logged manually by Dispatch Desk',
      status: 'New',
      assignedChauffeur: drv ? drv.name : 'Unassigned',
      assignedChauffeurPhone: drv ? drv.phone : '',
      vehicleReg: car ? car.regNumber : 'Pending',
    };
    setEnquiries((prev) => [created, ...prev]);
    if (isSupabaseConfigured) void db.createEnquiry(created).catch(() => {});
    setNewName('');
    setNewPhone('');
    setShowAddForm(false);
  };

  // Trip Log Handlers
  const handleAddTripLog = (e: FormEvent) => {
    e.preventDefault();
    const matchedCar = fleet.find((v) => v.regNumber === logVehicleReg);
    const matchedDrv = driverById.get(logDriverId);
    const created: CarTripLog = {
      id: `log-${Date.now()}`,
      bookingRef: logRef.trim() || `ST-${Math.floor(100000 + Math.random() * 900000)}`,
      vehicleId: matchedCar?.id,
      vehicleName: matchedCar ? matchedCar.name : 'Touring Vehicle',
      vehicleReg: logVehicleReg,
      driverId: matchedDrv?.id,
      driverName: matchedDrv ? matchedDrv.name : 'Unassigned',
      route: logRoute.trim() || 'Outstation Trip',
      departureDate: logDepDate,
      departureTime: logDepTime,
      startKm: Number(logStartKm) || 0,
      returnDate: logRetDate,
      returnTime: logRetTime,
      endKm: Number(logEndKm) || 0,
      tollAmount: Number(logToll) || 0,
      driverAllowance: Number(logBhatta) || 0,
      fuelOrOtherExpense: Number(logExpense) || 0,
      totalBillAmount: Number(logBill) || 0,
      paymentStatus: logPayStatus,
      remarks: logRemarks.trim(),
    };
    setTripLogs((prev) => [created, ...prev]);
    if (isSupabaseConfigured) void db.createTripLog(created).catch(() => {});
    setLogRef('');
    setLogRemarks('');
    setShowAddTripLog(false);
  };

  const handleUpdateTripLog = (id: string, patch: Partial<CarTripLog>) => {
    setTripLogs((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const immediate = 'paymentStatus' in patch;
    queuePatch(`log-${id}`, () => db.updateTripLog(id, patch), immediate);
  };

  const handleDeleteTripLog = (id: string) => {
    setTripLogs((prev) => prev.filter((t) => t.id !== id));
    if (isSupabaseConfigured) void db.deleteTripLog(id).catch(() => {});
  };

  // Driver Handlers
  const handleAddDriver = (e: FormEvent) => {
    e.preventDefault();
    if (!drvName.trim() || !drvPhone.trim()) return;
    const created: AdminDriver = {
      id: `drv-${Date.now()}`,
      name: drvName.trim(),
      phone: drvPhone.trim(),
      licenseNo: drvLicense.trim() || 'RJ14-PENDING',
      experienceYears: Number(drvExp) || 5,
      policeVerified: true,
      hillCertified: false,
      status: 'Available',
    };
    setDrivers((prev) => [created, ...prev]);
    if (isSupabaseConfigured) void db.createDriver(created).catch(() => {});
    setDrvName('');
    setDrvPhone('');
    setDrvLicense('');
    setShowAddDriver(false);
  };

  const handleUpdateDriver = (id: string, patch: Partial<AdminDriver>) => {
    setDrivers((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    const immediate =
      'status' in patch || 'policeVerified' in patch || 'hillCertified' in patch;
    queuePatch(`drv-${id}`, () => db.updateDriver(id, patch), immediate);
  };

  const handleDeleteDriver = (id: string) => {
    setDrivers((prev) => prev.filter((d) => d.id !== id));
    // Set assignedDriverId = null on any car that had this driver
    setFleet((prev) =>
      prev.map((c) => (c.assignedDriverId === id ? { ...c, assignedDriverId: null } : c))
    );
    if (isSupabaseConfigured) void db.deleteDriver(id).catch(() => {});
  };

  // Fleet Handlers
  const handleAddCar = (e: FormEvent) => {
    e.preventDefault();
    if (!carName.trim() || !carReg.trim()) return;
    const silhouetteMap: Record<AdminVehicle['category'], AdminVehicle['silhouetteType']> = {
      Sedans: 'sedan',
      'SUVs & MUVs': 'suv',
      'Tempo Travellers': 'van',
      Coaches: 'coach',
    };
    const created: AdminVehicle = {
      id: `car-${Date.now()}`,
      name: carName.trim(),
      category: carCategory,
      regNumber: carReg.trim().toUpperCase(),
      assignedDriverId: carDriverId || null,
      seats: carSeats,
      luggage: '4 Large Bags',
      idealFor: 'Outstation highway journeys, family tours & corporate transfers',
      silhouetteType: silhouetteMap[carCategory],
      fuelType: 'Diesel',
      odometerKm: 0,
      permitExpiry: '2027-12-31',
      image: carImage.trim(),
      ratePerKm: Number(carRate) || 15,
      localPackage8Hr: 2500,
      localPackageLabel: 'Local 8 hr / 80 km',
      driverAllowancePerDay: 350,
      status: 'Available',
    };
    setFleet((prev) => [created, ...prev]);
    if (isSupabaseConfigured) void db.createVehicle(created).catch(() => {});
    setCarName('');
    setCarReg('');
    setCarDriverId('');
    setCarImage('');
    setShowAddCar(false);
  };

  const handleUpdateVehicle = (id: string, patch: Partial<AdminVehicle>) => {
    setFleet((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    const immediate = 'status' in patch || 'assignedDriverId' in patch;
    queuePatch(`car-${id}`, () => db.updateVehicle(id, patch), immediate);
  };

  const handleDeleteVehicle = (id: string) => {
    setFleet((prev) => prev.filter((v) => v.id !== id));
    if (isSupabaseConfigured) void db.deleteVehicle(id).catch(() => {});
  };

  // Package Handlers
  const handleAddPackage = (e: FormEvent) => {
    e.preventDefault();
    if (!pkgTitle.trim() || !pkgRegion.trim()) return;
    const stops = pkgRegion
      .split(/[·,->]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const created: AdminPackage = {
      id: `pkg-${Date.now()}`,
      title: pkgTitle.trim(),
      region: pkgRegion.trim(),
      category: pkgCategory,
      duration: pkgDuration,
      startingPrice: Number(pkgPrice) || 12000,
      vehicleClass: pkgVehicleClass.trim(),
      summary:
        pkgSummary.trim() ||
        `Private AC road journey covering ${pkgRegion.trim()} with verified highway chauffeurs.`,
      image: pkgImage.trim(),
      routeStops: stops.length >= 2 ? stops : ['Jaipur', pkgRegion.trim()],
      active: false,
    };
    setPackages((prev) => [created, ...prev]);
    if (isSupabaseConfigured) void db.createPackage(created).catch(() => {});
    setPkgTitle('');
    setPkgRegion('');
    setPkgSummary('');
    setPkgImage('');
    setShowAddPackage(false);
  };

  const handleUpdatePackage = (id: string, patch: Partial<AdminPackage>) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    const immediate = 'active' in patch || 'vehicleClass' in patch || 'image' in patch;
    queuePatch(`pkg-${id}`, () => db.updatePackage(id, patch), immediate);
  };

  const handleDeletePackage = (id: string) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseConfigured) void db.deletePackage(id).catch(() => {});
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const normalized: AdminSettings = {
      ...settings,
      minOutstationKmPerDay: Number(settings.minOutstationKmPerDay) || 250,
      bookingAdvancePercent:
        String(settings.bookingAdvancePercent) === '' ? 0 : Number(settings.bookingAdvancePercent),
      airportWaitBufferMin:
        String(settings.airportWaitBufferMin) === '' ? 0 : Number(settings.airportWaitBufferMin),
      freeCancellationHours:
        String(settings.freeCancellationHours) === '' ? 0 : Number(settings.freeCancellationHours),
      defaultOutstationKm: Number(settings.defaultOutstationKm) || 280,
      airportTransferPercent: Number(settings.airportTransferPercent) || 58,
      tourPackageKm: Number(settings.tourPackageKm) || 750,
      tourPackageDays: Number(settings.tourPackageDays) || 3,
    };
    setSettings(normalized);
    if (isSupabaseConfigured) void db.saveSettings(normalized).catch(() => {});
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const currentSiteContent: SiteContent = useMemo(() => {
    const sc = settings.siteContent || {};
    return {
      ...DEFAULT_SITE_CONTENT,
      ...sc,
      theme: {
        ...THEME_PRESETS[0].theme,
        ...(sc.theme || {}),
      },
      serviceCards: Array.isArray(sc.serviceCards)
        ? sc.serviceCards.map((c, idx) => ({
            ...(DEFAULT_SITE_CONTENT.serviceCards[idx] || {
              number: `${String(idx + 1).padStart(2, '0')}.`,
              id: `svc-${idx + 1}`,
              title: '',
              description: '',
              deliverable: '',
              tripType: 'Outstation',
              spanWide: false,
            }),
            ...c,
          }))
        : DEFAULT_SITE_CONTENT.serviceCards,
      stats: Array.isArray(sc.stats) ? sc.stats : DEFAULT_SITE_CONTENT.stats,
      testimonials: Array.isArray(sc.testimonials)
        ? sc.testimonials
        : DEFAULT_SITE_CONTENT.testimonials,
      faqs: Array.isArray(sc.faqs) ? sc.faqs : DEFAULT_SITE_CONTENT.faqs,
      popularRoutes: Array.isArray(sc.popularRoutes)
        ? sc.popularRoutes
        : DEFAULT_SITE_CONTENT.popularRoutes,
    };
  }, [settings.siteContent]);

  const updateSiteContentPartial = (updater: (cur: SiteContent) => SiteContent) => {
    setSettings((prev) => {
      const sc = prev.siteContent || {};
      const cur: SiteContent = {
        ...DEFAULT_SITE_CONTENT,
        ...sc,
        serviceCards: Array.isArray(sc.serviceCards)
          ? sc.serviceCards.map((c, idx) => ({
              ...(DEFAULT_SITE_CONTENT.serviceCards[idx] || {
                number: `${String(idx + 1).padStart(2, '0')}.`,
                id: `svc-${idx + 1}`,
                title: '',
                description: '',
                deliverable: '',
                tripType: 'Outstation' as const,
                spanWide: false,
              }),
              ...c,
              spanWide:
                typeof c.spanWide === 'boolean'
                  ? c.spanWide
                  : Boolean(DEFAULT_SITE_CONTENT.serviceCards[idx]?.spanWide),
            }))
          : DEFAULT_SITE_CONTENT.serviceCards,
        stats: Array.isArray(sc.stats) ? sc.stats : DEFAULT_SITE_CONTENT.stats,
        testimonials: Array.isArray(sc.testimonials)
          ? sc.testimonials
          : DEFAULT_SITE_CONTENT.testimonials,
        faqs: Array.isArray(sc.faqs) ? sc.faqs : DEFAULT_SITE_CONTENT.faqs,
        popularRoutes: Array.isArray(sc.popularRoutes)
          ? sc.popularRoutes
          : DEFAULT_SITE_CONTENT.popularRoutes,
      };
      return {
        ...prev,
        siteContent: updater(cur),
      };
    });
  };

  const handleUpdateSiteContent = (field: keyof SiteContent, value: string) => {
    updateSiteContentPartial((cur) => ({ ...cur, [field]: value }));
  };

  const handleSelectThemePreset = (theme: SiteTheme) => {
    updateSiteContentPartial((cur) => ({ ...cur, theme }));
  };

  const handleUpdateThemeColor = (field: keyof SiteTheme, value: string) => {
    updateSiteContentPartial((cur) => {
      const baseTheme = cur.theme || THEME_PRESETS[0].theme;
      const nextTheme: SiteTheme = {
        ...baseTheme,
        presetId: 'custom',
        [field]: value,
      };
      if (field === 'accentColor') {
        nextTheme.accentHover = value;
        nextTheme.accentText = value;
      }
      return { ...cur, theme: nextTheme };
    });
  };

  const handleUpdateServiceCard = (
    index: number,
    field: 'number' | 'title' | 'description' | 'deliverable' | 'tripType' | 'spanWide',
    value: string | boolean
  ) => {
    updateSiteContentPartial((cur) => {
      const next = [...cur.serviceCards];
      next[index] = { ...next[index], [field]: value };
      return { ...cur, serviceCards: next };
    });
  };

  const handleAddServiceCard = () => {
    updateSiteContentPartial((cur) => {
      const nextNum = `${String(cur.serviceCards.length + 1).padStart(2, '0')}.`;
      return {
        ...cur,
        serviceCards: [
          ...cur.serviceCards,
          {
            number: nextNum,
            id: `svc-${Date.now()}`,
            title: 'New Travel Service',
            description: 'Describe this service, routes covered, and vehicle options.',
            deliverable: 'GPS-tracked AC fleet · Verified chauffeur · 24/7 support',
            tripType: 'Outstation',
            spanWide: false,
          },
        ],
      };
    });
  };

  const handleDeleteServiceCard = (index: number) => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      serviceCards: cur.serviceCards
        .filter((_, idx) => idx !== index)
        .map((c, idx) => ({ ...c, number: `${String(idx + 1).padStart(2, '0')}.` })),
    }));
  };

  const handleUpdateStat = (index: number, field: 'value' | 'label', value: string) => {
    updateSiteContentPartial((cur) => {
      const next = [...cur.stats];
      next[index] = { ...next[index], [field]: value };
      return { ...cur, stats: next };
    });
  };

  const handleAddStat = () => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      stats: [...cur.stats, { value: '100%', label: 'New key highlight' }],
    }));
  };

  const handleDeleteStat = (index: number) => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      stats: cur.stats.filter((_, idx) => idx !== index),
    }));
  };

  const handleUpdateTestimonial = (index: number, field: 'quote' | 'name', value: string) => {
    updateSiteContentPartial((cur) => {
      const next = [...cur.testimonials];
      next[index] = { ...next[index], [field]: value };
      return { ...cur, testimonials: next };
    });
  };

  const handleAddTestimonial = () => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      testimonials: [
        ...cur.testimonials,
        {
          id: `t-${Date.now()}`,
          quote: 'Write traveller feedback quote here...',
          name: 'Traveller Name',
        },
      ],
    }));
  };

  const handleDeleteTestimonial = (index: number) => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      testimonials: cur.testimonials.filter((_, idx) => idx !== index),
    }));
  };

  const handleUpdateFaq = (index: number, field: 'question' | 'answer', value: string) => {
    updateSiteContentPartial((cur) => {
      const next = [...cur.faqs];
      next[index] = { ...next[index], [field]: value };
      return { ...cur, faqs: next };
    });
  };

  const handleAddFaq = () => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      faqs: [
        ...cur.faqs,
        {
          id: `faq-${Date.now()}`,
          question: 'New frequently asked question?',
          answer: 'Write clear answer for customers here.',
        },
      ],
    }));
  };

  const handleDeleteFaq = (index: number) => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      faqs: cur.faqs.filter((_, idx) => idx !== index),
    }));
  };

  const handleUpdatePopularRoute = (
    index: number,
    field: 'label' | 'pickup' | 'destination',
    value: string
  ) => {
    updateSiteContentPartial((cur) => {
      const next = [...cur.popularRoutes];
      next[index] = { ...next[index], [field]: value };
      return { ...cur, popularRoutes: next };
    });
  };

  const handleAddPopularRoute = () => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      popularRoutes: [
        ...cur.popularRoutes,
        { label: 'Jaipur to Agra Cab', pickup: 'Jaipur', destination: 'Agra' },
      ],
    }));
  };

  const handleDeletePopularRoute = (index: number) => {
    updateSiteContentPartial((cur) => ({
      ...cur,
      popularRoutes: cur.popularRoutes.filter((_, idx) => idx !== index),
    }));
  };

  const handleUpdateContactField = (
    field: 'dispatchPhone' | 'dispatchEmail' | 'jaipurOffice' | 'delhiOffice',
    value: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveSiteContent = (e: FormEvent) => {
    e.preventDefault();
    const updated: AdminSettings = {
      ...settings,
      siteContent: currentSiteContent,
    };
    setSettings(updated);
    if (isSupabaseConfigured) void db.saveSettings(updated).catch(() => {});
    setContentSaved(true);
    setTimeout(() => setContentSaved(false), 2000);
  };

  const handleResetSiteContent = () => {
    const updated: AdminSettings = {
      ...settings,
      siteContent: DEFAULT_SITE_CONTENT,
    };
    setSettings(updated);
    if (isSupabaseConfigured) void db.saveSettings(updated).catch(() => {});
    setContentSaved(true);
    setTimeout(() => setContentSaved(false), 2000);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Dispatch Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Booking Enquiries', icon: ClipboardList },
    { id: 'tripLogs', label: 'Departure–Return', icon: Route },
    { id: 'drivers', label: 'Drivers & Reports', icon: UserCheck },
    { id: 'fleet', label: 'Fleet & Car Details', icon: Car },
    { id: 'packages', label: 'Tour Packages', icon: Package },
    { id: 'siteContent', label: 'Page Descriptions', icon: FileText },
    { id: 'settings', label: 'Tariff & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-slate-900 text-slate-100 shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between lg:block">
            <div>
              <p className="font-editorial text-xl font-bold text-white tracking-tight">
                Tours &amp; Travels
              </p>
              <p className="font-mono text-[11px] text-amber-400 mt-0.5">
                ADMIN &amp; DISPATCH
              </p>
            </div>
            <span className="inline-flex lg:hidden items-center gap-1.5 text-[11px] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              ONLINE
            </span>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span>24/7 Dispatch Desk Active</span>
          </div>
          <a
            href={CUSTOMER_URL}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Open Customer Site
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl font-bold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Jaipur &amp; Delhi NCR Operations · {settings.dispatchPhone}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void syncAllFromServer()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{syncOnline ? 'Refresh' : 'Sync'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('enquiries');
                setShowAddForm(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Log Phone Enquiry
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 max-w-[1360px] w-full mx-auto">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Confirmed / Pending Trips</span>
                    <CalendarCheck className="w-4 h-4 text-emerald-700" />
                  </div>
                  <p className="mt-2 font-mono text-3xl font-medium text-slate-900 tabular-nums">
                    {stats.confirmed}{' '}
                    <span className="text-base text-slate-400">/ {stats.pending}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Confirmed vs awaiting quote</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Cars &amp; Drivers Ready</span>
                    <Car className="w-4 h-4 text-amber-700" />
                  </div>
                  <p className="mt-2 font-mono text-3xl font-medium text-slate-900 tabular-nums">
                    {stats.availableVehicles} Cars · {stats.availableDrivers} Drv
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Out of {fleet.length} cars &amp; {drivers.length} drivers
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Logged Running (Departure–Return)</span>
                    <Route className="w-4 h-4 text-slate-700" />
                  </div>
                  <p className="mt-2 font-mono text-3xl font-medium text-slate-900 tabular-nums">
                    {stats.totalTripKm.toLocaleString('en-IN')} km
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Across {tripLogs.length} recorded car trips
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Trip Log Billing</span>
                    <Users className="w-4 h-4 text-slate-700" />
                  </div>
                  <p className="mt-2 font-mono text-3xl font-medium text-slate-900 tabular-nums">
                    ₹{stats.totalTripRevenue.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Combined Departure–Return billing</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-editorial text-lg font-bold text-slate-900">
                    Recent Dispatch Queue
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                  >
                    Manage &amp; Edit All ({enquiries.length}) →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-medium">Reference</th>
                        <th className="px-6 py-3 font-medium">Guest</th>
                        <th className="px-6 py-3 font-medium">Route</th>
                        <th className="px-6 py-3 font-medium">Car &amp; Driver</th>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {enquiries.slice(0, 5).map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 font-mono font-medium text-amber-800">
                            {item.reference}
                          </td>
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="font-mono text-slate-500">{item.phone}</p>
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {item.pickup} → {item.destination}
                          </td>
                          <td className="px-6 py-3.5">
                            <p className="text-slate-900 font-medium">
                              {item.vehicleName} ({item.vehicleReg})
                            </p>
                            <p className="text-slate-500">
                              {item.assignedChauffeur}
                              {item.assignedChauffeurPhone
                                ? ` · ${item.assignedChauffeurPhone}`
                                : ''}
                            </p>
                          </td>
                          <td className="px-6 py-3.5 font-mono tabular-nums text-slate-700">
                            {item.travelDate}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-md border text-[11px] font-medium ${
                                STATUS_BADGE[item.status]
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ENQUIRIES TAB */}
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              {showAddForm && (
                <form
                  onSubmit={handleAddManualEnquiry}
                  className="bg-white border border-amber-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Log New Phone / WhatsApp Enquiry
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Guest Name *"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone / WhatsApp *"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="text"
                      placeholder="Pickup City"
                      value={newPickup}
                      onChange={(e) => setNewPickup(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="text"
                      placeholder="Destination"
                      value={newDest}
                      onChange={(e) => setNewDest(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <select
                      value={newVehicle}
                      onChange={(e) => setNewVehicle(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      {fleet.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="h-10 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Save to Dispatch Queue
                  </button>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search reference, guest, phone, or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', 'New', 'Quoted', 'Confirmed', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        statusFilter === status
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredEnquiries.map((item) => {
                  const isEditing = editingEnquiryId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-medium text-amber-800">
                              {item.reference}
                            </span>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-medium ${
                                STATUS_BADGE[item.status]
                              }`}
                            >
                              {item.status}
                            </span>
                            <span className="text-xs text-slate-400">· {item.createdAt}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">
                            {item.name}{' '}
                            <span className="font-mono font-normal text-xs text-slate-600">
                              ({item.phone})
                            </span>
                          </p>
                          <p className="text-xs text-slate-700 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>
                              {item.pickup} → {item.destination} · {item.tripType} ·{' '}
                              {item.travelDate} · {item.passengers} pax
                              {item.estimatedFare
                                ? ` · ₹${item.estimatedFare.toLocaleString('en-IN')}`
                                : ''}
                            </span>
                          </p>
                          <p className="text-xs text-slate-600">
                            Assigned: <strong className="text-slate-900">{item.vehicleName}</strong>{' '}
                            ({item.vehicleReg}) · Driver:{' '}
                            <strong className="text-slate-900">{item.assignedChauffeur}</strong>
                            {item.assignedChauffeurPhone && (
                              <span className="font-mono text-slate-700">
                                {' '}
                                ({item.assignedChauffeurPhone})
                              </span>
                            )}
                          </p>
                          {item.notes && (
                            <p className="text-xs text-slate-500">Note: {item.notes}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:w-[340px] shrink-0">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Status</label>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, {
                                  status: e.target.value as EnquiryStatus,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            >
                              <option value="New">New</option>
                              <option value="Quoted">Quoted</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Assign Car (Auto-fills Driver)
                            </label>
                            <select
                              value={
                                fleet.some((v) => v.regNumber === item.vehicleReg)
                                  ? item.vehicleReg
                                  : ''
                              }
                              onChange={(e) => handleAssignCarToEnquiry(item.id, e.target.value)}
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            >
                              <option value="">-- Select Car --</option>
                              {fleet.map((car) => {
                                const drv = car.assignedDriverId
                                  ? driverById.get(car.assignedDriverId)
                                  : null;
                                return (
                                  <option key={car.id} value={car.regNumber}>
                                    {car.regNumber} · {car.name.split(' ')[0]} (
                                    {drv ? drv.name : 'No Driver'})
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingEnquiryId(isEditing ? null : item.id)}
                            title="Edit full customer & trip details"
                            className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              isEditing
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {isEditing ? (
                              <>
                                <X className="w-3.5 h-3.5" />
                                Done
                              </>
                            ) : (
                              <>
                                <Edit3 className="w-3.5 h-3.5" />
                                Edit
                              </>
                            )}
                          </button>
                          <a
                            href={`https://wa.me/${formatWhatsAppPhone(
                              item.phone
                            )}?text=${encodeURIComponent(
                              buildWhatsAppMessage(item, settings.dispatchPhone)
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Send ${item.status} update on WhatsApp to ${item.phone}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                              item.status === 'Confirmed'
                                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                                : item.status === 'Cancelled'
                                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-600 hover:text-white'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyDispatch(item)}
                            title="Copy status message"
                            aria-label={`Copy WhatsApp message for ${item.reference}`}
                            className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(item.id)}
                            aria-label={`Delete ${item.reference}`}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Full Inline Editor */}
                      {isEditing && (
                        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/70 p-4 rounded-lg">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Customer Name
                            </label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { name: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Phone / WhatsApp
                            </label>
                            <input
                              type="text"
                              value={item.phone}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { phone: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Pickup City
                            </label>
                            <input
                              type="text"
                              value={item.pickup}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { pickup: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Destination / Package
                            </label>
                            <input
                              type="text"
                              value={item.destination}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { destination: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Travel Date
                            </label>
                            <input
                              type="text"
                              value={item.travelDate}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { travelDate: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Driver Name
                            </label>
                            <input
                              type="text"
                              value={item.assignedChauffeur}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { assignedChauffeur: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Driver Phone
                            </label>
                            <input
                              type="text"
                              value={item.assignedChauffeurPhone}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, {
                                  assignedChauffeurPhone: e.target.value,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Quoted Tariff (₹)
                            </label>
                            <input
                              type="number"
                              value={item.estimatedFare ?? ''}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, {
                                  estimatedFare: e.target.value
                                    ? Number(e.target.value)
                                    : undefined,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-4">
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Notes / Remarks
                            </label>
                            <input
                              type="text"
                              value={item.notes}
                              onChange={(e) =>
                                handleUpdateEnquiry(item.id, { notes: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DEPARTURE-RETURN TAB */}
          {activeTab === 'tripLogs' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  Track every vehicle&apos;s departure &amp; return odometer KM, tolls, driver
                  allowance, and trip billing.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddTripLog((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add Car Trip Entry
                </button>
              </div>

              {showAddTripLog && (
                <form
                  onSubmit={handleAddTripLog}
                  className="bg-white border border-amber-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">
                      New Departure–Return Entry
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddTripLog(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Booking Ref</label>
                      <input
                        type="text"
                        placeholder="e.g. ST-482910"
                        value={logRef}
                        onChange={(e) => setLogRef(e.target.value)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Car Registration
                      </label>
                      <select
                        value={logVehicleReg}
                        onChange={(e) => {
                          const reg = e.target.value;
                          setLogVehicleReg(reg);
                          const car = fleet.find((v) => v.regNumber === reg);
                          if (car?.assignedDriverId) setLogDriverId(car.assignedDriverId);
                        }}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      >
                        {fleet.map((v) => (
                          <option key={v.id} value={v.regNumber}>
                            {v.regNumber} ({v.name})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Registered Driver
                      </label>
                      <select
                        value={logDriverId}
                        onChange={(e) => setLogDriverId(e.target.value)}
                        className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      >
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.phone})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Route</label>
                      <input
                        type="text"
                        value={logRoute}
                        onChange={(e) => setLogRoute(e.target.value)}
                        className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Departure Date &amp; Time
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="date"
                          value={logDepDate}
                          onChange={(e) => setLogDepDate(e.target.value)}
                          className="w-full h-9 px-2 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                        />
                        <input
                          type="time"
                          value={logDepTime}
                          onChange={(e) => setLogDepTime(e.target.value)}
                          className="w-24 h-9 px-2 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Start Odometer (KM)
                      </label>
                      <input
                        type="number"
                        value={logStartKm}
                        onChange={(e) => setLogStartKm(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Return Date &amp; Time
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="date"
                          value={logRetDate}
                          onChange={(e) => setLogRetDate(e.target.value)}
                          className="w-full h-9 px-2 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                        />
                        <input
                          type="time"
                          value={logRetTime}
                          onChange={(e) => setLogRetTime(e.target.value)}
                          className="w-24 h-9 px-2 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        End Odometer (KM)
                      </label>
                      <input
                        type="number"
                        value={logEndKm}
                        onChange={(e) => setLogEndKm(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Toll / FASTag (₹)
                      </label>
                      <input
                        type="number"
                        value={logToll}
                        onChange={(e) => setLogToll(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Driver Bhatta (₹)
                      </label>
                      <input
                        type="number"
                        value={logBhatta}
                        onChange={(e) => setLogBhatta(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Fuel / Other Expense (₹)
                      </label>
                      <input
                        type="number"
                        value={logExpense}
                        onChange={(e) => setLogExpense(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Total Customer Bill (₹)
                      </label>
                      <input
                        type="number"
                        value={logBill}
                        onChange={(e) => setLogBill(Number(e.target.value) || 0)}
                        className="w-full h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={logPayStatus}
                      onChange={(e) => setLogPayStatus(e.target.value as TripPaymentStatus)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      <option value="Pending">Payment Pending</option>
                      <option value="Partial">Partial Paid</option>
                      <option value="Paid">Fully Paid</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Remarks / Billing notes..."
                      value={logRemarks}
                      onChange={(e) => setLogRemarks(e.target.value)}
                      className="sm:col-span-2 h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Trip Record
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {tripLogs.map((log) => {
                  const totalKm = Math.max(0, log.endKm - log.startKm);
                  const isEditing = editingTripLogId === log.id;
                  return (
                    <div
                      key={log.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-amber-800">
                              {log.bookingRef}
                            </span>
                            <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              {log.vehicleReg}
                            </span>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-medium ${
                                PAYMENT_BADGE[log.paymentStatus]
                              }`}
                            >
                              {log.paymentStatus}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">
                            {log.route}{' '}
                            <span className="font-normal text-xs text-slate-500">
                              · {log.vehicleName} · Driver: {log.driverName}
                            </span>
                          </p>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 pt-1">
                            <span>
                              <strong>Departure:</strong> {log.departureDate} ({log.departureTime}) ·{' '}
                              <span className="font-mono">{log.startKm} km</span>
                            </span>
                            <span>
                              <strong>Return:</strong> {log.returnDate} ({log.returnTime}) ·{' '}
                              <span className="font-mono">{log.endKm} km</span>
                            </span>
                            <span className="font-mono font-semibold text-slate-900">
                              Total: {totalKm} km
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 shrink-0">
                          <div className="text-xs text-slate-600 space-y-0.5">
                            <p>
                              Toll: <span className="font-mono">₹{log.tollAmount}</span> · Bhatta:{' '}
                              <span className="font-mono">₹{log.driverAllowance}</span> · Fuel:{' '}
                              <span className="font-mono">₹{log.fuelOrOtherExpense}</span>
                            </p>
                            <p className="font-mono text-sm font-semibold text-slate-900">
                              Total Bill: ₹{log.totalBillAmount.toLocaleString('en-IN')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingTripLogId(isEditing ? null : log.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                                isEditing
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {isEditing ? (
                                <>
                                  <X className="w-3.5 h-3.5" />
                                  Done
                                </>
                              ) : (
                                <>
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Edit
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTripLog(log.id)}
                              className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {isEditing && (
                        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/70 p-4 rounded-lg">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Route</label>
                            <input
                              type="text"
                              value={log.route}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, { route: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Driver Name
                            </label>
                            <input
                              type="text"
                              value={log.driverName}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, { driverName: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Start KM (Departure)
                            </label>
                            <input
                              type="number"
                              value={log.startKm}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  startKm: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              End KM (Return)
                            </label>
                            <input
                              type="number"
                              value={log.endKm}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  endKm: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Departure Date
                            </label>
                            <input
                              type="date"
                              value={log.departureDate}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, { departureDate: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Return Date
                            </label>
                            <input
                              type="date"
                              value={log.returnDate}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, { returnDate: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Toll / FASTag (₹)
                            </label>
                            <input
                              type="number"
                              value={log.tollAmount}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  tollAmount: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Driver Bhatta (₹)
                            </label>
                            <input
                              type="number"
                              value={log.driverAllowance}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  driverAllowance: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Fuel / Expense (₹)
                            </label>
                            <input
                              type="number"
                              value={log.fuelOrOtherExpense}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  fuelOrOtherExpense: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Total Bill (₹)
                            </label>
                            <input
                              type="number"
                              value={log.totalBillAmount}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  totalBillAmount: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Payment Status
                            </label>
                            <select
                              value={log.paymentStatus}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, {
                                  paymentStatus: e.target.value as TripPaymentStatus,
                                })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Partial">Partial</option>
                              <option value="Paid">Paid</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Remarks</label>
                            <input
                              type="text"
                              value={log.remarks}
                              onChange={(e) =>
                                handleUpdateTripLog(log.id, { remarks: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DRIVERS & REPORTS TAB */}
          {activeTab === 'drivers' && (
            <div className="space-y-6">
              {/* Driver & Car Trip/KM Reports */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <BarChart3 className="w-5 h-5 text-amber-700" />
                    <div>
                      <h2 className="font-editorial text-lg font-bold text-slate-900">
                        Driver &amp; Car Trip / KM Report
                      </h2>
                      <p className="text-xs text-slate-500">
                        Daily &amp; monthly trips per driver and monthly KM running per car
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Daily Date</label>
                      <input
                        type="date"
                        value={reportDate}
                        onChange={(e) => setReportDate(e.target.value)}
                        className="h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Month</label>
                      <input
                        type="month"
                        value={reportMonth}
                        onChange={(e) => setReportMonth(e.target.value)}
                        className="h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-800">
                      Driver Trips &amp; KM ({reportDate} / {reportMonth})
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5 font-medium">Driver</th>
                            <th className="px-4 py-2.5 font-medium">Assigned Car</th>
                            <th className="px-4 py-2.5 font-medium">Day Trips / KM</th>
                            <th className="px-4 py-2.5 font-medium">Month Trips / KM</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {driverReport.map((row) => (
                            <tr key={row.driver.id}>
                              <td className="px-4 py-2.5">
                                <p className="font-semibold text-slate-900">{row.driver.name}</p>
                                <p className="font-mono text-[11px] text-slate-500">
                                  {row.driver.phone}
                                </p>
                              </td>
                              <td className="px-4 py-2.5 font-mono text-slate-700">
                                {row.assignedCarReg}
                              </td>
                              <td className="px-4 py-2.5 font-mono tabular-nums text-slate-800">
                                {row.dayTrips} trips · {row.dayKm.toLocaleString('en-IN')} km
                              </td>
                              <td className="px-4 py-2.5 font-mono tabular-nums font-semibold text-amber-800">
                                {row.monthTrips} trips · {row.monthKm.toLocaleString('en-IN')} km
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-800">
                      Car Monthly Running ({reportMonth})
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5 font-medium">Car &amp; Reg</th>
                            <th className="px-4 py-2.5 font-medium">Driver</th>
                            <th className="px-4 py-2.5 font-medium">Trips</th>
                            <th className="px-4 py-2.5 font-medium">KM Driven</th>
                            <th className="px-4 py-2.5 font-medium">Billing</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {carMonthlyReport.map((row) => (
                            <tr key={row.car.id}>
                              <td className="px-4 py-2.5">
                                <p className="font-semibold text-slate-900">{row.car.name}</p>
                                <p className="font-mono text-[11px] text-amber-800">
                                  {row.car.regNumber}
                                </p>
                              </td>
                              <td className="px-4 py-2.5 text-slate-700">{row.driverName}</td>
                              <td className="px-4 py-2.5 font-mono tabular-nums">{row.trips}</td>
                              <td className="px-4 py-2.5 font-mono tabular-nums font-semibold text-slate-900">
                                {row.km.toLocaleString('en-IN')} km
                              </td>
                              <td className="px-4 py-2.5 font-mono tabular-nums text-emerald-800">
                                ₹{row.billing.toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Drivers List & Add */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  Register and manage chauffeurs. Only registered drivers can be assigned to cars.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddDriver((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add New Driver
                </button>
              </div>

              {showAddDriver && (
                <form
                  onSubmit={handleAddDriver}
                  className="bg-white border border-amber-200 rounded-xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-slate-900">New Chauffeur Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Driver Name *"
                      value={drvName}
                      onChange={(e) => setDrvName(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone *"
                      value={drvPhone}
                      onChange={(e) => setDrvPhone(e.target.value)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="text"
                      placeholder="License No."
                      value={drvLicense}
                      onChange={(e) => setDrvLicense(e.target.value)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="number"
                      placeholder="Exp (Years)"
                      value={drvExp}
                      onChange={(e) => setDrvExp(Number(e.target.value) || 0)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer"
                  >
                    Save Driver
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {drivers.map((drv) => {
                  const assignedCar = fleet.find((v) => v.assignedDriverId === drv.id);
                  return (
                    <div
                      key={drv.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Driver Name
                            </label>
                            <input
                              type="text"
                              value={drv.name}
                              onChange={(e) => handleUpdateDriver(drv.id, { name: e.target.value })}
                              className="w-full h-9 px-2.5 text-sm font-semibold border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">Phone</label>
                            <input
                              type="text"
                              value={drv.phone}
                              onChange={(e) =>
                                handleUpdateDriver(drv.id, { phone: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                          <select
                            value={drv.status}
                            onChange={(e) =>
                              handleUpdateDriver(drv.id, {
                                status: e.target.value as DriverStatus,
                              })
                            }
                            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                              DRIVER_BADGE[drv.status]
                            }`}
                          >
                            <option value="Available">Available</option>
                            <option value="On Duty">On Duty</option>
                            <option value="On Leave">On Leave</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteDriver(drv.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            License No.
                          </label>
                          <input
                            type="text"
                            value={drv.licenseNo}
                            onChange={(e) =>
                              handleUpdateDriver(drv.id, { licenseNo: e.target.value })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Assigned Car
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={
                              assignedCar
                                ? `${assignedCar.regNumber} (${assignedCar.name.split(' ')[0]})`
                                : 'Unassigned'
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-slate-100 text-slate-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">Exp (Yrs)</label>
                          <input
                            type="number"
                            value={drv.experienceYears}
                            onChange={(e) =>
                              handleUpdateDriver(drv.id, {
                                experienceYears: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={drv.policeVerified}
                            onChange={(e) =>
                              handleUpdateDriver(drv.id, { policeVerified: e.target.checked })
                            }
                          />
                          <span>Police Verified</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={drv.hillCertified}
                            onChange={(e) =>
                              handleUpdateDriver(drv.id, { hillCertified: e.target.checked })
                            }
                          />
                          <span>Hill-Driving Certified</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FLEET & CAR DETAILS TAB (SYNCED TO CUSTOMER + REGISTERED DRIVER FK) */}
          {activeTab === 'fleet' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  Cars added or edited here appear live on the Customer website. Assign any
                  registered driver (or leave Unassigned).
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddCar((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add New Car
                </button>
              </div>

              {showAddCar && (
                <form
                  onSubmit={handleAddCar}
                  className="bg-white border border-amber-200 rounded-xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-slate-900">Add Vehicle to Fleet</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Car Name *"
                      value={carName}
                      onChange={(e) => setCarName(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <select
                      value={carCategory}
                      onChange={(e) =>
                        setCarCategory(e.target.value as AdminVehicle['category'])
                      }
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      <option value="Sedans">Sedans</option>
                      <option value="SUVs & MUVs">SUVs &amp; MUVs</option>
                      <option value="Tempo Travellers">Tempo Travellers</option>
                      <option value="Coaches">Coaches</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Reg No (RJ-14-XX-1234) *"
                      value={carReg}
                      onChange={(e) => setCarReg(e.target.value)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="text"
                      placeholder="Seats (e.g. 6+1)"
                      value={carSeats}
                      onChange={(e) => setCarSeats(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="number"
                      placeholder="₹ / km"
                      value={carRate}
                      onChange={(e) => setCarRate(Number(e.target.value) || 0)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <select
                      value={carDriverId}
                      onChange={(e) => setCarDriverId(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      <option value="">Unassigned (NULL)</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <input
                      type="url"
                      placeholder="Car Image URL (optional — leave blank for silhouette)"
                      value={carImage}
                      onChange={(e) => setCarImage(e.target.value)}
                      className="sm:col-span-2 h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center justify-center h-9 px-3 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                        Upload Car Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void compressImageFile(file).then(setCarImage).catch(() => {});
                          }}
                        />
                      </label>
                      {carImage && (
                        <img
                          src={carImage}
                          alt="Car Preview"
                          className="h-9 w-12 object-cover rounded border border-slate-200"
                        />
                      )}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer"
                  >
                    Save &amp; Publish Car
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {fleet.map((vehicle) => {
                  const assignedDriver = vehicle.assignedDriverId
                    ? driverById.get(vehicle.assignedDriverId)
                    : null;
                  return (
                    <div
                      key={vehicle.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Car Name
                            </label>
                            <input
                              type="text"
                              value={vehicle.name}
                              onChange={(e) =>
                                handleUpdateVehicle(vehicle.id, { name: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-sm font-semibold border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Registration No.
                            </label>
                            <input
                              type="text"
                              value={vehicle.regNumber}
                              onChange={(e) =>
                                handleUpdateVehicle(vehicle.id, { regNumber: e.target.value })
                              }
                              className="w-full h-9 px-2.5 text-xs font-mono text-amber-800 border border-slate-200 rounded-lg bg-[#f8f9fa]"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                          <select
                            value={vehicle.status}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                status: e.target.value as VehicleStatus,
                              })
                            }
                            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                              VEHICLE_BADGE[vehicle.status]
                            }`}
                          >
                            <option value="Available">Available</option>
                            <option value="On Trip">On Trip</option>
                            <option value="Maintenance">Maintenance</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteVehicle(vehicle.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">Fuel Type</label>
                          <input
                            type="text"
                            value={vehicle.fuelType}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, { fuelType: e.target.value })
                            }
                            className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Odometer (km)
                          </label>
                          <input
                            type="number"
                            value={vehicle.odometerKm}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                odometerKm: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Permit Expiry
                          </label>
                          <input
                            type="date"
                            value={vehicle.permitExpiry}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, { permitExpiry: e.target.value })
                            }
                            className="w-full h-9 px-2 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Assigned Registered Driver (Nullable)
                          </label>
                          <select
                            value={vehicle.assignedDriverId || ''}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                assignedDriverId: e.target.value || null,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          >
                            <option value="">Unassigned (NULL)</option>
                            {drivers.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.phone})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Driver Phone (Auto)
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={assignedDriver ? assignedDriver.phone : '—'}
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-slate-100 text-slate-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 items-center border-t border-slate-100">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Car Image URL (Customer Fleet Card)
                          </label>
                          <input
                            type="text"
                            placeholder="Paste image URL or upload (blank = car silhouette)"
                            value={vehicle.image || ''}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, { image: e.target.value })
                            }
                            className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div className="flex items-end gap-2 pt-4">
                          <label className="inline-flex items-center justify-center h-9 px-3 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                void compressImageFile(file)
                                  .then((img) => handleUpdateVehicle(vehicle.id, { image: img }))
                                  .catch(() => {});
                              }}
                            />
                          </label>
                          {vehicle.image && (
                            <img
                              src={vehicle.image}
                              alt={vehicle.name}
                              className="h-9 w-12 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">₹ / km</label>
                          <input
                            type="number"
                            value={vehicle.ratePerKm}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                ratePerKm: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Local Label (Customer)
                          </label>
                          <input
                            type="text"
                            placeholder="Local 8 hr / 80 km"
                            value={vehicle.localPackageLabel ?? 'Local 8 hr / 80 km'}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                localPackageLabel: e.target.value,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Local Rate (₹)
                          </label>
                          <input
                            type="number"
                            value={vehicle.localPackage8Hr}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                localPackage8Hr: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Driver Bhatta (₹)
                          </label>
                          <input
                            type="number"
                            value={vehicle.driverAllowancePerDay}
                            onChange={(e) =>
                              handleUpdateVehicle(vehicle.id, {
                                driverAllowancePerDay: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PACKAGES TAB (SYNCED TO CUSTOMER) */}
          {activeTab === 'packages' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600">
                  Packages created or edited here appear live on the Customer website when
                  Published.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddPackage((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add Tour Package
                </button>
              </div>

              {showAddPackage && (
                <form
                  onSubmit={handleAddPackage}
                  className="bg-white border border-amber-200 rounded-xl p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Package Title *"
                      value={pkgTitle}
                      onChange={(e) => setPkgTitle(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Region (e.g. Jaipur · Agra) *"
                      value={pkgRegion}
                      onChange={(e) => setPkgRegion(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <select
                      value={pkgCategory}
                      onChange={(e) =>
                        setPkgCategory(e.target.value as AdminPackage['category'])
                      }
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      <option value="Heritage">Heritage</option>
                      <option value="Mountains">Mountains</option>
                      <option value="Pilgrimage">Pilgrimage</option>
                      <option value="Weekend">Weekend</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Duration"
                      value={pkgDuration}
                      onChange={(e) => setPkgDuration(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <input
                      type="number"
                      placeholder="Starting Price (₹)"
                      value={pkgPrice}
                      onChange={(e) => setPkgPrice(Number(e.target.value) || 0)}
                      className="h-9 px-3 text-xs font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={pkgVehicleClass}
                      onChange={(e) => setPkgVehicleClass(e.target.value)}
                      className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    >
                      <option value="">NULL (No Fixed Vehicle)</option>
                      <option value="Private AC Vehicle">Private AC Vehicle</option>
                      {fleet.map((car) => (
                        <option key={car.id} value={`Private AC ${car.name}`}>
                          Private AC {car.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Short summary for customer card..."
                      value={pkgSummary}
                      onChange={(e) => setPkgSummary(e.target.value)}
                      className="sm:col-span-2 h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <input
                      type="url"
                      placeholder="Package Image URL (optional — leave blank for default image)"
                      value={pkgImage}
                      onChange={(e) => setPkgImage(e.target.value)}
                      className="sm:col-span-2 h-9 px-3 text-xs border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center justify-center h-9 px-3 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void compressImageFile(file).then(setPkgImage).catch(() => {});
                          }}
                        />
                      </label>
                      {pkgImage && (
                        <img
                          src={pkgImage}
                          alt="Preview"
                          className="h-9 w-12 object-cover rounded border border-slate-200"
                        />
                      )}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="h-9 px-5 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer"
                  >
                    Save Package (Hidden)
                  </button>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="px-4 py-3.5 font-medium">Title &amp; Region</th>
                        <th className="px-4 py-3.5 font-medium">Duration</th>
                        <th className="px-4 py-3.5 font-medium">Vehicle Class</th>
                        <th className="px-4 py-3.5 font-medium">Starting Tariff (₹)</th>
                        <th className="px-4 py-3.5 font-medium">Visibility</th>
                        <th className="px-4 py-3.5 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {packages.map((pkg) => (
                        <tr key={pkg.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 space-y-1.5">
                            <input
                              type="text"
                              value={pkg.title}
                              onChange={(e) =>
                                handleUpdatePackage(pkg.id, { title: e.target.value })
                              }
                              className="w-full h-8 px-2 font-semibold text-slate-900 text-xs border border-slate-200 rounded bg-[#f8f9fa]"
                            />
                            <input
                              type="text"
                              value={pkg.region}
                              onChange={(e) =>
                                handleUpdatePackage(pkg.id, { region: e.target.value })
                              }
                              className="w-full h-7 px-2 text-slate-500 text-[11px] border border-slate-200 rounded bg-[#f8f9fa]"
                            />
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Image URL (blank = default)"
                                value={pkg.image || ''}
                                onChange={(e) =>
                                  handleUpdatePackage(pkg.id, { image: e.target.value })
                                }
                                className="w-full h-7 px-2 text-slate-600 text-[11px] border border-slate-200 rounded bg-[#f8f9fa]"
                              />
                              <label className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded cursor-pointer whitespace-nowrap">
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    void compressImageFile(file)
                                      .then((img) => handleUpdatePackage(pkg.id, { image: img }))
                                      .catch(() => {});
                                  }}
                                />
                              </label>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={pkg.duration}
                              onChange={(e) =>
                                handleUpdatePackage(pkg.id, { duration: e.target.value })
                              }
                              className="w-32 h-8 px-2 text-xs border border-slate-200 rounded bg-[#f8f9fa]"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={pkg.vehicleClass}
                              onChange={(e) =>
                                handleUpdatePackage(pkg.id, { vehicleClass: e.target.value })
                              }
                              className="w-48 h-8 px-2 text-xs border border-slate-200 rounded bg-[#f8f9fa]"
                            >
                              <option value="">NULL (No Fixed Vehicle)</option>
                              <option value="Private AC Vehicle">Private AC Vehicle</option>
                              {fleet.map((car) => (
                                <option key={car.id} value={`Private AC ${car.name}`}>
                                  Private AC {car.name}
                                </option>
                              ))}
                              {pkg.vehicleClass &&
                                pkg.vehicleClass !== 'Private AC Vehicle' &&
                                !fleet.some(
                                  (car) => `Private AC ${car.name}` === pkg.vehicleClass
                                ) && (
                                  <option value={pkg.vehicleClass}>{pkg.vehicleClass}</option>
                                )}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={pkg.startingPrice}
                              onChange={(e) =>
                                handleUpdatePackage(pkg.id, {
                                  startingPrice: Number(e.target.value) || 0,
                                })
                              }
                              className="w-24 h-8 px-2 font-mono text-xs border border-slate-200 rounded bg-[#f8f9fa]"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleUpdatePackage(pkg.id, { active: !pkg.active })}
                              className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                                pkg.active
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {pkg.active ? 'Published' : 'Hidden'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleDeletePackage(pkg.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SITE CONTENT / DESCRIPTIONS TAB */}
          {activeTab === 'siteContent' && (
            <form onSubmit={handleSaveSiteContent} className="space-y-5 max-w-4xl">
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-xl font-bold text-slate-900">
                    Customer Page Descriptions &amp; Headings
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Har box me exact section ka naam likha hai jahan wo text Customer website par
                    dikhayi deta hai.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetSiteContent}
                    className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Reset to Default
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Page Descriptions
                  </button>
                </div>
              </div>

              {contentSaved && (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <Check className="w-4 h-4" />
                  Customer page descriptions saved &amp; synced!
                </div>
              )}

              {/* 0. Customer Website Theme & Colors */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  0. CUSTOMER WEBSITE THEME &amp; COLORS
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = currentSiteContent.theme?.presetId === preset.theme.presetId;
                    return (
                      <button
                        key={preset.theme.presetId}
                        type="button"
                        onClick={() => handleSelectThemePreset(preset.theme)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {preset.name}
                          </span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {preset.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-5 h-5 rounded-full border border-slate-200"
                            style={{ backgroundColor: preset.theme.accentColor }}
                            title="Primary Accent"
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-slate-200"
                            style={{ backgroundColor: preset.theme.accentSoft }}
                            title="Soft Tint"
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-slate-200"
                            style={{ backgroundColor: preset.theme.pageBg }}
                            title="Page Background"
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-slate-200"
                            style={{ backgroundColor: preset.theme.darkBg }}
                            title="Dark Section"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Primary Accent Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentSiteContent.theme?.accentColor || '#4f46e5'}
                        onChange={(e) => handleUpdateThemeColor('accentColor', e.target.value)}
                        className="h-9 w-12 rounded border border-slate-200 cursor-pointer bg-white p-0.5"
                      />
                      <span className="font-mono text-xs text-slate-600">
                        {currentSiteContent.theme?.accentColor || '#4f46e5'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Page Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentSiteContent.theme?.pageBg || '#f8fafc'}
                        onChange={(e) => handleUpdateThemeColor('pageBg', e.target.value)}
                        className="h-9 w-12 rounded border border-slate-200 cursor-pointer bg-white p-0.5"
                      />
                      <span className="font-mono text-xs text-slate-600">
                        {currentSiteContent.theme?.pageBg || '#f8fafc'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Dark About Section Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentSiteContent.theme?.darkBg || '#0f172a'}
                        onChange={(e) => handleUpdateThemeColor('darkBg', e.target.value)}
                        className="h-9 w-12 rounded border border-slate-200 cursor-pointer bg-white p-0.5"
                      />
                      <span className="font-mono text-xs text-slate-600">
                        {currentSiteContent.theme?.darkBg || '#0f172a'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 1. Brand, Hero & Contact Details */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  1. BRAND, HERO BANNER &amp; CONTACT DETAILS
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Website Brand Name (Header, About &amp; Footer)
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.brandName}
                      onChange={(e) => handleUpdateSiteContent('brandName', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Hero Image Bottom-Left Cities Tag
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.heroRoutesTag}
                      onChange={(e) => handleUpdateSiteContent('heroRoutesTag', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Top Badge / Subtitle (Hero ke upar chota text)
                  </label>
                  <input
                    type="text"
                    value={currentSiteContent.heroEyebrow}
                    onChange={(e) => handleUpdateSiteContent('heroEyebrow', e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Main Hero Headline (Sabse Badi Heading)
                  </label>
                  <input
                    type="text"
                    value={currentSiteContent.heroTitle}
                    onChange={(e) => handleUpdateSiteContent('heroTitle', e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hero Description (Headline ke neeche wala paragraph)
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.heroDescription}
                    onChange={(e) => handleUpdateSiteContent('heroDescription', e.target.value)}
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hero Banner Image (Right-side photo — blank = default highway SUV)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Image URL or upload file"
                      value={currentSiteContent.heroImage}
                      onChange={(e) => handleUpdateSiteContent('heroImage', e.target.value)}
                      className="flex-1 min-w-[200px] h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <label className="px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          void compressImageFile(file)
                            .then((img) => handleUpdateSiteContent('heroImage', img))
                            .catch(() => {});
                        }}
                      />
                    </label>
                    {currentSiteContent.heroImage && (
                      <button
                        type="button"
                        onClick={() => handleUpdateSiteContent('heroImage', '')}
                        className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                      >
                        Reset Default
                      </button>
                    )}
                  </div>
                  {currentSiteContent.heroImage && (
                    <img
                      src={currentSiteContent.heroImage}
                      alt="Hero Banner Preview"
                      className="mt-2 h-24 w-44 object-cover rounded-lg border border-slate-200"
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      24/7 Dispatch Phone (Hero, Contact &amp; Footer)
                    </label>
                    <input
                      type="text"
                      value={settings.dispatchPhone}
                      onChange={(e) => handleUpdateContactField('dispatchPhone', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Dispatch Email (Contact &amp; Footer)
                    </label>
                    <input
                      type="email"
                      value={settings.dispatchEmail}
                      onChange={(e) => handleUpdateContactField('dispatchEmail', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Head Office Address (Contact Section)
                    </label>
                    <input
                      type="text"
                      value={settings.jaipurOffice}
                      onChange={(e) => handleUpdateContactField('jaipurOffice', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Branch Office Address (Contact Section)
                    </label>
                    <input
                      type="text"
                      value={settings.delhiOffice}
                      onChange={(e) => handleUpdateContactField('delhiOffice', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Specialities / Services Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  2. OUR SPECIALITIES SECTION &amp; SERVICE CARDS
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Section Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.servicesEyebrow}
                      onChange={(e) => handleUpdateSiteContent('servicesEyebrow', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Specialities Heading
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.servicesTitle}
                      onChange={(e) => handleUpdateSiteContent('servicesTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Specialities Right-Side Description
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.servicesDescription}
                    onChange={(e) =>
                      handleUpdateSiteContent('servicesDescription', e.target.value)
                    }
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      SERVICE CARDS ({currentSiteContent.serviceCards.length} Cards — Edit or Add Extra Card)
                    </p>
                    <button
                      type="button"
                      onClick={handleAddServiceCard}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Extra Service Card
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentSiteContent.serviceCards.map((card, idx) => (
                      <div
                        key={card.id}
                        className="p-4 rounded-lg border border-slate-200 bg-[#f8f9fa] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-xs font-semibold text-amber-800">
                            Card {card.number}
                          </p>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(card.spanWide)}
                                onChange={(e) =>
                                  handleUpdateServiceCard(idx, 'spanWide', e.target.checked)
                                }
                              />
                              Wide Card
                            </label>
                            {currentSiteContent.serviceCards.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteServiceCard(idx)}
                                title="Delete Card"
                                className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Card Title
                            </label>
                            <input
                              type="text"
                              value={card.title}
                              onChange={(e) =>
                                handleUpdateServiceCard(idx, 'title', e.target.value)
                              }
                              className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Quote Type
                            </label>
                            <select
                              value={card.tripType || 'Outstation'}
                              onChange={(e) =>
                                handleUpdateServiceCard(idx, 'tripType', e.target.value)
                              }
                              className="w-full h-9 px-2 text-xs border border-slate-200 rounded-lg bg-white"
                            >
                              <option value="Outstation">Outstation</option>
                              <option value="Airport Transfer">Airport</option>
                              <option value="Local Sightseeing">Local</option>
                              <option value="Tour Package">Package</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Card Description
                          </label>
                          <textarea
                            rows={3}
                            value={card.description}
                            onChange={(e) =>
                              handleUpdateServiceCard(idx, 'description', e.target.value)
                            }
                            className="w-full p-2.5 text-sm border border-slate-200 rounded-lg bg-white resize-y"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Bottom Highlights (dot-separated)
                          </label>
                          <input
                            type="text"
                            value={card.deliverable}
                            onChange={(e) =>
                              handleUpdateServiceCard(idx, 'deliverable', e.target.value)
                            }
                            className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Tour Packages & 4. Fleet Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  3. TOUR PACKAGES &amp; 4. FLEET SECTIONS
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Packages Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.packagesEyebrow}
                      onChange={(e) => handleUpdateSiteContent('packagesEyebrow', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Holiday Packages Section Heading
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.packagesTitle}
                      onChange={(e) => handleUpdateSiteContent('packagesTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Fleet Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.fleetEyebrow}
                      onChange={(e) => handleUpdateSiteContent('fleetEyebrow', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Fleet &amp; Vehicle Rentals Heading
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.fleetTitle}
                      onChange={(e) => handleUpdateSiteContent('fleetTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fleet Section Description (Car photo ke left side me)
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.fleetDescription}
                    onChange={(e) => handleUpdateSiteContent('fleetDescription', e.target.value)}
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fleet Showcase Banner Image (Section ke right side ki photo — blank = default)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Image URL or upload file"
                      value={currentSiteContent.fleetImage}
                      onChange={(e) => handleUpdateSiteContent('fleetImage', e.target.value)}
                      className="flex-1 min-w-[200px] h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                    <label className="px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          void compressImageFile(file)
                            .then((img) => handleUpdateSiteContent('fleetImage', img))
                            .catch(() => {});
                        }}
                      />
                    </label>
                    {currentSiteContent.fleetImage && (
                      <button
                        type="button"
                        onClick={() => handleUpdateSiteContent('fleetImage', '')}
                        className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                      >
                        Reset Default
                      </button>
                    )}
                  </div>
                  {currentSiteContent.fleetImage && (
                    <img
                      src={currentSiteContent.fleetImage}
                      alt="Fleet Banner Preview"
                      className="mt-2 h-24 w-44 object-cover rounded-lg border border-slate-200"
                    />
                  )}
                </div>
              </div>

              {/* 5. About Us, Stats & Traveller Feedback Cards */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  5. ABOUT US, STATS &amp; TRAVELLER FEEDBACK CARDS
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      About Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.aboutEyebrow}
                      onChange={(e) => handleUpdateSiteContent('aboutEyebrow', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      About Us Main Heading
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.aboutTitle}
                      onChange={(e) => handleUpdateSiteContent('aboutTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    About Paragraph 1
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.aboutPara1}
                    onChange={(e) => handleUpdateSiteContent('aboutPara1', e.target.value)}
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    About Paragraph 2
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.aboutPara2}
                    onChange={(e) => handleUpdateSiteContent('aboutPara2', e.target.value)}
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>

                {/* Stats Cards */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      HIGHLIGHT STATS ({currentSiteContent.stats.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddStat}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Stat
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentSiteContent.stats.map((stat, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 bg-[#f8f9fa] flex items-start gap-2"
                      >
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            placeholder="Number / Value (e.g. 18,400+)"
                            value={stat.value}
                            onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                            className="w-full h-8 px-2.5 text-sm font-mono border border-slate-200 rounded bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Label"
                            value={stat.label}
                            onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                            className="w-full h-8 px-2.5 text-xs border border-slate-200 rounded bg-white"
                          />
                        </div>
                        {currentSiteContent.stats.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteStat(idx)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Traveller Feedback Cards */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      TRAVELLER FEEDBACK CARDS ({currentSiteContent.testimonials.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddTestimonial}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Feedback Card
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentSiteContent.testimonials.map((t, idx) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-lg border border-slate-200 bg-[#f8f9fa] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Traveller Name"
                            value={t.name}
                            onChange={(e) => handleUpdateTestimonial(idx, 'name', e.target.value)}
                            className="flex-1 h-8 px-2.5 text-sm font-medium border border-slate-200 rounded bg-white"
                          />
                          {currentSiteContent.testimonials.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTestimonial(idx)}
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          placeholder="Feedback quote"
                          value={t.quote}
                          onChange={(e) => handleUpdateTestimonial(idx, 'quote', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded bg-white resize-y"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6. Contact, FAQs & 7. Footer / Popular Routes */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  6. CONTACT, FAQs &amp; 7. FOOTER / POPULAR ROUTES
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      FAQ Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.contactEyebrow}
                      onChange={(e) => handleUpdateSiteContent('contactEyebrow', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      FAQ &amp; Contact Section Heading
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.contactTitle}
                      onChange={(e) => handleUpdateSiteContent('contactTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Form Title
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.contactFormTitle}
                      onChange={(e) => handleUpdateSiteContent('contactFormTitle', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Footer Dispatch Hours Text
                    </label>
                    <input
                      type="text"
                      value={currentSiteContent.footerHoursText}
                      onChange={(e) => handleUpdateSiteContent('footerHoursText', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Send a Trip Inquiry — Form Description
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.contactFormDescription}
                    onChange={(e) =>
                      handleUpdateSiteContent('contactFormDescription', e.target.value)
                    }
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Footer Brand Description (Sabse Neeche Left Column)
                  </label>
                  <textarea
                    rows={2}
                    value={currentSiteContent.footerDescription}
                    onChange={(e) => handleUpdateSiteContent('footerDescription', e.target.value)}
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa] resize-y"
                  />
                </div>

                {/* FAQs */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      COMMON QUESTIONS / FAQs ({currentSiteContent.faqs.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddFaq}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add FAQ
                    </button>
                  </div>
                  <div className="space-y-3">
                    {currentSiteContent.faqs.map((faq, idx) => (
                      <div
                        key={faq.id}
                        className="p-3 rounded-lg border border-slate-200 bg-[#f8f9fa] space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Question"
                            value={faq.question}
                            onChange={(e) => handleUpdateFaq(idx, 'question', e.target.value)}
                            className="flex-1 h-8 px-2.5 text-sm font-medium border border-slate-200 rounded bg-white"
                          />
                          {currentSiteContent.faqs.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteFaq(idx)}
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Answer"
                          value={faq.answer}
                          onChange={(e) => handleUpdateFaq(idx, 'answer', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded bg-white resize-y"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Popular Routes */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      FOOTER POPULAR ROUTES ({currentSiteContent.popularRoutes.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddPopularRoute}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Popular Route
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentSiteContent.popularRoutes.map((route, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 bg-[#f8f9fa] flex items-start gap-2"
                      >
                        <div className="flex-1 grid grid-cols-1 gap-1.5">
                          <input
                            type="text"
                            placeholder="Link Label (e.g. Delhi to Jaipur Cab)"
                            value={route.label}
                            onChange={(e) =>
                              handleUpdatePopularRoute(idx, 'label', e.target.value)
                            }
                            className="w-full h-8 px-2.5 text-xs font-medium border border-slate-200 rounded bg-white"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              placeholder="Pickup"
                              value={route.pickup}
                              onChange={(e) =>
                                handleUpdatePopularRoute(idx, 'pickup', e.target.value)
                              }
                              className="w-full h-8 px-2 text-xs border border-slate-200 rounded bg-white"
                            />
                            <input
                              type="text"
                              placeholder="Destination"
                              value={route.destination}
                              onChange={(e) =>
                                handleUpdatePopularRoute(idx, 'destination', e.target.value)
                              }
                              className="w-full h-8 px-2 text-xs border border-slate-200 rounded bg-white"
                            />
                          </div>
                        </div>
                        {currentSiteContent.popularRoutes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeletePopularRoute(idx)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Changes Customer website par dikhane ke liye Save button dabaye.
                </p>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  Save Page Descriptions
                </button>
              </div>
            </form>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl space-y-6"
            >
              <div>
                <h2 className="font-editorial text-xl font-bold text-slate-900">
                  Dispatch &amp; Billing Policy Configuration
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Configure contact numbers, office addresses, and standard outstation rules.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    24/7 Dispatch Phone
                  </label>
                  <input
                    type="text"
                    value={settings.dispatchPhone}
                    onChange={(e) => setSettings({ ...settings, dispatchPhone: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Bookings Email
                  </label>
                  <input
                    type="email"
                    value={settings.dispatchEmail}
                    onChange={(e) => setSettings({ ...settings, dispatchEmail: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Jaipur Head Office
                  </label>
                  <input
                    type="text"
                    value={settings.jaipurOffice}
                    onChange={(e) => setSettings({ ...settings, jaipurOffice: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Delhi NCR Branch Desk
                  </label>
                  <input
                    type="text"
                    value={settings.delhiOffice}
                    onChange={(e) => setSettings({ ...settings, delhiOffice: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Min km / day
                  </label>
                  <input
                    type="number"
                    value={settings.minOutstationKmPerDay}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        minOutstationKmPerDay:
                          e.target.value === ''
                            ? ('' as unknown as number)
                            : Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Advance (%)
                  </label>
                  <input
                    type="number"
                    value={settings.bookingAdvancePercent}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingAdvancePercent:
                          e.target.value === ''
                            ? ('' as unknown as number)
                            : Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Airport Buffer (min)
                  </label>
                  <input
                    type="number"
                    value={settings.airportWaitBufferMin}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        airportWaitBufferMin:
                          e.target.value === ''
                            ? ('' as unknown as number)
                            : Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Free Cancel (hrs)
                  </label>
                  <input
                    type="number"
                    value={settings.freeCancellationHours}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        freeCancellationHours:
                          e.target.value === ''
                            ? ('' as unknown as number)
                            : Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-[#f8f9fa]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
                >
                  Save Configuration
                </button>
                {settingsSaved && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Check className="w-4 h-4" />
                    Configuration saved
                  </span>
                )}
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
