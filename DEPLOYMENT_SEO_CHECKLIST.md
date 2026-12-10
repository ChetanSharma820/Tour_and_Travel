# Linux VM Deployment (`app1` & `app2`) + Google Top-Ranking SEO Checklist

Use this checklist to deploy **Admin + API (`app1`)** on **VM1** and **Customer Storefront (`app2`)** on **VM2** on Linux (Ubuntu 22.04 / 24.04 LTS), and rank the Customer site at the top of Google Search.

---

## Part 1: Architecture Across Two Linux VMs

| VM | App Name | Role | Suggested Domain | Internal Port |
| :--- | :--- | :--- | :--- | :--- |
| **VM1** | `app1` | Admin Console + Backend API + Database | `admin.yourdomain.com` & `api.yourdomain.com` | `:5174` (static via Nginx), `:4000` (API) |
| **VM2** | `app2` | Customer Storefront (Public Website) | `yourdomain.com` & `www.yourdomain.com` | `:80` / `:443` (static via Nginx) |

---

## Part 2: VM1 (`app1`) — Admin Console, API Server & Database Setup

- [ ] **1. Base Linux Setup (Ubuntu 22.04/24.04)**
  ```bash
  sudo apt update && sudo apt upgrade -y
  sudo apt install -y curl git nginx ufw certbot python3-certbot-nginx
  ```
- [ ] **2. Install Node.js 22 LTS**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
  node -v && npm -v
  ```
- [ ] **3. Configure Firewall (`ufw`)**
  ```bash
  sudo ufw allow OpenSSH
  sudo ufw allow 'Nginx Full'
  sudo ufw enable
  ```
  *(Keep port `4000` and database ports closed to public internet; route `/api` through Nginx HTTPS.)*
- [ ] **4. Setup Database (PostgreSQL)**
  ```bash
  sudo apt install -y postgresql postgresql-contrib
  sudo -u postgres psql -c "CREATE DATABASE surya_travels;"
  sudo -u postgres psql -c "CREATE USER surya_admin WITH ENCRYPTED PASSWORD 'STRONG_PASSWORD';"
  sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE surya_travels TO surya_admin;"
  sudo -u postgres psql -d surya_travels -f /var/www/app1/server/db/schema.sql
  ```
- [ ] **5. Deploy `server/` & `administrator/` to `/var/www/app1`**
  - Copy `surya-travels/server` and `surya-travels/administrator` to `/var/www/app1/`.
  - Update `/var/www/app1/administrator/.env`:
    ```env
    VITE_API_BASE_URL=https://api.yourdomain.com/api
    VITE_CUSTOMER_URL=https://yourdomain.com
    ```
  - Build the Admin frontend:
    ```bash
    cd /var/www/app1/administrator
    npm ci
    npm run build
    ```
- [ ] **6. Run API Server as a `systemd` Service (`/etc/systemd/system/surya-api.service`)**
  ```ini
  [Unit]
  Description=Surya Travels API Server
  After=network.target postgresql.service

  [Service]
  Type=simple
  User=www-data
  WorkingDirectory=/var/www/app1/server
  Environment=PORT=4000
  ExecStart=/usr/bin/node /var/www/app1/server/index.mjs
  Restart=always
  RestartSec=5

  [Install]
  WantedBy=multi-user.target
  ```
  ```bash
  sudo systemctl daemon-reload
  sudo systemctl enable --now surya-api
  sudo systemctl status surya-api
  ```
- [ ] **7. Configure Nginx on VM1 (`app1`) + SSL**
  - Serve `/var/www/app1/administrator/dist` on `admin.yourdomain.com`.
  - Proxy `api.yourdomain.com/api` → `http://127.0.0.1:4000/api`.
  - Protect `admin.yourdomain.com` with Nginx Basic Auth (`htpasswd`) or IP allowlist so only staff can access Admin.
  - Enable HTTPS:
    ```bash
    sudo certbot --nginx -d admin.yourdomain.com -d api.yourdomain.com
    ```

---

## Part 3: VM2 (`app2`) — Customer Storefront Setup

