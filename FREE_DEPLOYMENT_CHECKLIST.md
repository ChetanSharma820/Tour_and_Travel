# Surya Tours & Travels — Free Forever Deployment & Google SEO Checklist

> **Excel Version**: Also available as [Surya_Travels_Free_Deployment_Checklist.xlsx](file:///c:/Users/Chetan2/Desktop/Ritik%20Sir%20ka%20project/Surya_Travels_Free_Deployment_Checklist.xlsx) with step-by-step commands, usage, reasons, and status tracking.

Use this checklist to deploy the complete project (**Customer Site**, **Admin Console**, **Backend API**, and **PostgreSQL Database**) **for ₹0 / \$0 forever**, and rank the Customer website on Google.

---

## Step 1: GitHub Repository Setup (Free Source Control)
1. **Create `.gitignore` in `surya-travels/`**: Exclude `node_modules/`, `dist/`, `.env`, and `server/data/*.json` (optional) so sensitive config and heavy packages are not uploaded.
2. **Initialize Git & Push**:
   ```bash
   git init
   git add .
   git commit -m "Surya Tours & Travels full stack"
   git branch -M main
   git remote add origin https://github.com/<your-username>/surya-tours-travels.git
   git push -u origin main
   ```
   - **Reason**: Vercel, Cloudflare Pages, and Render all auto-deploy directly from GitHub for free whenever you push updates.

---

## Step 2: Free PostgreSQL Database Setup (Neon — `neon.tech`)
1. Sign up at **neon.tech** (no credit card required).
2. Create project `surya-travels-db` (select nearest Asia region like Singapore).
3. Open **SQL Editor** → paste `surya-travels/server/db/schema.sql` → click **Run**.
   - **Reason**: Creates `enquiries`, `fleet_vehicles`, `tour_packages`, and `dispatch_settings` tables permanently in PostgreSQL.
4. Copy the **Connection String** (`postgresql://...?sslmode=require`) and save it safely.

---

## Step 3: Deploy Backend API (`surya-travels/server`) on Render (Free)
1. Sign up at **render.com** using GitHub.
2. Click **New → Web Service** → select `surya-tours-travels`.
3. Set:
   - **Root Directory**: `surya-travels/server`
   - **Runtime**: `Node`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. Add Environment Variables:
   - `PORT` = `4000`
   - `DATABASE_URL` = *(your Neon PostgreSQL connection string)*
5. Deploy and copy your live API URL (e.g. `https://surya-travels-api.onrender.com`).
6. Verify health endpoint: open `https://surya-travels-api.onrender.com/api/health` → must return `{"ok":true}`.
7. **Keep-Alive Ping (Free)**: Sign up at **cron-job.org** or **uptimerobot.com** and ping `https://surya-travels-api.onrender.com/api/health` every **10 minutes** so Render's free tier stays awake and responds fast.

---

## Step 4: Deploy Customer Website (`surya-travels/customer`) on Vercel / Cloudflare Pages
1. Sign up at **vercel.com** (or **pages.cloudflare.com**) with GitHub.
2. Import `surya-tours-travels` → set **Root Directory** to `surya-travels/customer`.
3. Build settings:
   - **Framework**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Environment Variable:
   - `VITE_API_BASE_URL` = `https://surya-travels-api.onrender.com/api`
5. Deploy and copy your Customer URL (e.g. `https://surya-tours.vercel.app`).

---

## Step 5: Deploy Admin Console (`surya-travels/administrator`) on Vercel / Cloudflare Pages
1. In Vercel / Cloudflare Pages, click **Add New Project** → import `surya-tours-travels` again.
2. Set **Root Directory** to `surya-travels/administrator`.
3. Build settings: `npm run build` → `dist`.
4. Environment Variables:
   - `VITE_API_BASE_URL` = `https://surya-travels-api.onrender.com/api`
   - `VITE_CUSTOMER_URL` = `https://surya-tours.vercel.app`
5. Add `<meta name="robots" content="noindex, nofollow" />` in `administrator/index.html` so Google never indexes your private Admin panel.
6. Deploy and copy your Admin URL (e.g. `https://surya-admin.vercel.app`).

---

## Step 6: End-to-End Live Testing
1. Open Customer URL → submit a test booking via **Quick Quote** or **Contact Form**.
2. Open Admin URL → confirm header shows **Live Sync** and the new booking appears in **Booking Enquiries**.
3. Change status to **Confirmed**, enter chauffeur name & vehicle reg, and click **WhatsApp** to verify `wa.me` opens with the pre-filled confirmation message.

---

## Step 7: Free Google Visibility, Indexing & Top Ranking (Detailed Guide)

### 7.1 Add `robots.txt` & `sitemap.xml` (Customer Site Only)
- **What to do**: Create `surya-travels/customer/public/robots.txt` (`Allow: /` + `Sitemap: https://your-customer-url/sitemap.xml`) and `sitemap.xml` listing your main URL and `#packages`, `#fleet`, `#about`, `#contact` sections.
- **Usage & Reason**: Tells Google's crawler which pages to index and ensures your site is discovered quickly.

### 7.2 Google Search Console Verification (100% Free)
- **What to do**:
  1. Go to `https://search.google.com/search-console` and click **Add Property**.
  2. Enter your Customer URL (`https://surya-tours.vercel.app` or your custom domain).
  3. Verify ownership via **HTML tag** (paste `<meta name="google-site-verification" ...>` in `customer/index.html` and push) or **DNS TXT record** (if using a custom domain).
  4. Go to **Sitemaps** → submit `sitemap.xml`.
  5. Go to **URL Inspection** → paste your homepage URL → click **Request Indexing**.
- **Usage & Reason**: Officially registers your website with Google Search, shows which keywords bring traffic, and alerts you to any indexing issues.

### 7.3 Google Business Profile (Free — #1 Driver for Local Travel & Cab Leads)
- **What to do**:
  1. Go to `https://business.google.com` and create a free profile for **Surya Tours & Travels**.
  2. Enter exact business details:
     - **Category**: *Tour Agency* (Primary), *Car Rental Agency* & *Taxi Service* (Secondary).
     - **Address**: `214 Panch Batti, M.I. Road, Jaipur 302001` (and add service areas: Delhi NCR, Udaipur, Agra, Jodhpur, Shimla, Manali, Varanasi).
     - **Phone**: `+91 98290 44120` | **Hours**: Open 24 hours.
     - **Website**: Your live Customer URL.
  3. Upload 5–10 real photos of your Innova Crysta, Force Urbania, Tempo Traveller, and office.
  4. Complete Google's verification (video/phone/postcard).
- **Usage & Reason**: When users search *"outstation cab Jaipur"*, *"Innova Crysta rental Jaipur"*, or *"Golden Triangle tour operator"*, Google shows your Business Profile on the **Map Pack (top of page 1)** for free.

### 7.4 Rich Snippets via JSON-LD Schema (`TravelAgency` & `FAQPage`)
- **What to do**: Add a `<script type="application/ld+json">` block in `surya-travels/customer/index.html` defining `TravelAgency` (name, phone, address, priceRange, areaServed) and `FAQPage` (matching your 5 FAQs).
- **Usage & Reason**: Helps Google understand your business type and can display FAQ dropdowns and contact info directly inside search results, increasing click-through rate.

### 7.5 Customer Reviews & Free Local Citations
- **What to do**:
  - Share your Google Business Profile review link with every customer after trip completion (ask them to mention the route & vehicle, e.g. *"Jaipur to Udaipur Innova Crysta"*).
  - List the exact same Name, Address, Phone, and Website on free Indian directories: **Justdial**, **TripAdvisor**, **Sulekha**, and **IndiaMART**.
- **Usage & Reason**: Consistent citations and keyword-rich 5-star reviews are the strongest free ranking signals for local travel businesses.

### 7.6 Speed & Mobile Optimization (Already Built-In)
- **What is done**: Images compressed by ~83% (~887 KB total), lazy-loaded modals, vendor chunk splitting, and free global CDN + HTTPS via Vercel / Cloudflare Pages.
- **Verify**: Run your live Customer URL at `https://pagespeed.web.dev` and confirm **90+ Performance** and **100 SEO**.
