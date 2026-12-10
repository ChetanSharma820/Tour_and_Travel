interface RouteMapCardProps {
  stops: string[];
  region: string;
  duration: string;
}

export function RouteMapCard({ stops, region, duration }: RouteMapCardProps) {
  return (
    <div className="w-full h-full bg-slate-900 text-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
      <svg
        viewBox="0 0 400 220"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <pattern id="grid-lines" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="400" height="220" fill="url(#grid-lines)" />
        <path
          d="M 36 168 C 110 165, 130 92, 204 102 C 278 112, 300 58, 364 56"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs text-slate-300 font-mono">
        <span>Curated Road Circuit</span>
        <span className="tabular-nums">{duration}</span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <div className="flex items-center justify-between gap-2">
          {stops.map((stop, index) => (
            <div key={stop} className="flex items-center flex-1 last:flex-none min-w-0">
              <div className="flex flex-col items-start min-w-0">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-amber-400 bg-slate-900 mb-2 shrink-0" />
                <span className="text-xs font-medium text-white truncate max-w-[84px]">
                  {stop}
                </span>
              </div>
              {index < stops.length - 1 && (
                <div className="h-px bg-slate-600 flex-1 mx-2 -mt-5" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 text-xs text-slate-400 truncate">{region}</div>
    </div>
  );
}
