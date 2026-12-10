import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  DESTINATION_CITIES,
  FLEET_VEHICLES,
  PICKUP_CITIES,
  ROUTE_DISTANCES,
  TRIP_TYPES,
} from '../data/travelData';
import type { FareRules, TripType } from '../types';

export interface EstimatorResult {
  tripType: TripType;
  pickup: string;
  destination: string;
  travelDate: string;
  vehicleId: string;
  vehicleName: string;
  estimatedFare: number;
  fareSummary: string;
}

interface FareEstimatorProps {
  onProceedWithEstimate: (estimate: EstimatorResult) => void;
  vehicles?: typeof FLEET_VEHICLES;
  fareRules?: FareRules;
}

const DEFAULT_FARE_RULES: FareRules = {
  minOutstationKmPerDay: 250,
  defaultOutstationKm: 280,
  airportTransferPercent: 58,
  tourPackageKm: 750,
  tourPackageDays: 3,
  airportWaitBufferMin: 45,
};

function getDefaultTomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

export function FareEstimator({
  onProceedWithEstimate,
  vehicles = FLEET_VEHICLES,
  fareRules = DEFAULT_FARE_RULES,
}: FareEstimatorProps) {
  const [tripType, setTripType] = useState<TripType>('Outstation');
  const [pickup, setPickup] = useState('Jaipur');
  const [destination, setDestination] = useState('Udaipur');
  const [travelDate, setTravelDate] = useState(getDefaultTomorrow);
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || 'innova-crysta');

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) || vehicles[0] || FLEET_VEHICLES[0],
    [vehicleId, vehicles]
  );

  const estimate = useMemo(() => {
    const pickupKey = pickup.split(' /')[0];
    const destKey = destination.split(' &')[0];
    const forwardKey = `${pickupKey}|${destKey}`;
    const reverseKey = `${destKey}|${pickupKey}`;
    const route = ROUTE_DISTANCES[forwardKey] || ROUTE_DISTANCES[reverseKey];

    if (tripType === 'Airport Transfer') {
      return {
        amount: Math.round(
          selectedVehicle.localPackage8Hr * (fareRules.airportTransferPercent / 100)
        ),
        detail: `Fixed terminal transfer · ${fareRules.airportWaitBufferMin} min free waiting`,
      };
    }

    if (tripType === 'Local Sightseeing') {
      return {
        amount: selectedVehicle.localPackage8Hr,
        detail: `${selectedVehicle.localPackageLabel || '8 hrs / 80 km city charter'} · AC included`,
      };
    }

    if (tripType === 'Tour Package') {
      return {
        amount:
          selectedVehicle.ratePerKm * fareRules.tourPackageKm +
          selectedVehicle.driverAllowancePerDay * fareRules.tourPackageDays,
        detail: `Indicative ${fareRules.tourPackageDays}-day private tour vehicle + driver allowance`,
      };
    }

    const baseDistance = route ? route.distanceKm : fareRules.defaultOutstationKm;
    const billedDistance = Math.max(baseDistance, fareRules.minOutstationKmPerDay);
    const total = billedDistance * selectedVehicle.ratePerKm + selectedVehicle.driverAllowancePerDay;
    const durationNote = route ? ` · ~${route.durationHrs}` : '';

    return {
      amount: total,
      detail: `~${billedDistance} km base + ₹${selectedVehicle.driverAllowancePerDay} driver allowance${durationNote}`,
    };
  }, [tripType, pickup, destination, selectedVehicle, fareRules]);

  return (
    <section
      aria-label="Instant fare estimator and booking bar"
      className="max-w-[1200px] mx-auto px-5 sm:px-6 -mt-2 relative z-20"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onProceedWithEstimate({
            tripType,
            pickup,
            destination:
              tripType === 'Local Sightseeing' ? `${pickup} Local City Tour` : destination,
            travelDate,
            vehicleId: selectedVehicle.id,
            vehicleName: selectedVehicle.name,
            estimatedFare: estimate.amount,
            fareSummary: estimate.detail,
          });
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div
            role="tablist"
            aria-label="Trip type"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {TRIP_TYPES.map((type) => {
              const active = tripType === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTripType(type)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="flex items-baseline gap-2.5 text-sm">
            <span className="text-slate-500">Indicative fare:</span>
            <span className="font-mono font-medium text-lg text-slate-900 tabular-nums">
              ₹{estimate.amount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div>
            <label htmlFor="est-pickup" className="block text-xs font-medium text-slate-600 mb-1.5">
              Pickup City
            </label>
            <select
              id="est-pickup"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
            >
              {PICKUP_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="est-dest" className="block text-xs font-medium text-slate-600 mb-1.5">
              {tripType === 'Local Sightseeing' ? 'Sightseeing Scope' : 'Destination'}
            </label>
            {tripType === 'Local Sightseeing' ? (
              <input
                id="est-dest"
                type="text"
                readOnly
                value={`${pickup} Full-Day Sightseeing`}
                className="w-full h-11 px-3.5 text-sm text-slate-600 bg-slate-100 border border-slate-200 rounded-lg"
              />
            ) : (
              <select
                id="est-dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full h-11 px-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
              >
                {DESTINATION_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label htmlFor="est-date" className="block text-xs font-medium text-slate-600 mb-1.5">
              Travel Date
            </label>
            <input
              id="est-date"
              type="date"
              value={travelDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="est-vehicle" className="block text-xs font-medium text-slate-600 mb-1.5">
              Vehicle Class
            </label>
            <select
              id="est-vehicle"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
            >
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} (₹{vehicle.ratePerKm}/km)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            {estimate.detail}. Tolls &amp; state parking at actual FASTag receipts.
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Confirmed Quote
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
