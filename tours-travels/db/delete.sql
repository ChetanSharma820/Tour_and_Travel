-- ============================================================================
-- Surya Tours & Travels — Delete All Data (Keep Tables & Schema Intact)
-- Safe for PostgreSQL / Supabase SQL Editor
-- ============================================================================

-- Option 1: Fast truncate of all rows across all tables
TRUNCATE TABLE
  car_trip_logs,
  enquiries,
  fleet_vehicles,
  drivers,
  tour_packages,
  dispatch_settings
RESTART IDENTITY CASCADE;

-- ============================================================================
-- Option 2 (Optional): Drop all tables completely if resetting schema too
-- Uncomment the lines below only if you want to remove the tables themselves:
--
-- DROP TABLE IF EXISTS car_trip_logs CASCADE;
-- DROP TABLE IF EXISTS enquiries CASCADE;
-- DROP TABLE IF EXISTS fleet_vehicles CASCADE;
-- DROP TABLE IF EXISTS drivers CASCADE;
-- DROP TABLE IF EXISTS tour_packages CASCADE;
-- DROP TABLE IF EXISTS dispatch_settings CASCADE;
-- ============================================================================
