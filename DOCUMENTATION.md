# Surya Tours & Travels — Project Documentation

Complete technical documentation for the **Surya Tours & Travels** web platform, covering the Customer Storefront, Admin & Dispatch Console, Shared API Server, Configurable Paths, and Database Integration.

---

## 1. Architecture Overview

The project is organized under a single parent directory (`surya-travels/`) with three decoupled applications:

```text
Ritik Sir ka project/
├── DOCUMENTATION.md                  # This project documentation
├── DEPLOYMENT_SEO_CHECKLIST.md       # Linux VM (app1/app2) + Google SEO checklist
└── surya-travels/
    ├── customer/                     # Customer Storefront (React + Vite + Tailwind) -> :5173
    │   ├── .env                      # Configurable API base & proxy target
    │   ├── vite.config.ts            # Proxy /api -> VITE_API_TARGET, vendor chunking
    │   └── src/
    │       ├── App.tsx               # Hero, Fare Estimator, Specialities, Packages, Fleet, FAQ, Contact
    │       ├── components/           # Header, FareEstimator, PackageModal, BookingDrawer, LegalModal, Reveal
    │       ├── data/travelData.ts    # Packages, fleet tariffs, routes, testimonials, FAQs
    │       └── assets/images/        # Optimized progressive JPEGs (~887 KB total)
    ├── administrator/                # Admin & Dispatch Console (React + Vite + Tailwind) -> :5174
    │   ├── .env                      # Configurable API base, proxy target & customer URL
    │   ├── vite.config.ts            # Port 5174, proxy /api -> VITE_API_TARGET
    │   └── src/
    │       ├── App.tsx               # Overview KPIs, Enquiries Queue, Fleet, Packages, Settings, WhatsApp redirect
    │       └── data/adminData.ts     # Initial seed data & tariff defaults
    └── server/                       # Shared Backend API (Zero-dependency Node.js) -> :4000
        ├── index.mjs                 # REST API (GET/POST/PATCH/DELETE /api/enquiries)
        ├── data/enquiries.json       # Local JSON persistence store (dev/single-node)
        └── db/
            ├── schema.sql            # PostgreSQL / MySQL table definitions & indexes
            └── queries.sql           # Ready-to-use SQL queries for Admin & Customer DB sync
```

---

## 2. How Customer → Admin Live Sync Works

1. **Customer Submits Booking or Query (`customer/`)**:
   - Submitting via the **Booking Drawer** (`Quick Quote` / `Book a Trip` / `Request Confirmed Quote`) or the **Contact Form** triggers `handleSaveEnquiry()`.
   - It saves a local copy in `localStorage` (`surya_travels_enquiries_v1`) and sends `POST /api/enquiries` to the shared API server.
2. **Shared API Server (`server/index.mjs`)**:
   - Receives the payload, assigns a unique `id` and reference (`ST-XXXXXX`), sets `status: "New"`, `assignedChauffeur: "Unassigned"`, `vehicleReg: "Pending"`, and persists it (currently to `data/enquiries.json`, or PostgreSQL/MySQL using `db/schema.sql` and `db/queries.sql`).
3. **Admin & Dispatch Console (`administrator/`)**:
   - Polls `GET /api/enquiries` every 4 seconds (plus a manual **Live Sync** button).
   - Displays all customer enquiries with search, status filtering (`New`, `Quoted`, `Confirmed`, `Cancelled`), chauffeur & vehicle registration assignment, and deletion (`PATCH` / `DELETE /api/enquiries/:id`).
   - **Status-Aware WhatsApp Redirect**: Clicking **WhatsApp** on any row opens `https://wa.me/<customer-phone>?text=...` with a message tailored to `Confirmed`, `Quoted`, `Cancelled`, or `New` (without mentioning advance refunds on cancellation).

---

## 3. Configurable Paths & Ports (`.env`)

You can change ports, API URLs, or deployment paths anytime without editing source code:

### `surya-travels/customer/.env`
```env
VITE_API_BASE_URL=/api
VITE_API_TARGET=http://localhost:4000
```
- In production (when `customer` is on **VM2 / `app2`** and `server` is on **VM1 / `app1`**), set `VITE_API_BASE_URL=https://api.yourdomain.com/api` or proxy `/api` via Nginx.

### `surya-travels/administrator/.env`
```env
VITE_API_BASE_URL=/api
VITE_API_TARGET=http://localhost:4000
VITE_CUSTOMER_URL=http://localhost:5173
```

### `surya-travels/server/index.mjs` Environment Variables
- `PORT` (default `4000`)
- `DATA_DIR` (default `./data`)

---

## 4. API Reference (`server/index.mjs`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning `{ ok: true, port }` |
| `GET` | `/api/enquiries` | Fetch all customer enquiries/bookings (newest first) |
| `POST` | `/api/enquiries` | Create a new customer enquiry/booking |
| `PATCH` | `/api/enquiries/:id` | Update status, `assignedChauffeur`, or `vehicleReg` |
| `DELETE` | `/api/enquiries/:id` | Delete an enquiry by ID |

---

## 5. Database Integration (`server/db/`)

- **Schema**: [schema.sql](file:///c:/Users/Chetan2/Desktop/Ritik%20Sir%20ka%20project/surya-travels/server/db/schema.sql) defines `enquiries`, `fleet_vehicles`, `tour_packages`, and `dispatch_settings` with indexes on `status`, `created_at`, and `phone`.
- **Queries**: [queries.sql](file:///c:/Users/Chetan2/Desktop/Ritik%20Sir%20ka%20project/surya-travels/server/db/queries.sql) provides parameterized `INSERT`, `SELECT`, search, KPI count, `UPDATE`, and `DELETE` queries so the Admin page pulls customer details directly from PostgreSQL or MySQL.

---

## 6. Running Locally (Windows / Linux)

> **Note for Windows**: Use `npm.cmd` in PowerShell if script execution policy blocks `npm.ps1`. Both `customer` and `administrator` use `@rollup/wasm-node` and Tailwind CSS v3 so no native `.node` addons are required.

```bash
# 1. Start Shared API Server (Port 4000)
cd surya-travels/server
npm start

# 2. Start Customer Website (Port 5173)
cd surya-travels/customer
npm run dev

# 3. Start Admin Console (Port 5174)
cd surya-travels/administrator
npm run dev
```
