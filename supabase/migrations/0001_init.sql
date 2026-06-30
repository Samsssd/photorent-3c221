-- =============================================================================
-- PhotoRent — initial migration
-- App id: app_5c304078  (every table is prefixed with it)
-- Tables: users (membres), products (équipements), loans (prêts)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- app_5c304078_users : profils des membres du club photo
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_5c304078_users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     text UNIQUE NOT NULL,
  email       text NOT NULL,
  full_name   text,
  avatar_url  text,
  phone       text,
  role        text NOT NULL DEFAULT 'member',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- app_5c304078_products : matériel photographique disponible à l'emprunt
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_5c304078_products (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text NOT NULL,
  description       text,
  price             numeric NOT NULL DEFAULT 0,
  currency          text NOT NULL DEFAULT 'EUR',
  image_url         text,
  category          text,
  status            text NOT NULL DEFAULT 'active',
  stock             integer NOT NULL DEFAULT 1,
  current_borrower  text,
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- app_5c304078_loans : emprunts d'équipement par les membres
--   equipment_id -> products(id) ON DELETE CASCADE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_5c304078_loans (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  text,
  equipment_id             uuid NOT NULL REFERENCES public.app_5c304078_products(id) ON DELETE CASCADE,
  estimated_return_date    date NOT NULL,
  actual_return_date       date,
  status                   text NOT NULL DEFAULT 'active',
  created_at               timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_loans_equipment_id ON public.app_5c304078_loans(equipment_id);
CREATE INDEX IF NOT EXISTS idx_loans_user_id      ON public.app_5c304078_loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_status       ON public.app_5c304078_loans(status);
CREATE INDEX IF NOT EXISTS idx_products_category  ON public.app_5c304078_products(category);
CREATE INDEX IF NOT EXISTS idx_products_status    ON public.app_5c304078_products(status);

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_5c304078_users    TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_5c304078_products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_5c304078_loans    TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security (permissive : anon + authenticated peuvent tout faire)
-- ---------------------------------------------------------------------------
ALTER TABLE public.app_5c304078_users    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_5c304078_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_5c304078_loans    ENABLE ROW LEVEL SECURITY;

-- users
DROP POLICY IF EXISTS "users_all_anon" ON public.app_5c304078_users;
CREATE POLICY "users_all_anon" ON public.app_5c304078_users
  FOR ALL TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "users_all_auth" ON public.app_5c304078_users;
CREATE POLICY "users_all_auth" ON public.app_5c304078_users
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- products
DROP POLICY IF EXISTS "products_all_anon" ON public.app_5c304078_products;
CREATE POLICY "products_all_anon" ON public.app_5c304078_products
  FOR ALL TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_all_auth" ON public.app_5c304078_products;
CREATE POLICY "products_all_auth" ON public.app_5c304078_products
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- loans
DROP POLICY IF EXISTS "loans_all_anon" ON public.app_5c304078_loans;
CREATE POLICY "loans_all_anon" ON public.app_5c304078_loans
  FOR ALL TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "loans_all_auth" ON public.app_5c304078_loans;
CREATE POLICY "loans_all_auth" ON public.app_5c304078_loans
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ---------------------------------------------------------------------------
-- Seed : équipements actifs (Objectifs, Boîtiers, Trépieds)
-- Un équipement est pré-emprunté pour illustrer l'état « Indisponible ».
-- Idempotent : on n'insère que si le nom n'existe pas déjà.
-- ---------------------------------------------------------------------------
INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Canon RF 50mm f/1.8 STM$$,
  $$Objectif à focale fixe lumineux. Idéal pour le portrait et la photo de basse lumière.$$,
  220, $$EUR$$,
  $$https://images.unsplash.com/photo-1606986628253-ee36ca5bb3ef?auto=format&fit=crop&w=900&q=80$$,
  $$Objectifs$$, $$active$$, 1, NULL,
  now() - interval '6 days'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Canon RF 50mm f/1.8 STM$$);

INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Sony FE 24-70mm f/2.8 GM$$,
  $$Zoom transstandard grand angle à ouverture constante. L'objectif polyvalent du club.$$,
  350, $$EUR$$,
  $$https://images.unsplash.com/photo-1617638788421-1cb65ba1c5e4?auto=format&fit=crop&w=900&q=80$$,
  $$Objectifs$$, $$active$$, 1, $$Camille$$,
  now() - interval '5 days'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Sony FE 24-70mm f/2.8 GM$$);

INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Nikon Z6 II$$,
  $$Boîtier hybride plein format 24 Mpx. Rapide, polyvalent, excellent en basse lumière.$$,
  1800, $$EUR$$,
  $$https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80$$,
  $$Boîtiers$$, $$active$$, 1, NULL,
  now() - interval '4 days'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Nikon Z6 II$$);

INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Canon EOS R6$$,
  $$Boîtier hybride plein format 20 Mpx avec stabilisation IBIS. Parfait pour le sport et la nature.$$,
  2100, $$EUR$$,
  $$https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80$$,
  $$Boîtiers$$, $$active$$, 1, NULL,
  now() - interval '3 days'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Canon EOS R6$$);

INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Manfrotto Befree Advanced$$,
  $$Trépied compact et léger pour le voyage. Hauteur max 150 cm, charge 8 kg.$$,
  170, $$EUR$$,
  $$https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=900&q=80$$,
  $$Trépieds$$, $$active$$, 1, NULL,
  now() - interval '2 days'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Manfrotto Befree Advanced$$);

INSERT INTO public.app_5c304078_products
  (name, description, price, currency, image_url, category, status, stock, current_borrower, created_at)
SELECT
  $$Peak Design Travel Tripod$$,
  $$Trépied de voyage carbonne ultra-compact. Se replie à 40 cm, ouvre en quelques secondes.$$,
  320, $$EUR$$,
  $$https://images.unsplash.com/photo-1606987121012-35e96aac7e7e?auto=format&fit=crop&w=900&q=80$$,
  $$Trépieds$$, $$active$$, 1, NULL,
  now() - interval '1 day'
WHERE NOT EXISTS (SELECT 1 FROM public.app_5c304078_products WHERE name = $$Peak Design Travel Tripod$$);
