-- ══════════════════════════════════════════
-- BRAVE & BRIGHT CO. — INITIAL SCHEMA
-- Run: psql -U postgres -d bravebright -f 001_initial_schema.sql
-- ══════════════════════════════════════════

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- for full-text search

-- ── Users ────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name      VARCHAR(50) NOT NULL,
  last_name       VARCHAR(50) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,
  phone           VARCHAR(20),
  password_hash   VARCHAR(255) NOT NULL,
  role            VARCHAR(30) NOT NULL DEFAULT 'customer'
                    CHECK (role IN ('customer','product_admin','fulfillment_officer','super_admin')),
  date_of_birth   DATE,
  gender          VARCHAR(20),
  age_group       VARCHAR(20),
  loyalty_points  INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  is_email_verified BOOLEAN NOT NULL DEFAULT false,
  fcm_token       TEXT,
  password_reset_token  VARCHAR(255),
  password_reset_expires TIMESTAMPTZ,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_email   ON users(email);
CREATE INDEX idx_users_role    ON users(role);

-- ── Categories ───────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  icon        VARCHAR(10),
  image_url   TEXT,
  is_visible  BOOLEAN NOT NULL DEFAULT true,
  sort_order  INTEGER DEFAULT 0,
  parent_id   UUID REFERENCES categories(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Products ─────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id         UUID REFERENCES categories(id),
  name                VARCHAR(255) NOT NULL,
  slug                VARCHAR(280) NOT NULL UNIQUE,
  sku                 VARCHAR(50) NOT NULL UNIQUE,
  short_description   VARCHAR(500),
  description         TEXT,
  price               DECIMAL(10,2) NOT NULL,
  compare_price       DECIMAL(10,2),
  cost_price          DECIMAL(10,2),
  stock               INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  status              VARCHAR(20) NOT NULL DEFAULT 'draft'
                        CHECK (status IN ('draft','active','out_of_stock','archived')),
  section_tag         VARCHAR(20) DEFAULT 'none'
                        CHECK (section_tag IN ('none','trending','new','hot','sale','newborns','motorists')),
  age_range           VARCHAR(50),
  gender              VARCHAR(10) DEFAULT 'unisex'
                        CHECK (gender IN ('boys','girls','unisex')),
  brand               VARCHAR(100),
  tags                JSONB DEFAULT '[]',
  seasons             JSONB DEFAULT '[]',
  avg_rating          DECIMAL(3,2) DEFAULT 0,
  review_count        INTEGER DEFAULT 0,
  sales_count         INTEGER DEFAULT 0,
  view_count          INTEGER DEFAULT 0,
  is_social_posted    BOOLEAN DEFAULT false,
  meta_title          VARCHAR(255),
  meta_description    VARCHAR(500),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status   ON products(status);
CREATE INDEX idx_products_slug     ON products(slug);
CREATE INDEX idx_products_search   ON products USING gin(to_tsvector('english', name || ' ' || COALESCE(description,'')));

-- ── Product Variants ─────────────────────
CREATE TABLE IF NOT EXISTS product_variants (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size        VARCHAR(50),
  colour      VARCHAR(50),
  colour_hex  VARCHAR(7),
  sku         VARCHAR(50) UNIQUE,
  price       DECIMAL(10,2),
  stock       INTEGER DEFAULT 0,
  image_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_variants_product ON product_variants(product_id);

-- ── Product Images ────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt         VARCHAR(255),
  is_primary  BOOLEAN DEFAULT false,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_images_product ON product_images(product_id);

-- ── Addresses ────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label           VARCHAR(50) DEFAULT 'Home',
  street          VARCHAR(255) NOT NULL,
  suburb          VARCHAR(100),
  city            VARCHAR(100) NOT NULL,
  province        VARCHAR(100) NOT NULL,
  postal_code     VARCHAR(10),
  country         VARCHAR(50) DEFAULT 'South Africa',
  lat             DECIMAL(10,8),
  lng             DECIMAL(11,8),
  is_default      BOOLEAN DEFAULT false,
  instructions    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_addresses_user ON addresses(user_id);

-- ── Fulfillment Officers ──────────────────
CREATE TABLE IF NOT EXISTS fulfillment_officers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID UNIQUE REFERENCES users(id),
  name            VARCHAR(100) NOT NULL,
  phone           VARCHAR(20),
  location_name   VARCHAR(200),
  lat             DECIMAL(10,8),
  lng             DECIMAL(11,8),
  radius_km       INTEGER DEFAULT 50,
  accepts_cod     BOOLEAN DEFAULT true,
  bank_name       VARCHAR(100),
  bank_account    VARCHAR(50),
  bank_branch     VARCHAR(20),
  commission_rate DECIMAL(5,2) DEFAULT 5.00,
  rating          DECIMAL(3,2) DEFAULT 5.00,
  total_deliveries INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_officers_location ON fulfillment_officers(lat, lng);

-- ── Officer Inventory ─────────────────────
CREATE TABLE IF NOT EXISTS officer_inventories (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  officer_id      UUID NOT NULL REFERENCES fulfillment_officers(id),
  product_id      UUID NOT NULL REFERENCES products(id),
  qty_assigned    INTEGER DEFAULT 0,
  qty_sold        INTEGER DEFAULT 0,
  qty_returned    INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 3,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(officer_id, product_id)
);

-- ── Stock Transfers ───────────────────────
CREATE TABLE IF NOT EXISTS stock_transfers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  officer_id      UUID NOT NULL REFERENCES fulfillment_officers(id),
  product_id      UUID NOT NULL REFERENCES products(id),
  qty             INTEGER NOT NULL,
  status          VARCHAR(20) DEFAULT 'pending'
                    CHECK (status IN ('pending','in_transit','received','rejected')),
  notes           TEXT,
  sent_by         UUID REFERENCES users(id),
  received_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Orders ────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number            VARCHAR(30) NOT NULL UNIQUE,
  customer_id             UUID NOT NULL REFERENCES users(id),
  officer_id              UUID REFERENCES fulfillment_officers(id),
  address_id              UUID REFERENCES addresses(id),
  delivery_address        JSONB,
  status                  VARCHAR(30) NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','confirmed','processing','dispatched','out_for_delivery','delivered','cancelled','returned')),
  delivery_type           VARCHAR(20) NOT NULL DEFAULT 'normal'
                            CHECK (delivery_type IN ('express','normal','scheduled')),
  scheduled_date          DATE,
  scheduled_time_slot     VARCHAR(30),
  subtotal                DECIMAL(10,2) NOT NULL,
  delivery_fee            DECIMAL(10,2) DEFAULT 0,
  discount_amount         DECIMAL(10,2) DEFAULT 0,
  loyalty_discount        DECIMAL(10,2) DEFAULT 0,
  total                   DECIMAL(10,2) NOT NULL,
  loyalty_points_used     INTEGER DEFAULT 0,
  loyalty_points_earned   INTEGER DEFAULT 0,
  season                  VARCHAR(10),
  customer_age_group      VARCHAR(20),
  notes                   TEXT,
  cancellation_reason     TEXT,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_orders_customer  ON orders(customer_id);
CREATE INDEX idx_orders_status    ON orders(status);
CREATE INDEX idx_orders_officer   ON orders(officer_id);
CREATE INDEX idx_orders_created   ON orders(created_at DESC);

-- ── Order Items ───────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES products(id),
  variant_id      UUID REFERENCES product_variants(id),
  quantity        INTEGER NOT NULL,
  unit_price      DECIMAL(10,2) NOT NULL,
  total_price     DECIMAL(10,2) NOT NULL,
  product_snapshot JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ── Payments ──────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id),
  method          VARCHAR(30) NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','processing','completed','failed','refunded','partial_refund')),
  amount          DECIMAL(10,2) NOT NULL,
  gateway_ref     VARCHAR(255),
  gateway_data    JSONB,
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_payments_order ON payments(order_id);

-- ── Deliveries ────────────────────────────
CREATE TABLE IF NOT EXISTS deliveries (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id          UUID NOT NULL REFERENCES orders(id),
  officer_id        UUID REFERENCES fulfillment_officers(id),
  type              VARCHAR(20) NOT NULL DEFAULT 'normal',
  status            VARCHAR(30) NOT NULL DEFAULT 'pending',
  estimated_date    DATE,
  estimated_time    VARCHAR(30),
  actual_delivery   TIMESTAMPTZ,
  tracking_number   VARCHAR(100),
  current_lat       DECIMAL(10,8),
  current_lng       DECIMAL(11,8),
  proof_image_url   TEXT,
  recipient_name    VARCHAR(100),
  delivery_notes    TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Loyalty Transactions ──────────────────
CREATE TABLE IF NOT EXISTS loyalty_transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id),
  order_id        UUID REFERENCES orders(id),
  type            VARCHAR(20) NOT NULL
                    CHECK (type IN ('earn','redeem','expire','bonus','refund')),
  points          INTEGER NOT NULL,
  balance_after   INTEGER NOT NULL,
  description     VARCHAR(255),
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_loyalty_user ON loyalty_transactions(user_id);

-- ── Wishlists ─────────────────────────────
CREATE TABLE IF NOT EXISTS wishlists (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ── Discounts ─────────────────────────────
CREATE TABLE IF NOT EXISTS discounts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            VARCHAR(50) NOT NULL UNIQUE,
  type            VARCHAR(20) NOT NULL CHECK (type IN ('percent','fixed')),
  value           DECIMAL(10,2) NOT NULL,
  min_order       DECIMAL(10,2) DEFAULT 0,
  max_uses        INTEGER,
  used_count      INTEGER DEFAULT 0,
  category_id     UUID REFERENCES categories(id),
  valid_from      TIMESTAMPTZ,
  valid_until     TIMESTAMPTZ,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Reviews ───────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id         UUID NOT NULL REFERENCES users(id),
  order_id            UUID REFERENCES orders(id),
  rating              INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title               VARCHAR(200),
  body                TEXT,
  images              JSONB DEFAULT '[]',
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved         BOOLEAN DEFAULT false,
  helpful_count       INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, customer_id)
);
CREATE INDEX idx_reviews_product ON reviews(product_id);

