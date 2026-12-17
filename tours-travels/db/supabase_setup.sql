-- ============================================================================
-- Surya Tours & Travels — Complete Supabase (PostgreSQL) Creation & Seed File
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Registered Drivers Master Table
CREATE TABLE IF NOT EXISTS drivers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  license_no VARCHAR(64) NOT NULL UNIQUE,
  experience_years INT NOT NULL DEFAULT 5,
  police_verified BOOLEAN NOT NULL DEFAULT TRUE,
  hill_certified BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(24) NOT NULL DEFAULT 'Available'
);

-- 2. Fleet & Cars Master Table (Nullable FK to Registered Drivers)
CREATE TABLE IF NOT EXISTS fleet_vehicles (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(48) NOT NULL,
  reg_number VARCHAR(48) NOT NULL UNIQUE,
  assigned_driver_id VARCHAR(64) NULL REFERENCES drivers(id) ON DELETE SET NULL,
  seats VARCHAR(32) NOT NULL,
  luggage VARCHAR(80) NOT NULL DEFAULT '4 Bags',
  ideal_for VARCHAR(255) NOT NULL DEFAULT '',
  silhouette_type VARCHAR(24) NOT NULL DEFAULT 'suv',
  fuel_type VARCHAR(32) NOT NULL DEFAULT 'Diesel',
  odometer_km INT NOT NULL DEFAULT 0,
  permit_expiry DATE NULL,
  image TEXT DEFAULT '',
  rate_per_km INT NOT NULL,
  local_package_8hr INT NOT NULL,
  local_package_label VARCHAR(64) NOT NULL DEFAULT 'Local 8 hr / 80 km',
  driver_allowance_per_day INT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'Available'
);

ALTER TABLE fleet_vehicles ADD COLUMN IF NOT EXISTS local_package_label VARCHAR(64) NOT NULL DEFAULT 'Local 8 hr / 80 km';
ALTER TABLE fleet_vehicles ADD COLUMN IF NOT EXISTS image TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_fleet_assigned_driver ON fleet_vehicles (assigned_driver_id);

-- 3. Customer Enquiries & Bookings Table
CREATE TABLE IF NOT EXISTS enquiries (
  id VARCHAR(64) PRIMARY KEY,
  reference VARCHAR(24) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at_display VARCHAR(32) NOT NULL,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  trip_type VARCHAR(48) NOT NULL DEFAULT 'Outstation',
  pickup VARCHAR(160) NOT NULL,
  destination VARCHAR(200) NOT NULL,
  travel_date VARCHAR(32) NOT NULL,
  vehicle_name VARCHAR(120) NOT NULL,
  passengers INT NOT NULL DEFAULT 2,
  estimated_fare INT NULL,
  notes TEXT DEFAULT '',
  status VARCHAR(24) NOT NULL DEFAULT 'New',
  assigned_vehicle_id VARCHAR(64) NULL REFERENCES fleet_vehicles(id) ON DELETE SET NULL,
  assigned_driver_id VARCHAR(64) NULL REFERENCES drivers(id) ON DELETE SET NULL,
  assigned_chauffeur VARCHAR(120) NOT NULL DEFAULT 'Unassigned',
  assigned_chauffeur_phone VARCHAR(32) NOT NULL DEFAULT '',
  vehicle_reg VARCHAR(48) NOT NULL DEFAULT 'Pending'
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at DESC);

