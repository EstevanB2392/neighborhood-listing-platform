Here is the numbered PostgreSQL migration for a clean local Supabase database (0001_lab5_schema.sql), followed by a brief explanation and test plan.

SQL

```
-- 0001_lab5_schema.sql
-- Clean local Supabase migration for CIS 3610 Lab 5

-- 1. Tables
CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.properties (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    address text NOT NULL CHECK (length(trim(address)) > 0),
    city text NOT NULL CHECK (length(trim(city)) > 0),
    state text NOT NULL CHECK (length(trim(state)) > 0),
    zip text NOT NULL CHECK (length(trim(zip)) > 0),
    price_usd numeric(12, 2) NOT NULL CHECK (price_usd >= 0),
    bedrooms integer NOT NULL CHECK (bedrooms >= 0),
    bathrooms numeric(3, 1) NOT NULL CHECK (bathrooms >= 0),
    sqft integer NOT NULL CHECK (sqft > 0),
    description text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.sponsors (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name text NOT NULL CHECK (length(trim(name)) > 0),
    description text NOT NULL DEFAULT '',
    website_url text NOT NULL CHECK (website_url ~* '^https://'),
    active boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.property_sponsors (
    property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
    sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (property_id, sponsor_id)
);

CREATE TABLE public.inquiries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message text NOT NULL CHECK (length(trim(message)) > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Indexes
CREATE INDEX idx_properties_owner_id ON public.properties(owner_id);
CREATE INDEX idx_properties_status ON public.properties(status);
CREATE INDEX idx_sponsors_owner_id ON public.sponsors(owner_id);
CREATE INDEX idx_sponsors_active ON public.sponsors(active);
CREATE INDEX idx_property_sponsors_sponsor_id ON public.property_sponsors(sponsor_id);
CREATE INDEX idx_inquiries_property_id ON public.inquiries(property_id);
CREATE INDEX idx_inquiries_sender_id ON public.inquiries(sender_id);

-- 3. Enable RLS & Revoke Default Grants
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.profiles,
    public.properties,
    public.sponsors,
    public.property_sponsors,
    public.inquiries
FROM PUBLIC, anon, authenticated;

-- 4. Least-Privilege Grants
-- Profiles: users can only read their own profile; provisioned by service_role
GRANT SELECT ON TABLE public.profiles TO authenticated;

-- Properties: public read; authenticated insert; column-restricted update
GRANT SELECT ON TABLE public.properties TO anon, authenticated;
GRANT INSERT ON TABLE public.properties TO authenticated;
GRANT UPDATE (
    address, city, state, zip, price_usd, bedrooms, bathrooms, sqft, description, updated_at
) ON TABLE public.properties TO authenticated;

-- Sponsors: public read; authenticated insert; column-restricted update
GRANT SELECT ON TABLE public.sponsors TO anon, authenticated;
GRANT INSERT ON TABLE public.sponsors TO authenticated;
GRANT UPDATE (
    name, description, website_url, updated_at
) ON TABLE public.sponsors TO authenticated;

-- Property Sponsors: public read only; managed by service_role
GRANT SELECT ON TABLE public.property_sponsors TO anon, authenticated;

-- Inquiries: authenticated read/insert only; no anonymous access
GRANT SELECT, INSERT ON TABLE public.inquiries TO authenticated;

-- Service Role: elevated server-side access (bypasses RLS)
GRANT ALL ON TABLE
    public.profiles,
    public.properties,
    public.sponsors,
    public.property_sponsors,
    public.inquiries
TO service_role;

-- 5. Row-Level Security Policies
-- Profiles
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (id = auth.uid());

-- Properties
CREATE POLICY "Public can read approved properties"
    ON public.properties FOR SELECT
    TO anon, authenticated
    USING (status = 'approved');

CREATE POLICY "Owners can read own properties"
    ON public.properties FOR SELECT
    TO authenticated
    USING (owner_id = auth.uid());

CREATE POLICY "Owners can insert own draft properties"
    ON public.properties FOR INSERT
    TO authenticated
    WITH CHECK (owner_id = auth.uid() AND status = 'draft');

CREATE POLICY "Owners can update own unapproved properties"
    ON public.properties FOR UPDATE
    TO authenticated
    USING (owner_id = auth.uid() AND status IN ('draft', 'pending'))
    WITH CHECK (owner_id = auth.uid() AND status IN ('draft', 'pending'));

-- Sponsors
CREATE POLICY "Public can read active sponsors"
    ON public.sponsors FOR SELECT
    TO anon, authenticated
    USING (active = true);

CREATE POLICY "Owners can read own sponsors"
    ON public.sponsors FOR SELECT
    TO authenticated
    USING (owner_id = auth.uid());

CREATE POLICY "Owners can insert own inactive sponsors"
    ON public.sponsors FOR INSERT
    TO authenticated
    WITH CHECK (owner_id = auth.uid() AND active = false);

CREATE POLICY "Owners can update own inactive sponsors"
    ON public.sponsors FOR UPDATE
    TO authenticated
    USING (owner_id = auth.uid() AND active = false)
    WITH CHECK (owner_id = auth.uid() AND active = false);

-- Property Sponsors
CREATE POLICY "Public can read active property_sponsors"
    ON public.property_sponsors FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.properties p
            WHERE p.id = property_sponsors.property_id AND p.status = 'approved'
        )
        AND EXISTS (
            SELECT 1 FROM public.sponsors s
            WHERE s.id = property_sponsors.sponsor_id AND s.active = true
        )
    );

-- Inquiries
CREATE POLICY "Authenticated users can insert inquiries for approved properties"
    ON public.inquiries FOR INSERT
    TO authenticated
    WITH CHECK (
        sender_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.properties p
            WHERE p.id = inquiries.property_id AND p.status = 'approved'
        )
    );

CREATE POLICY "Senders and property owners can read inquiries"
    ON public.inquiries FOR SELECT
    TO authenticated
    USING (
        sender_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.properties p
            WHERE p.id = inquiries.property_id AND p.owner_id = auth.uid()
        )
    );
```

