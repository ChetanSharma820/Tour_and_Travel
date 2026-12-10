import type { VehicleSilhouetteType } from '../types';

interface VehicleSilhouetteProps {
  type: VehicleSilhouetteType;
}

export function VehicleSilhouette({ type }: VehicleSilhouetteProps) {
  if (type === 'sedan') {
    return (
      <svg viewBox="0 0 220 72" className="w-full h-14 text-slate-800" fill="none" aria-hidden="true">
        <path
          d="M24 48 H196 C201 48 204 44 204 39 V36 C204 31 196 28 182 27 L154 25 L126 12 H74 L48 26 L26 29 C19 30 16 34 16 40 C16 45 19 48 24 48 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path d="M58 26 L77 16 H123 L145 26 Z" stroke="currentColor" strokeWidth="1.4" />
        <line x1="101" y1="16" x2="101" y2="26" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="54" cy="48" r="11" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="54" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="166" cy="48" r="11" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="166" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  if (type === 'suv') {
    return (
      <svg viewBox="0 0 220 72" className="w-full h-14 text-slate-800" fill="none" aria-hidden="true">
        <path
          d="M22 48 H198 C202 48 205 44 205 39 V32 C205 27 198 24 184 23 L156 21 L136 10 H46 C38 10 33 15 30 23 L22 26 C18 28 16 32 16 39 C16 45 18 48 22 48 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path d="M39 23 L46 14 H132 L149 23 Z" stroke="currentColor" strokeWidth="1.4" />
        <line x1="78" y1="14" x2="78" y2="23" stroke="currentColor" strokeWidth="1.4" />
        <line x1="112" y1="14" x2="112" y2="23" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="54" cy="48" r="12" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="54" cy="48" r="5" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="168" cy="48" r="12" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="168" cy="48" r="5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  if (type === 'van') {
    return (
      <svg viewBox="0 0 220 72" className="w-full h-14 text-slate-800" fill="none" aria-hidden="true">
        <path
          d="M18 48 H200 C204 48 206 44 206 39 V26 C206 20 198 11 186 10 H30 C23 10 18 15 18 22 V48 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <rect x="28" y="16" width="38" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
        <rect x="74" y="16" width="42" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
        <rect x="124" y="16" width="38" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M170 16 H188 L198 29 H170 Z" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="54" cy="48" r="11.5" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="54" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="168" cy="48" r="11.5" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="168" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 72" className="w-full h-14 text-slate-800" fill="none" aria-hidden="true">
      <rect x="14" y="9" width="192" height="39" rx="6" stroke="currentColor" strokeWidth="1.75" />
      <rect x="22" y="15" width="32" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="60" y="15" width="32" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="98" y="15" width="32" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="136" y="15" width="32" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="174" y="15" width="24" height="18" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="52" cy="48" r="11.5" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="52" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="168" cy="48" r="11.5" fill="#f8f9fa" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="168" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
