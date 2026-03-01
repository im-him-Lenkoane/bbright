# ⭐ Brave & Bright Co. — Full-Stack Baby Store

> A complete, production-ready multi-vendor e-commerce platform for baby products (0–6 years), built for the South African market.

---

## 🚀 Quick Start

### Option A: Docker (Recommended)
```bash
git clone https://github.com/yourname/bravebright.git
cd bravebright
cp .env.example .env
# Edit .env with your API keys
docker-compose up -d
# Wait ~15s for DB to initialise, then:
docker-compose exec app node server/database/seeders/seed_categories.js
docker-compose exec app node server/database/seeders/seed_users.js
# Open http://localhost:3000
```

### Option B: Manual
```bash
npm install
cp .env.example .env       # Fill in all values

# PostgreSQL
createdb bravebright
psql -d bravebright -f server/database/migrations/001_initial_schema.sql
node server/database/seeders/seed_categories.js
node server/database/seeders/seed_users.js

npm run dev
# Open http://localhost:3000
```

---

## 🔑 Default Logins

| Role                | Email                            | Password      |
|---------------------|----------------------------------|---------------|
| Super Admin         | superadmin@bravebright.co.za     | Admin@1234!   |
| Product Admin       | products@bravebright.co.za       | Admin@1234!   |
| Fulfillment Officer | officer1@bravebright.co.za       | Officer@1234! |

Admin Panel: http://localhost:3000/admin

---

## 📁 Project Structure

```
bravebright/
├── client/                     # Frontend SPA
│   ├── index.html              # App shell
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker
│   ├── css/
│   │   ├── main.css            # Design tokens, reset, base
│   │   ├── components/         # Button, card, modal, navbar, cart, toast styles
│   │   └── pages/              # Page-specific styles
│   └── js/
│       ├── config.js           # API URL, constants
│       ├── state.js            # Global state (cart, auth, wishlist)
│       ├── app.js              # Boot, route registration
│       ├── api/api.js          # All API calls
│       ├── components/
│       │   ├── router.js       # SPA client-side router
│       │   ├── navbar.js       # Top navigation
│       │   ├── cart.js         # Slide-out cart drawer
│       │   ├── productCard.js  # Reusable product card
│       │   └── toast.js        # Notification toasts
│       ├── pages/
│       │   ├── home.js         # Homepage with hero + sections
│       │   ├── shop.js         # Product listing + filters
│       │   ├── productDetail.js# Product page with variants + reviews
│       │   ├── auth.js         # Login / Register
│       │   ├── checkout.js     # Multi-step checkout
│       │   ├── account.js      # Customer dashboard
│       │   ├── complaints.js   # Complaint submission + chat
│       │   └── suggest.js      # AI product suggestion wizard
│       └── admin/
│           ├── admin.js        # Admin shell + routing
│           └── pages/
│               ├── dashboard.js      # KPIs + charts
│               ├── products-admin.js # Product CRUD
│               ├── orders-admin.js   # Order management
│               └── other-admin.js    # Inventory, fulfillment, complaints, analytics, social
│
├── server/                     # Backend (Node.js + Express)
│   ├── index.js                # HTTP server entry point
│   ├── app.js                  # Express app config
│   ├── config/                 # DB, Redis, S3, Socket.io, Email
│   ├── models/                 # 22 Sequelize models
│   ├── routes/                 # 18 route files
│   ├── controllers/            # 17 controller files
│   ├── services/               # Claude AI, Google, AWS S3, Email, Social Media
│   ├── middleware/             # Auth, roles, geo-check, upload, logger
│   ├── utils/                  # Haversine, slug, SKU, pagination
│   ├── jobs/                   # Bull queue processors
│   └── database/
│       ├── migrations/         # PostgreSQL schema SQL
│       └── seeders/            # Initial data
│
├── devops/
│   ├── nginx/                  # Nginx config
│   ├── pm2/                    # PM2 cluster config
│   └── scripts/                # Deploy + backup scripts
│
├── tests/
│   ├── unit/                   # Utility unit tests
│   └── integration/            # API integration tests
│
├── Dockerfile
├── docker-compose.yml
├── jest.config.js
└── package.json
```

---

## 🛍️ Customer Features

### Store
- 🏠 **Homepage** — animated hero carousel, category browser, curated sections (Trending, New, Hot, Newborns, Motorists)
- 🔍 **Shop page** — filter by category, age range, gender, price; sort by newest/best-selling/rating/price
- 📦 **Product detail** — image gallery, size/colour variants, qty picker, reviews, delivery info
- 🛒 **Cart drawer** — real-time slide-out cart with qty controls, subtotal, free delivery indicator