-- 4. Car Departure-Return Trip Logbook
CREATE TABLE IF NOT EXISTS car_trip_logs (
  id VARCHAR(64) PRIMARY KEY,
  booking_ref VARCHAR(32) NOT NULL,
  vehicle_id VARCHAR(64) NULL REFERENCES fleet_vehicles(id) ON DELETE SET NULL,
  vehicle_name VARCHAR(120) NOT NULL DEFAULT '',
  vehicle_reg VARCHAR(48) NOT NULL,
  driver_id VARCHAR(64) NULL REFERENCES drivers(id) ON DELETE SET NULL,
  driver_name VARCHAR(120) NOT NULL,
  route VARCHAR(200) NOT NULL,
  departure_date DATE NOT NULL,
  departure_time VARCHAR(16) NOT NULL,
  start_km INT NOT NULL,
  return_date DATE NOT NULL,
  return_time VARCHAR(16) NOT NULL,
  end_km INT NOT NULL,
  toll_amount INT NOT NULL DEFAULT 0,
  driver_allowance INT NOT NULL DEFAULT 0,
  fuel_or_other_expense INT NOT NULL DEFAULT 0,
  total_bill_amount INT NOT NULL DEFAULT 0,
  payment_status VARCHAR(24) NOT NULL DEFAULT 'Pending',
  remarks TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_trip_logs_dep_date ON car_trip_logs (departure_date DESC);
CREATE INDEX IF NOT EXISTS idx_trip_logs_driver ON car_trip_logs (driver_id);
CREATE INDEX IF NOT EXISTS idx_trip_logs_vehicle ON car_trip_logs (vehicle_id);

-- 5. Tour Packages Table
CREATE TABLE IF NOT EXISTS tour_packages (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  region VARCHAR(180) NOT NULL,
  category VARCHAR(48) NOT NULL,
  duration VARCHAR(48) NOT NULL,
  starting_price INT NOT NULL,
  vehicle_class VARCHAR(120) NULL DEFAULT '',
  summary TEXT DEFAULT '',
  image TEXT DEFAULT '',
  route_stops JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE tour_packages ALTER COLUMN vehicle_class DROP NOT NULL;
ALTER TABLE tour_packages ADD COLUMN IF NOT EXISTS image TEXT DEFAULT '';

-- 6. Dispatch & Billing Settings Table
CREATE TABLE IF NOT EXISTS dispatch_settings (
  id INT PRIMARY KEY DEFAULT 1,
  dispatch_phone VARCHAR(32) NOT NULL,
  dispatch_email VARCHAR(160) NOT NULL,
  jaipur_office VARCHAR(255) NOT NULL,
  delhi_office VARCHAR(255) NOT NULL,
  min_outstation_km_per_day INT NOT NULL DEFAULT 250,
  booking_advance_percent INT NOT NULL DEFAULT 20,
  airport_wait_buffer_min INT NOT NULL DEFAULT 45,
  free_cancellation_hours INT NOT NULL DEFAULT 24,
  default_outstation_km INT NOT NULL DEFAULT 280,
  airport_transfer_percent INT NOT NULL DEFAULT 58,
  tour_package_km INT NOT NULL DEFAULT 750,
  tour_package_days INT NOT NULL DEFAULT 3,
  site_content JSONB NOT NULL DEFAULT '{}'::jsonb
);

ALTER TABLE dispatch_settings ADD COLUMN IF NOT EXISTS default_outstation_km INT NOT NULL DEFAULT 280;
ALTER TABLE dispatch_settings ADD COLUMN IF NOT EXISTS airport_transfer_percent INT NOT NULL DEFAULT 58;
ALTER TABLE dispatch_settings ADD COLUMN IF NOT EXISTS tour_package_km INT NOT NULL DEFAULT 750;
ALTER TABLE dispatch_settings ADD COLUMN IF NOT EXISTS tour_package_days INT NOT NULL DEFAULT 3;
ALTER TABLE dispatch_settings ADD COLUMN IF NOT EXISTS site_content JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Ensure API server using publishable/anon key can read & write via PostgREST
-- (When switching to service_role key in production, you can enable RLS policies)
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
ALTER TABLE fleet_vehicles DISABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries DISABLE ROW LEVEL SECURITY;
ALTER TABLE car_trip_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE tour_packages DISABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_settings DISABLE ROW LEVEL SECURITY;
