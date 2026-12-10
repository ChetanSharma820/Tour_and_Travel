-- ============================================================================
-- Surya Tours & Travels — SQL Queries (Admin Dispatch, FK Assignment & Reports)
-- ============================================================================

-- 1. Assign a registered driver (or NULL) to a car
UPDATE fleet_vehicles
SET assigned_driver_id = $2 -- Pass registered driver ID or NULL
WHERE id = $1
RETURNING *;

-- 2. Fetch Cars with their assigned Registered Driver's Name & Phone
SELECT
  f.*,
  d.name AS driver_name,
  d.phone AS driver_phone
FROM fleet_vehicles f
LEFT JOIN drivers d ON f.assigned_driver_id = d.id
ORDER BY f.category, f.name;

-- 3. Confirm Enquiry & Assign Car (auto-links Car's assigned Driver & Driver Phone)
UPDATE enquiries e
SET
  status = 'Confirmed',
  assigned_vehicle_id = f.id,
  vehicle_reg = f.reg_number,
  assigned_driver_id = d.id,
  assigned_chauffeur = COALESCE(d.name, 'Unassigned'),
  assigned_chauffeur_phone = COALESCE(d.phone, '')
FROM fleet_vehicles f
LEFT JOIN drivers d ON f.assigned_driver_id = d.id
WHERE e.id = $1 AND f.id = $2
RETURNING e.*;

-- 4. REPORT: Driver-wise Trips & KM (Daily + Monthly)
SELECT
  d.id AS driver_id,
  d.name AS driver_name,
  d.phone AS driver_phone,
  COUNT(t.id) FILTER (WHERE t.departure_date = $1::date) AS trips_on_day,
  COALESCE(SUM(GREATEST(0, t.end_km - t.start_km)) FILTER (WHERE t.departure_date = $1::date), 0) AS km_on_day,
  COUNT(t.id) FILTER (WHERE TO_CHAR(t.departure_date, 'YYYY-MM') = $2) AS trips_in_month,
  COALESCE(SUM(GREATEST(0, t.end_km - t.start_km)) FILTER (WHERE TO_CHAR(t.departure_date, 'YYYY-MM') = $2), 0) AS km_in_month
FROM drivers d
LEFT JOIN car_trip_logs t ON t.driver_id = d.id
GROUP BY d.id, d.name, d.phone
ORDER BY km_in_month DESC;

-- 5. REPORT: Car-wise Monthly Running (Trips & Total KM per Month)
SELECT
  TO_CHAR(t.departure_date, 'YYYY-MM') AS month,
  f.reg_number,
  f.name AS vehicle_name,
  COUNT(t.id) AS total_trips,
  COALESCE(SUM(GREATEST(0, t.end_km - t.start_km)), 0) AS total_km_driven,
  COALESCE(SUM(t.total_bill_amount), 0) AS total_billing
FROM car_trip_logs t
LEFT JOIN fleet_vehicles f ON t.vehicle_id = f.id
GROUP BY TO_CHAR(t.departure_date, 'YYYY-MM'), f.reg_number, f.name
ORDER BY month DESC, total_km_driven DESC;

-- 6. CUSTOMER -> DB: Active Tour Packages & Available Cars for Storefront
SELECT * FROM tour_packages WHERE active = TRUE ORDER BY starting_price ASC;
SELECT * FROM fleet_vehicles ORDER BY rate_per_km ASC;