### Checkout
- 📍 Saved addresses with Google geocoding + add new address
- 🚚 Delivery options: Express (R99), Free Standard (over R500), Scheduled (R49 + date/time picker)
- 💳 9 payment methods: Card, Ozow, PayFast, SnapScan, Zapper, EFT, Mobicred, PayFlex, Cash on Delivery
- 💵 **COD geo-restriction** — automatically enabled/disabled based on 50km proximity to officers
- ⭐ Loyalty points redemption at checkout

### Account
- 📦 Order history + real-time tracking
- ❤️ Wishlist
- 📍 Saved addresses management
- ⭐ Loyalty points balance + transaction history
- 💬 Complaint history + chat thread
- 👤 Profile settings

### Special Features
- 🔍 **Product Suggestion Wizard** — 4-step AI-powered flow: describe → Google Image search → Claude AI analysis → submit
- 💬 **Complaint system** — type-based submission, AI triage, threaded chat with support
- 🌐 **PWA** — installable, offline-capable with service worker

---

## ⚙️ Admin Panel (`/admin`)

### Dashboard
- Revenue, orders, customers, average order value KPIs
- Daily revenue bar chart
- Age group breakdown
- Sales by season
- Recent orders table

### Products
- Full product CRUD with image upload to S3
- Status management (active/draft/out-of-stock/archived)
- Section tagging (trending/new/hot/sale)
- Bulk CSV import

### Orders
- Full order list with filters by status
- Update order status with customer notification
- Officer assignment

### Inventory
- Per-officer stock cards with colour-coded levels
- Send stock to officer (transfer management)
- Low stock alerts

### Fulfillment Map
- Visual officer coverage map
- 50km radius rings
- Officer CRUD

### Complaints (AI-Assisted)
- All complaints with AI priority + summary
- One-click AI resolution suggestion (via Claude)
- Threaded reply system
- Status management

### Analytics
- Top products by revenue
- New vs returning customers
- Revenue by category
- Fulfillment officer performance

### Social Media Manager
- Platform status (Facebook, Instagram, X, WhatsApp, TikTok)
- Instant post to all platforms
- AI caption generation via Claude

### Users, Settings
- Admin user management (Super Admin only)
- Store settings (delivery thresholds, loyalty rates, COD radius)

---

## 🤖 AI Features (Powered by Claude)

| Feature | Description |
|---------|-------------|
| Complaint triage | Auto-classify priority, generate summary & suggested resolution |
| Resolution suggestions | AI reviews full thread, generates professional reply template |
| Product suggestions | Analyse customer description + image, match existing products |
| Social captions | Generate platform-optimised captions with hashtags |

---

## 💳 Payment Methods

| Method | Implementation |
|--------|---------------|
| Card | Standard card form (Stripe/PayGate integration point) |
| PayFast | Full redirect integration with webhook |
| Ozow | Instant EFT redirect |
| SnapScan | QR code generation |
| Zapper | QR code generation |
| EFT | Bank details display |
| Mobicred | Credit line redirect |
| PayFlex | BNPL redirect |
| Cash on Delivery | 50km geo-restricted via fulfillment officer network |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla JS SPA, CSS3, Service Worker (PWA) |
| Backend | Node.js 20, Express 4 |
| Database | PostgreSQL 15 + Sequelize ORM |
| Cache/Queues | Redis 7 + Bull |
| File Storage | AWS S3 + CloudFront CDN |
| Real-time | Socket.io |
| AI | Anthropic Claude API |
| Maps/Search | Google Places, Google Custom Search |
| Email | SendGrid |
| SMS | Africa's Talking |
| Push | Firebase Cloud Messaging |
| Container | Docker + Docker Compose |
| Web Server | Nginx |
| Process Manager | PM2 (cluster mode) |
| Testing | Jest + Supertest |

---

## 🔌 Environment Variables

See `.env.example` for all required variables. Critical ones:

```env
DB_HOST=localhost
DB_NAME=bravebright
JWT_SECRET=your-super-secret-jwt-key
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_PLACES_API_KEY=...
GOOGLE_SEARCH_API_KEY=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET=bravebright-assets
PAYFAST_MERCHANT_ID=...
META_ACCESS_TOKEN=...
SENDGRID_API_KEY=...
```

---

## 🧪 Testing

```bash
npm test                  # Run all tests
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
npm run test:coverage     # With coverage report
```

---

## 🚀 Production Deployment

```bash
# With PM2
npm run deploy

# Or with Docker
docker-compose -f docker-compose.yml --profile production up -d
```

See `devops/scripts/deploy.sh` for automated deployment with zero-downtime reload.

---

## 📄 License

Private — Brave & Bright Co. © 2025. All rights reserved.

---

*Built with ❤️ for little ones everywhere 🍼*