-- ── Complaints ────────────────────────────
CREATE TABLE IF NOT EXISTS complaints (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number           VARCHAR(30) NOT NULL UNIQUE,
  customer_id             UUID NOT NULL REFERENCES users(id),
  order_id                UUID REFERENCES orders(id),
  assigned_to             UUID REFERENCES users(id),
  type                    VARCHAR(30) NOT NULL,
  subject                 VARCHAR(255) NOT NULL,
  description             TEXT NOT NULL,
  status                  VARCHAR(20) NOT NULL DEFAULT 'open'
                            CHECK (status IN ('open','in_progress','awaiting_customer','resolved','closed')),
  priority                VARCHAR(10) DEFAULT 'medium'
                            CHECK (priority IN ('low','medium','high','urgent')),
  ai_summary              TEXT,
  ai_priority             VARCHAR(10),
  ai_suggested_resolution TEXT,
  satisfaction_rating     INTEGER CHECK (satisfaction_rating BETWEEN 1 AND 5),
  resolved_at             TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_complaints_customer ON complaints(customer_id);
CREATE INDEX idx_complaints_status   ON complaints(status);

-- ── Complaint Messages ────────────────────
CREATE TABLE IF NOT EXISTS complaint_messages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id    UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES users(id),
  message         TEXT NOT NULL,
  attachments     JSONB DEFAULT '[]',
  is_internal     BOOLEAN DEFAULT false,
  is_ai           BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_complaint_msgs ON complaint_messages(complaint_id);

-- ── Product Suggestions ───────────────────
CREATE TABLE IF NOT EXISTS product_suggestions (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id         UUID REFERENCES users(id),
  email               VARCHAR(255),
  description         TEXT NOT NULL,
  selected_image_url  TEXT,
  image_search_results JSONB DEFAULT '[]',
  ai_analysis         JSONB,
  status              VARCHAR(20) DEFAULT 'pending'
                        CHECK (status IN ('pending','reviewing','found_match','sourcing','rejected')),
  admin_notes         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Social Post Queue ─────────────────────
CREATE TABLE IF NOT EXISTS social_post_queues (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID REFERENCES products(id),
  platforms   JSONB NOT NULL DEFAULT '[]',
  caption     TEXT,
  image_url   TEXT,
  status      VARCHAR(20) DEFAULT 'scheduled'
                CHECK (status IN ('scheduled','posting','posted','failed','cancelled')),
  scheduled_for TIMESTAMPTZ,
  posted_at   TIMESTAMPTZ,
  results     JSONB DEFAULT '{}',
  error_log   TEXT,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Notifications ─────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(30) NOT NULL,
  title       VARCHAR(200) NOT NULL,
  body        TEXT,
  data        JSONB DEFAULT '{}',
  channels    JSONB DEFAULT '["in_app"]',
  is_read     BOOLEAN DEFAULT false,
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user  ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = false;

-- ── Analytics Events ──────────────────────
CREATE TABLE IF NOT EXISTS analytics_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type      VARCHAR(50) NOT NULL,
  user_id         UUID REFERENCES users(id),
  product_id      UUID REFERENCES products(id),
  order_id        UUID REFERENCES orders(id),
  category_id     UUID REFERENCES categories(id),
  value           DECIMAL(10,2),
  ip_address      VARCHAR(45),
  user_agent      TEXT,
  customer_age_group VARCHAR(20),
  season          VARCHAR(10),
  data            JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_analytics_type     ON analytics_events(event_type);
CREATE INDEX idx_analytics_created  ON analytics_events(created_at DESC);
CREATE INDEX idx_analytics_product  ON analytics_events(product_id);

-- ── Update trigger ────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ language 'plpgsql';

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users','categories','products','product_variants','addresses',
    'fulfillment_officers','officer_inventories','stock_transfers',
    'orders','payments','deliveries','reviews','complaints',
    'product_suggestions','social_post_queues','discounts'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER update_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION update_updated_at()',
      tbl, tbl
    );
  END LOOP;
END $$;
