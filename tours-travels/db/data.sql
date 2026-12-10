-- ============================================================================
-- Surya Tours & Travels — Dummy / Seed Data (Optional)
-- Run this AFTER running supabase_setup.sql if you want sample data.
-- ============================================================================

INSERT INTO drivers (id, name, phone, license_no, experience_years, police_verified, hill_certified, status) VALUES
  ('drv-1', 'Devendra Singh', '+91 98291 10021', 'RJ14-20160048291', 10, TRUE, TRUE, 'On Duty'),
  ('drv-2', 'Vikram Shekhawat', '+91 98291 10045', 'RJ14-20180091234', 8, TRUE, FALSE, 'Available'),
  ('drv-3', 'Ramesh Thakur', '+91 98114 22310', 'DL03-20150077112', 11, TRUE, TRUE, 'Available'),
  ('drv-4', 'Mahendra Yadav', '+91 98294 88102', 'RJ14-20170065120', 9, TRUE, TRUE, 'On Duty'),
  ('drv-5', 'Suresh Gurjar', '+91 98295 44019', 'RJ14-20190033418', 7, TRUE, TRUE, 'Available')
ON CONFLICT (id) DO NOTHING;

INSERT INTO fleet_vehicles (id, name, category, reg_number, assigned_driver_id, seats, luggage, ideal_for, silhouette_type, fuel_type, odometer_km, permit_expiry, rate_per_km, local_package_8hr, driver_allowance_per_day, status) VALUES
  ('innova-crysta', 'Toyota Innova Crysta', 'SUVs & MUVs', 'RJ-14-TD-4821', 'drv-1', '6+1 / 7+1 Passengers', '4 Large + 2 Cabin Bags', 'Family outstation tours, senior citizens & executive highway travel', 'suv', 'Diesel', 64280, '2027-08-15', 19, 3200, 400, 'On Trip'),
  ('swift-dzire', 'Maruti Swift Dzire / Honda Amaze', 'Sedans', 'RJ-14-TC-2190', 'drv-2', '4+1 Passengers', '2 Large + 2 Cabin Bags', 'Airport pickups, couples, solo business travel & city meetings', 'sedan', 'CNG / Petrol', 41920, '2027-05-20', 12, 1900, 300, 'Available'),
  ('maruti-ertiga', 'Maruti Ertiga / Kia Carens', 'SUVs & MUVs', 'DL-1Z-C-9042', 'drv-3', '6+1 Passengers', '3 Medium Bags', 'Budget family vacations, weekend trips & intercity airport groups', 'suv', 'Diesel', 52110, '2027-11-10', 15, 2500, 350, 'Available'),
  ('force-urbania-12', 'Force Urbania 12-Seater', 'Tempo Travellers', 'RJ-14-PA-7710', 'drv-4', '12+1 Passengers', '10 Suitcases (Dedicated Boot)', 'Executive offsites, NRI family reunions & multi-city heritage circuits', 'van', 'Diesel', 28450, '2028-02-28', 32, 6200, 600, 'On Trip'),
  ('tempo-traveller-17', 'Maharaja Tempo Traveller 17-Seater', 'Tempo Travellers', 'RJ-14-PA-3309', 'drv-5', '17+1 Passengers', '14 Bags + Roof Carrier', 'Extended family pilgrimages, wedding guests & group hill tours', 'van', 'Diesel', 73100, '2027-04-12', 26, 5200, 550, 'Available'),
  ('volvo-coach-45', '45-Seater Luxury AC Coach', 'Coaches', 'RJ-14-PB-9001', NULL, '45 Passengers', 'Full Under-Deck Luggage Bay', 'Corporate conferences, destination weddings & university tours', 'coach', 'Diesel', 112400, '2027-09-30', 62, 14500, 1000, 'Maintenance')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tour_packages (id, title, region, category, duration, starting_price, vehicle_class, summary, image, route_stops, active) VALUES
  ('royal-rajasthan-circuit', 'Royal Rajasthan Heritage Circuit', 'Jaipur · Jodhpur · Udaipur', 'Heritage', '6 Days / 5 Nights', 18500, 'Private AC Toyota Innova Crysta', 'Explore Rajputana hill forts, lakeside havelis, and artisanal bazaars at an unhurried family pace with an experienced Rajasthan highway chauffeur.', '', '["Jaipur","Pushkar","Jodhpur","Udaipur"]'::jsonb, TRUE),
  ('himachal-shimla-manali', 'Himachal Pine Valley & Manali Escape', 'Shimla · Kullu · Manali · Atal Tunnel', 'Mountains', '6 Days / 5 Nights', 16900, 'Private AC Vehicle', 'A crisp Himalayan road journey driven exclusively by hill-certified chauffeurs, linking colonial ridges, cedar valleys, and high-altitude snow viewpoints.', '', '["Chandigarh","Shimla","Kullu","Manali","Sissu"]'::jsonb, TRUE),
  ('kashi-ayodhya-yatra', 'Varanasi, Ayodhya & Prayagraj Yatra', 'Varanasi · Sarnath · Prayagraj · Ayodhya', 'Pilgrimage', '5 Days / 4 Nights', 14800, 'Private AC Maruti Ertiga / Kia Carens', 'Senior-friendly spiritual circuit planned with calm early-morning darshan windows, clean vegetarian hotel dining, and courteous local drivers.', '', '["Varanasi","Sarnath","Prayagraj","Ayodhya"]'::jsonb, TRUE),
  ('golden-triangle-classic', 'Golden Triangle Express: Delhi, Agra & Jaipur', 'New Delhi · Agra · Fatehpur Sikri · Jaipur', 'Heritage', '4 Days / 3 Nights', 12400, 'Private AC Vehicle', 'India’s signature cultural triangle via the Yamuna Expressway, optimized for international visitors, NRI families, and long-weekend travelers.', '', '["Delhi","Agra","Fatehpur Sikri","Jaipur"]'::jsonb, TRUE),
  ('udaipur-mount-abu-weekend', 'Udaipur, Kumbhalgarh & Mount Abu Retreat', 'Udaipur · Kumbhalgarh · Mount Abu', 'Weekend', '4 Days / 3 Nights', 11800, '', 'Compact monsoon and winter getaway pairing Mewar’s 36-kilometre fortress wall with Rajasthan’s only hill station and marble Dilwara temples.', '', '["Udaipur","Kumbhalgarh","Mount Abu"]'::jsonb, TRUE),
  ('rishikesh-mussoorie-weekend', 'Rishikesh Ganga Wellness & Mussoorie Hills', 'Haridwar · Rishikesh · Mussoorie', 'Weekend', '3 Days / 2 Nights', 9600, 'Private AC Maruti Swift Dzire / Honda Amaze', 'A crisp Friday-to-Sunday escape from Delhi NCR combining Ganga evening aarti, quiet riverside cafés, and misty Landour cedar walks.', '', '["Delhi NCR","Haridwar","Rishikesh","Mussoorie"]'::jsonb, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO enquiries (id, reference, created_at_display, name, phone, email, trip_type, pickup, destination, travel_date, vehicle_name, passengers, estimated_fare, notes, status, assigned_vehicle_id, assigned_driver_id, assigned_chauffeur, assigned_chauffeur_phone, vehicle_reg) VALUES
  ('enq-1', 'ST-482910', '10 Dec 2026', 'Anirudh Kulkarni', '+91 98201 55432', 'anirudh.k@finedge.in', 'Tour Package', 'Jaipur', 'Royal Rajasthan Heritage Circuit', '2026-12-14', 'Toyota Innova Crysta', 4, 37000, 'Senior-friendly pace, 4-star heritage stays requested.', 'Confirmed', 'innova-crysta', 'drv-1', 'Devendra Singh', '+91 98291 10021', 'RJ-14-TD-4821'),
  ('enq-2', 'ST-482945', '10 Dec 2026', 'Meenakshi Rathore', '+91 98292 11904', 'meenakshi@ambercourtyard.com', 'Outstation', 'New Delhi / IGI Airport', 'Jaipur', '2026-12-12', 'Force Urbania 12-Seater', 10, 9400, 'Wedding guests arriving on AI-435 at T3.', 'Quoted', 'force-urbania-12', 'drv-4', 'Mahendra Yadav', '+91 98294 88102', 'RJ-14-PA-7710'),
  ('enq-3', 'ST-482988', '10 Dec 2026', 'Rajiv Malhotra', '+91 98110 77234', 'rajiv@malhotrastudio.in', 'Airport Transfer', 'New Delhi / IGI Airport', 'Agra', '2026-12-11', 'Maruti Swift Dzire / Honda Amaze', 2, 3300, 'Same-day return via Yamuna Expressway.', 'New', NULL, NULL, 'Unassigned', '', 'Pending')
ON CONFLICT (id) DO NOTHING;

INSERT INTO car_trip_logs (id, booking_ref, vehicle_id, vehicle_name, vehicle_reg, driver_id, driver_name, route, departure_date, departure_time, start_km, return_date, return_time, end_km, toll_amount, driver_allowance, fuel_or_other_expense, total_bill_amount, payment_status, remarks) VALUES
  ('log-1', 'ST-482105', 'innova-crysta', 'Toyota Innova Crysta', 'RJ-14-TD-4821', 'drv-1', 'Devendra Singh', 'Jaipur -> Agra -> Jaipur', '2026-12-08', '06:30', 63770, '2026-12-09', '21:15', 64280, 1180, 800, 3200, 11670, 'Paid', 'FASTag tolls verified; customer paid via UPI.'),
  ('log-2', 'ST-482690', 'swift-dzire', 'Maruti Swift Dzire / Honda Amaze', 'RJ-14-TC-2190', 'drv-2', 'Vikram Shekhawat', 'Jaipur Airport -> City Palace -> Jaipur', '2026-12-10', '09:00', 41835, '2026-12-10', '17:30', 41920, 120, 300, 650, 2320, 'Pending', '8hr/80km local charter + 5 extra km.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO dispatch_settings (id, dispatch_phone, dispatch_email, jaipur_office, delhi_office, min_outstation_km_per_day, booking_advance_percent, airport_wait_buffer_min, free_cancellation_hours) VALUES
  (1, '+91 98290 44120', 'bookings@toursindia.com', '214 Panch Batti, M.I. Road, Jaipur 302001', 'Mahipalpur / Aerocity, New Delhi', 250, 20, 45, 24)
ON CONFLICT (id) DO NOTHING;
