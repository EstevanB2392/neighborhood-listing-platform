BEGIN;
CREATE TABLE public.sponsor_campaigns (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE RESTRICT,
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','paused')),
 placement text NOT NULL CHECK(placement IN ('property_detail','listing_sidebar')),
 start_at timestamptz NOT NULL CHECK(isfinite(start_at)),
 end_at timestamptz NOT NULL CHECK(isfinite(end_at)),
 primary_zip text NOT NULL CHECK(primary_zip ~ '^[0-9]{5}$'),
 coverage_zips text[] NOT NULL DEFAULT '{}' CHECK(cardinality(coverage_zips) <= 50),
 priority integer NOT NULL DEFAULT 0 CHECK(priority BETWEEN 0 AND 100),
 internal_review_notes text NOT NULL DEFAULT '',
 CHECK(start_at < end_at)
);
-- Owner/public roles cannot write campaigns. This invoker trigger validates trusted
-- seed/admin input without SECURITY DEFINER or an exposed privilege boundary.
CREATE FUNCTION public.lab6_check_coverage() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF array_ndims(NEW.coverage_zips) > 1 OR EXISTS(
  SELECT 1 FROM unnest(NEW.coverage_zips) z WHERE z IS NULL OR z !~ '^[0-9]{5}$'
 ) OR cardinality(NEW.coverage_zips) <> (
  SELECT count(DISTINCT z) FROM unnest(NEW.coverage_zips) z
 ) THEN RAISE EXCEPTION 'Invalid coverage ZIP list' USING ERRCODE = '23514'; END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.lab6_check_coverage() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER campaigns_coverage BEFORE INSERT OR UPDATE ON public.sponsor_campaigns
 FOR EACH ROW EXECUTE FUNCTION public.lab6_check_coverage();
CREATE TABLE public.sponsor_impressions (
 sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE RESTRICT,
 placement text NOT NULL CHECK(placement = 'property_detail'),
 created_at timestamptz NOT NULL DEFAULT now(),
 page_context text NOT NULL CHECK(page_context = 'property_detail')
);
ALTER TABLE public.sponsor_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsor_impressions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sponsor_campaigns,public.sponsor_impressions FROM PUBLIC,anon,authenticated;
-- No table-level SELECT: SELECT * and explicit private-column reads are denied.
GRANT SELECT(id,sponsor_id,status,placement,start_at,end_at,primary_zip,coverage_zips,priority)
 ON public.sponsor_campaigns TO anon,authenticated;
CREATE POLICY campaigns_public ON public.sponsor_campaigns FOR SELECT TO anon,authenticated
 USING(status = 'approved' AND start_at <= now() AND end_at > now() AND EXISTS(
  SELECT 1 FROM public.sponsors s WHERE s.id = sponsor_id AND s.active
 ));
-- No public impression read/write policy. Only narrow server code writes events.
GRANT ALL ON public.sponsor_campaigns,public.sponsor_impressions TO service_role;
-- Only PK indexes are introduced. Record EXPLAIN before adding workload indexes.
COMMIT;
