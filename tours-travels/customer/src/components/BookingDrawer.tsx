import { type FormEvent, useEffect, useState } from 'react';
import { Check, Copy, Trash2, X } from 'lucide-react';
import { FLEET_VEHICLES } from '../data/travelData';
import type { BookingDraft, SavedEnquiry, TripType } from '../types';

interface BookingDrawerProps {
  open: boolean;
  initialDraft: BookingDraft | null;
  savedEnquiries: SavedEnquiry[];
  vehicles?: typeof FLEET_VEHICLES;
  onClose: () => void;
  onSaveEnquiry: (enquiry: SavedEnquiry) => void;
  onDeleteEnquiry: (id: string) => void;
}

function getDefaultTomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

export function BookingDrawer({
  open,
  initialDraft,
  savedEnquiries,
  vehicles = FLEET_VEHICLES,
  onClose,
  onSaveEnquiry,
  onDeleteEnquiry,
}: BookingDrawerProps) {
  const [activeTab, setActiveTab] = useState<'new' | 'saved'>('new');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tripType, setTripType] = useState<TripType>('Outstation');
  const [pickup, setPickup] = useState('Jaipur');
  const [destination, setDestination] = useState('Udaipur');
  const [travelDate, setTravelDate] = useState(getDefaultTomorrow);
  const [vehicleName, setVehicleName] = useState('Toyota Innova Crysta');
  const [passengers, setPassengers] = useState(4);
  const [notes, setNotes] = useState('');
  const [estimatedFare, setEstimatedFare] = useState<number | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState<SavedEnquiry | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setSubmittedEnquiry(null);
      setErrorMsg('');
      setActiveTab('new');
      if (initialDraft) {
        setTripType(initialDraft.tripType);
        setPickup(initialDraft.pickup);
        setDestination(initialDraft.destination);
        setTravelDate(initialDraft.travelDate || getDefaultTomorrow());
        setVehicleName(initialDraft.vehicleName || 'Toyota Innova Crysta');
        setEstimatedFare(initialDraft.estimatedFare);
        setNotes(initialDraft.notes || '');
      }
    }
  }, [open, initialDraft]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digits = phone.replace(/\D/g, '');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }
    if (email.trim() && !emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }

    setErrorMsg('');
    const ref = `ST-${Math.floor(100000 + Math.random() * 900000)}`;
    const enquiry: SavedEnquiry = {
      id: `${Date.now()}`,
      reference: ref,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      name: trimmedName,
      phone: phone.trim(),
      email: email.trim(),
      tripType,
      pickup: pickup.trim() || 'Jaipur',
      destination: destination.trim() || 'Custom Itinerary',
      travelDate,
      vehicleName,
      passengers,
      estimatedFare,
      notes: notes.trim(),
    };

    onSaveEnquiry(enquiry);
    setSubmittedEnquiry(enquiry);
  };

  const handleCopySummary = async (enquiry: SavedEnquiry) => {
    const text = [
      `Booking Enquiry (${enquiry.reference}) — Tours & Travels`,
      `Name: ${enquiry.name} (${enquiry.phone})`,
      `Service: ${enquiry.tripType}`,
      `Route: ${enquiry.pickup} -> ${enquiry.destination}`,
      `Date: ${enquiry.travelDate} | Vehicle: ${enquiry.vehicleName} | Guests: ${enquiry.passengers}`,
      enquiry.estimatedFare
        ? `Indicative Tariff: INR ${enquiry.estimatedFare.toLocaleString('en-IN')}`
        : '',
      enquiry.notes ? `Notes: ${enquiry.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <h2 id="booking-drawer-title" className="font-editorial text-xl font-bold text-slate-900">
              Trip Quote &amp; Reservation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              24/7 Dispatch Desk · Average reply within 15 minutes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking drawer"
            className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${activeTab === 'new'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              New Enquiry
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums ${activeTab === 'saved'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Saved Enquiries ({savedEnquiries.length})
            </button>
          </div>
        </div>

        <div className="p-6 flex-1">
          {activeTab === 'saved' ? (
            savedEnquiries.length === 0 ? (
              <div className="py-12 text-center border border-slate-200 rounded-lg p-6">
                <p className="text-sm font-medium text-slate-900">No enquiries saved yet</p>
                <p className="text-xs text-slate-500 mt-1.5">
                  Submitted trip quotes appear here so you can reference booking IDs anytime.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('new')}
                  className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  Create an Enquiry
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {savedEnquiries.map((item) => (
                  <div key={item.id} className="border border-slate-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-amber-800">
                        {item.reference} · {item.createdAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteEnquiry(item.id)}
                        aria-label={`Delete enquiry ${item.reference}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.pickup} → {item.destination}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.tripType} · {item.vehicleName} · {item.passengers} guests ·{' '}
                      {item.travelDate}
                    </p>
                    {item.estimatedFare && (
                      <p className="font-mono text-xs text-slate-800 tabular-nums">
                        Indicative fare: ₹{item.estimatedFare.toLocaleString('en-IN')}
                      </p>
                    )}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleCopySummary(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-amber-800 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy WhatsApp-ready summary
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : submittedEnquiry ? (
            <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Enquiry Logged — {submittedEnquiry.reference}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Thank you, {submittedEnquiry.name}. Our dispatch desk has received your request
                    for{' '}
                    <span className="font-medium text-slate-900">
                      {submittedEnquiry.vehicleName}
                    </span>{' '}
                    and will reach out on{' '}
                    <span className="font-mono text-slate-900">{submittedEnquiry.phone}</span>{' '}
                    shortly.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-1.5 text-slate-600">
                <div className="flex justify-between gap-2">
                  <span>Service</span>
                  <span className="font-medium text-slate-900">{submittedEnquiry.tripType}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Route</span>
                  <span className="font-medium text-slate-900">
                    {submittedEnquiry.pickup} → {submittedEnquiry.destination}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Date &amp; Guests</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {submittedEnquiry.travelDate} · {submittedEnquiry.passengers} pax
                  </span>
                </div>
                {submittedEnquiry.estimatedFare && (
                  <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-100">
                    <span>Indicative Estimate</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      ₹{submittedEnquiry.estimatedFare.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleCopySummary(submittedEnquiry)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? 'Copied for WhatsApp' : 'Copy Details for WhatsApp'}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedEnquiry(null)}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  New Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {estimatedFare && (
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  <span className="text-slate-600">Selected indicative fare</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{estimatedFare.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="px-4 py-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vikram Sharma"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bk-phone"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98290 00000"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address (for itinerary PDF)
                </label>
                <input
                  id="bk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Service Type
                  </label>
                  <select
                    id="bk-type"
                    value={tripType}
                    onChange={(e) => setTripType(e.target.value as TripType)}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                  >
                    <option value="Outstation">Outstation Cab</option>
                    <option value="Airport Transfer">Airport Transfer</option>
                    <option value="Local Sightseeing">Local Sightseeing</option>
                    <option value="Tour Package">Holiday Tour Package</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="bk-vehicle"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Preferred Vehicle
                  </label>
                  <select
                    id="bk-vehicle"
                    value={vehicleName}
                    onChange={(e) => setVehicleName(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bk-pickup"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Pickup City / Terminal
                  </label>
                  <input
                    id="bk-pickup"
                    type="text"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="bk-dest" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Destination / Package
                  </label>
                  <input
                    id="bk-dest"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Travel Start Date
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    value={travelDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="bk-pax" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Travellers
                  </label>
                  <input
                    id="bk-pax"
                    type="number"
                    min={1}
                    max={45}
                    value={passengers}
                    onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Flight Number, Hotel Preference or Special Requests
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: e.g. Need luggage carrier, senior-friendly pace, 4-star stays..."
                  className="w-full p-3.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
              >
                Confirm Trip Enquiry
              </button>

              <p className="text-xs text-slate-500 text-center">
                No payment required right now. Receive a fixed written quote before confirming.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