- [ ] **1. Base Linux Setup & Firewall**
  ```bash
  sudo apt update && sudo apt upgrade -y
  sudo apt install -y curl git nginx ufw certbot python3-certbot-nginx
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
  sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
  ```
- [ ] **2. Deploy `customer/` to `/var/www/app2`**
  - Copy `surya-travels/customer` to `/var/www/app2/`.
  - Update `/var/www/app2/.env` to point to VM1's API:
    ```env
    VITE_API_BASE_URL=https://api.yourdomain.com/api
    ```
  - Build static production bundle:
    ```bash
    cd /var/www/app2
    npm ci
    npm run build
    ```
- [ ] **3. Configure Nginx on VM2 (`app2`) with Gzip & Long-Term Caching**
  ```nginx
  server {
      listen 80;
      server_name yourdomain.com www.yourdomain.com;
      root /var/www/app2/dist;
      index index.html;

      gzip on;
      gzip_types text/plain text/css application/javascript application/json image/svg+xml;

      location /assets/ {
          expires 1y;
          add_header Cache-Control "public, immutable";
      }

      location / {
          try_files $uri $uri/ /index.html;
      }
  }
  ```
- [ ] **4. Enable HTTPS & Force `www` → non-`www` (or vice versa) Canonical Redirect**
  ```bash
  sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
  ```
- [ ] **5. End-to-End Live Test Between VM2 (`app2`) and VM1 (`app1`)**
  - Open `https://yourdomain.com`, submit a test booking/inquiry.
  - Open `https://admin.yourdomain.com`, confirm the enquiry appears immediately.
  - Change status to `Confirmed`, assign chauffeur/vehicle reg, and test the **WhatsApp** redirect.

---

## Part 4: Google Top-Ranking & Local SEO Checklist (`app2` Customer Site)

- [ ] **1. Custom Domain + HTTPS + Canonical Tag**
  - Use a clean keyword-friendly domain (e.g., `suryatoursindia.com`).
  - Add `<link rel="canonical" href="https://yourdomain.com/" />` in `customer/index.html`.
- [ ] **2. Add `robots.txt` & `sitemap.xml` in `customer/public/`**
  - `robots.txt`: Allow all crawlers (`Allow: /`) and link `Sitemap: https://yourdomain.com/sitemap.xml`.
  - Keep `admin.yourdomain.com` set to `Disallow: /` / `noindex` so Google only indexes the customer site.
- [ ] **3. Google Search Console & Indexing**
  - Verify `yourdomain.com` via DNS TXT record in Google Search Console.
  - Submit `https://yourdomain.com/sitemap.xml` and request indexing.
- [ ] **4. Google Business Profile (Critical for Local Cab/Travel Searches)**
  - Create & verify Google Business Profile for **Jaipur (214 Panch Batti, M.I. Road)** and **Delhi NCR (Mahipalpur / Aerocity)**.
  - Add primary category *Tour Agency* and secondary *Car Rental Agency / Taxi Service*, real fleet photos, hours (`24 hours`), and phone (`+91 98290 44120`).
  - Ask happy customers to leave Google Reviews mentioning routes (*"Jaipur to Udaipur Innova Crysta"*, *"Delhi Airport pickup"*).
- [ ] **5. Structured Data (JSON-LD Schema)**
  - Add `TravelAgency` + `LocalBusiness` + `FAQPage` JSON-LD script in `customer/index.html` so Google displays rich snippets (star ratings, phone, FAQ dropdowns) directly in search results.
- [ ] **6. Core Web Vitals & Page Speed**
  - Already optimized: progressive JPEGs (~887 KB total), lazy-loaded modals/drawers, vendor chunk splitting, and Nginx `gzip` + 1-year asset caching.
  - Test final live URL on **PageSpeed Insights** (`pagespeed.web.dev`) and aim for **90+ Performance & 100 SEO**.
- [ ] **7. Local Citations & Dedicated Route Landing Pages (Growth)**
  - List consistent Name, Address, Phone (NAP) on Justdial, TripAdvisor, Sulekha, and IndiaMART.
  - Create dedicated SEO URLs (e.g. `/delhi-to-jaipur-cab`, `/jaipur-to-udaipur-taxi`, `/golden-triangle-tour-package`) to rank #1 for high-intent route keywords.
