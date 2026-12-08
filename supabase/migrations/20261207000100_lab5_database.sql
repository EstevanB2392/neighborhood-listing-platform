-- Lab 5: clean, dedicated local Supabase project; not an in-place production upgrade.
-- Do not execute the historical supabase/properties_rls.sql alongside this migration.
BEGIN;
CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 role text NOT NULL DEFAULT 'owner' CHECK (role IN ('owner','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.properties (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 address text NOT NULL CHECK (length(btrim(address)) BETWEEN 5 AND 200),
 city text NOT NULL CHECK (length(btrim(city)) BETWEEN 2 AND 100),
 state text NOT NULL DEFAULT 'CA' CHECK (state = 'CA'),
 zip text NOT NULL CHECK (zip ~ '^[0-9]{5}$'),
 price_usd numeric(12,2) NOT NULL CHECK (price_usd >= 0 AND price_usd <= 9999999999.99),
 bedrooms integer NOT NULL CHECK (bedrooms BETWEEN 0 AND 100),
 bathrooms numeric(6,2) NOT NULL CHECK (bathrooms >= 0 AND bathrooms <= 100),
 sqft integer NOT NULL CHECK (sqft BETWEEN 1 AND 10000000),
 description text NOT NULL CHECK (length(btrim(description)) BETWEEN 20 AND 2000),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','approved')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.sponsors (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 name text NOT NULL CHECK (length(btrim(name)) BETWEEN 2 AND 120),
 description text NOT NULL CHECK (length(btrim(description)) BETWEEN 10 AND 1000),
 -- Deliberately restricted URL subset, not a general RFC URL validator.
 website_url text NOT NULL CHECK (
   length(website_url) <= 2048 AND
   website_url ~ '^https://[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+([/?#][^[:space:]]*)?$'
 ),
 active boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.property_sponsors (
 property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
 sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(property_id,sponsor_id)
);
CREATE TABLE public.inquiries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
 sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 message text NOT NULL CHECK(length(btrim(message)) BETWEEN 10 AND 2000),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.properties(owner_id);
CREATE INDEX ON public.properties(status);
CREATE INDEX ON public.sponsors(owner_id);
CREATE INDEX ON public.sponsors(active);
CREATE INDEX ON public.property_sponsors(sponsor_id);
CREATE INDEX ON public.inquiries(property_id);
CREATE INDEX ON public.inquiries(sender_id);
CREATE FUNCTION public.lab5_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 NEW.updated_at = now();
 RETURN NEW;
END;
$$;
-- Trigger execution does not require granting clients direct function execution.
REVOKE ALL ON FUNCTION public.lab5_touch_updated_at() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER properties_touch BEFORE UPDATE ON public.properties
 FOR EACH ROW EXECUTE FUNCTION public.lab5_touch_updated_at();
CREATE TRIGGER sponsors_touch BEFORE UPDATE ON public.sponsors
 FOR EACH ROW EXECUTE FUNCTION public.lab5_touch_updated_at();
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles,public.properties,public.sponsors,
 public.property_sponsors,public.inquiries FROM PUBLIC,anon,authenticated;
GRANT USAGE ON SCHEMA public TO anon,authenticated,service_role;
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT ON public.properties,public.sponsors,public.property_sponsors TO anon,authenticated;
-- Explicit INSERT columns also protect client-supplied IDs and timestamps.
GRANT INSERT(owner_id,address,city,state,zip,price_usd,bedrooms,bathrooms,sqft,description)
 ON public.properties TO authenticated;
GRANT UPDATE(address,city,state,zip,price_usd,bedrooms,bathrooms,sqft,description)
 ON public.properties TO authenticated;
GRANT INSERT(owner_id,name,description,website_url) ON public.sponsors TO authenticated;
GRANT UPDATE(name,description,website_url) ON public.sponsors TO authenticated;
GRANT SELECT ON public.inquiries TO authenticated;
GRANT INSERT(property_id,sender_id,message) ON public.inquiries TO authenticated;
GRANT ALL ON public.profiles,public.properties,public.sponsors,
 public.property_sponsors,public.inquiries TO service_role;
CREATE POLICY profiles_own_read ON public.profiles FOR SELECT TO authenticated
 USING (id = (SELECT auth.uid()));
CREATE POLICY properties_public ON public.properties FOR SELECT TO anon,authenticated
 USING (status = 'approved');
CREATE POLICY properties_own_read ON public.properties FOR SELECT TO authenticated
 USING (owner_id = (SELECT auth.uid()));
CREATE POLICY properties_own_insert ON public.properties FOR INSERT TO authenticated
 WITH CHECK(owner_id = (SELECT auth.uid()) AND status = 'draft');
CREATE POLICY properties_own_update ON public.properties FOR UPDATE TO authenticated
 USING(owner_id = (SELECT auth.uid()) AND status IN ('draft','pending'))
 WITH CHECK(owner_id = (SELECT auth.uid()) AND status IN ('draft','pending'));
CREATE POLICY sponsors_public ON public.sponsors FOR SELECT TO anon,authenticated USING(active);
CREATE POLICY sponsors_own_read ON public.sponsors FOR SELECT TO authenticated
 USING(owner_id = (SELECT auth.uid()));
CREATE POLICY sponsors_own_insert ON public.sponsors FOR INSERT TO authenticated
 WITH CHECK(owner_id = (SELECT auth.uid()) AND NOT active);
CREATE POLICY sponsors_own_update ON public.sponsors FOR UPDATE TO authenticated
 USING(owner_id = (SELECT auth.uid()) AND NOT active)
 WITH CHECK(owner_id = (SELECT auth.uid()) AND NOT active);
CREATE POLICY relationships_public ON public.property_sponsors FOR SELECT TO anon,authenticated
 USING(
 EXISTS(SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.status = 'approved')
 AND EXISTS(SELECT 1 FROM public.sponsors s WHERE s.id = sponsor_id AND s.active)
 );
CREATE POLICY inquiries_insert ON public.inquiries FOR INSERT TO authenticated
 WITH CHECK(sender_id = (SELECT auth.uid()) AND EXISTS(
 SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.status = 'approved'));
CREATE POLICY inquiries_read ON public.inquiries FOR SELECT TO authenticated
 USING(sender_id = (SELECT auth.uid()) OR EXISTS(
 SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.owner_id = (SELECT auth.uid())));
-- No DELETE policies or grants for ordinary users. Administrative deletion is intentional.
COMMIT;
