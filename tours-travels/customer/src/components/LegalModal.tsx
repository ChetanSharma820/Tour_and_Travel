import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LegalModalProps {
  docType: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const isPrivacy = docType === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 id="legal-modal-title" className="font-editorial text-2xl font-bold text-slate-900">
              {isPrivacy ? 'Privacy Policy' : 'Booking & Cancellation Policy'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Effective January 2026 · Tours &amp; Travels
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="pt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
          {isPrivacy ? (
            <>
              <p>
                Tours &amp; Travels collects only the contact and itinerary details necessary
                to prepare written quotes, assign commercial chauffeurs, and coordinate hotel or
                airport transfers on your behalf.
              </p>
              <p>
                <strong className="text-slate-900">Use of Information:</strong> Your phone number,
                email address, and pickup coordinates are shared strictly with our internal dispatch
                desk and your assigned chauffeur prior to departure. We never sell or lease
                traveller contact lists to third-party telemarketers.
              </p>
              <p>
                <strong className="text-slate-900">Local Browser Storage:</strong> Submitted
                enquiries on this site are saved locally on your device so you can retrieve
                reference numbers without creating an account. You can clear them at any time from
                the Saved Enquiries tab.
              </p>
              <p>
                <strong className="text-slate-900">Data Requests:</strong> Email{' '}
                <span className="font-mono text-slate-900">bookings@toursindia.com</span> to
                request deletion of historical invoices or travel records.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong className="text-slate-900">Confirmation &amp; Advance:</strong> Outstation
                vehicles and multi-day packages are confirmed upon receipt of a 20% advance against
                a written tariff sheet. Balance payment is settled at trip completion via UPI, bank
                transfer, or corporate invoice.
              </p>
              <p>
                <strong className="text-slate-900">Free Cancellation Window:</strong> Cancellations
                made 24 hours or more before scheduled pickup receive a 100% refund of the vehicle
                advance within 3 business days.
              </p>
              <p>
                <strong className="text-slate-900">Kilometre &amp; Toll Transparency:</strong>{' '}
                Outstation billing follows a 250 km/day minimum running policy. Highway FASTag tolls,
                interstate permits, and airport parking are billed strictly at actual receipts.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