---

### Explanation

- **Schema & Integrity:** All tables use UUID primary keys (property_sponsors uses a composite PK) and ON DELETE CASCADE so deleting a user, property, or sponsor cleans up dependent records. CHECK constraints enforce nonnegative prices/counts, positive square footage, valid statuses, and https\:// sponsor URLs.
- **Least-Privilege & Column-Level Security:** Default PUBLIC, anon, and authenticated privileges are revoked. Column-level UPDATE grants on properties and sponsors block owners from modifying id, owner_id, status, active, or created_at at the PostgreSQL privilege layer, complementing RLS USING/WITH CHECK rules.
- **No&#x20;**&#x53;ECURITY DEFINE&#x52;**&#x20;Helpers:** All cross-table checks (property_sponsors and inquiries) use standard EXISTS subqueries under RLS.
- **Elevated&#x20;**&#x73;ervice_rol&#x65;**&#x20;Access:** service_role bypasses RLS and is granted ALL privileges. It must **only** be used in server-side code after verifying the signed-in user's JWT and confirming role = 'admin' in public.profiles—never trusting a client-supplied role.

---

### Brief Test Plan

| **Actor**                          | **Test Case**                                                                                                                 | **Expected Result**                                       |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Anonymous (**&#x61;no&#x6E;**)** | SELECT approved properties, active sponsors, and their property_sponsors links.                                               | **Allowed**                                               |
| **Anonymous (**&#x61;no&#x6E;**)** | SELECT draft properties, inactive sponsors, profiles, or inquiries; INSERT into inquiries.                                    | **Denied** (0 rows / permission denied)                   |
| **Owner A**                        | INSERT a draft property and inactive sponsor with owner_id = A.                                                               | **Allowed**                                               |
| **Owner A**                        | **Self-approve:** UPDATE own property status = 'approved' or sponsor active = true.                                           | **Denied** (column-level UPDATE privilege error)          |
| **Owner A**                        | **Transfer ownership:** UPDATE own property/sponsor owner_id = B.                                                             | **Denied** (column-level UPDATE privilege error)          |
| **Owner A**                        | **Edit approved record:** UPDATE price_usd on own approved property or name on own active sponsor.                            | **Denied** (RLS USING blocks update)                      |
| **Owner A**                        | **Escalate profile role:** INSERT or UPDATE profiles setting role = 'admin'.                                                  | **Denied** (no INSERT/UPDATE grant on profiles)           |
| **Owner B**                        | SELECT Owner A's draft property or inactive sponsor.                                                                          | **Denied** (0 rows returned)                              |
| **Owner B**                        | **Access another user's private inquiry:** SELECT an inquiry where sender_id = A on a property owned by someone else (not B). | **Denied** (0 rows returned)                              |
| **Owner B**                        | INSERT inquiry on Owner A's approved property with sender_id = B, then SELECT it (as B or A).                                 | **Allowed** (both sender B and property owner A can read) |
| service_role                       | Provision profiles, approve properties (status = 'approved'), activate sponsors, and link property_sponsors.                  | **Allowed** (bypasses RLS)                                |
