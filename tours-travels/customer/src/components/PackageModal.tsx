import { useEffect } from 'react';
import { Check, Minus, X } from 'lucide-react';
import type { TourPackage } from '../types';
import { RouteMapCard } from './RouteMapCard';
import { SafeImage } from './SafeImage';

interface PackageModalProps {
  tour: TourPackage | null;
  onClose: () => void;
  onBookPackage: (tour: TourPackage) => void;
}

export function PackageModal({ tour, onClose, onBookPackage }: PackageModalProps) {
  useEffect(() => {
    if (!tour) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tour, onClose]);

  if (!tour) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pkg-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-t-xl">
          {tour.image ? (
            <SafeImage
              src={tour.image}
              alt={tour.imageAlt}
              fallbackTitle={tour.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <RouteMapCard
              stops={tour.routeStops}
              region={tour.region}
              duration={tour.duration}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close package details"
            className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-white/95 text-slate-900 flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-5 left-6 right-6 text-white">
            <p className="text-xs text-slate-200 mb-1">
              {tour.region} · {tour.duration}
              {tour.vehicleClass ? ` · ${tour.vehicleClass}` : ''}
            </p>
            <h3 id="pkg-modal-title" className="font-editorial text-2xl sm:text-3xl font-bold text-white">
              {tour.title}
            </h3>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs text-slate-500">
                Starting package tariff (per person, twin sharing)
              </p>
              <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums mt-0.5">
                ₹{tour.startingPrice.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBookPackage(tour)}
              className="px-6 py-3 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Customize &amp; Request Quote
            </button>
          </div>

          <div>
            <h4 className="text-base font-semibold text-slate-900 mb-4">Day-by-Day Itinerary</h4>
            <ol className="space-y-4">
              {tour.itinerary.map((item) => (
                <li
                  key={item.day}
                  className="grid grid-cols-1 sm:grid-cols-[76px_1fr] gap-1 sm:gap-4 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs font-medium text-amber-800 tabular-nums pt-0.5">
                    Day 0{item.day}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3">Included in Package</h4>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {tour.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3">Not Included</h4>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {tour.exclusions.map((exc) => (
                  <li key={exc} className="flex items-start gap-2.5">
                    <Minus className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
