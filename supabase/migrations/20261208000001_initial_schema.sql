-- ============================================================================
-- ASSIST2SELL OPPORTUNITY HUB: SUPABASE POSTGRESQL SCHEMA & SECURITY ARCHITECTURE
-- Version: 1.0.0
-- Target Engine: PostgreSQL 15+ / Supabase
-- Description: Complete 25-table relational schema with Row Level Security (RLS),
--              Role-Based Access Control, Indexes, Auditing, and Verification.
-- ============================================================================

-- 0. EXTENSIONS & PREREQUISITES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFILES & USER ROLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    user_type TEXT NOT NULL DEFAULT 'Aspiring entrepreneur',
    country TEXT NOT NULL DEFAULT 'Nigeria',
    state TEXT NOT NULL DEFAULT 'Osun',
    town TEXT NOT NULL DEFAULT 'Ilesa',
    preferred_categories TEXT[] DEFAULT '{}',
    capital_category TEXT DEFAULT '₦100,001–₦300,000',
    business_model TEXT DEFAULT 'Product resale',
    experience TEXT DEFAULT 'Beginner',
    email_verified BOOLEAN DEFAULT FALSE,
    avatar_url TEXT,
    membership_tier TEXT DEFAULT 'free',
    membership_expiry TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('Admin', 'Supplier', 'Agent', 'User')),
    granted_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, role)
);

-- Helper function to check if requesting user is Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'Admin'
  ) OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND email = 'abiodunodeyemi1984@gmail.com'
  );
$$;

-- ============================================================================
-- 2. LOCATIONS & BUSINESS CATEGORIES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country TEXT NOT NULL DEFAULT 'Nigeria',
    state TEXT NOT NULL,
    town TEXT NOT NULL,
    region TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(state, town)
);

CREATE TABLE IF NOT EXISTS public.business_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. OPPORTUNITIES & RESEARCH INTELLIGENCE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category_id UUID REFERENCES public.business_categories(id) ON DELETE SET NULL,
    category TEXT NOT NULL,
    state TEXT NOT NULL,
    location TEXT NOT NULL,
    startup_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
    operating_expenses NUMERIC(12,2) NOT NULL DEFAULT 0,
    selling_prices TEXT,
    monthly_profit_est NUMERIC(12,2) NOT NULL DEFAULT 0,
    margin_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
    difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')) DEFAULT 'Medium',
    description TEXT NOT NULL,
    problem_solved TEXT,
    target_customers TEXT,
    demand_evidence TEXT,
    competitors TEXT,
    market_gaps TEXT,
    products_or_services TEXT,
    business_model TEXT,
    marketing_strategy TEXT,
    customer_acquisition TEXT,
    operational_reqs TEXT,
    risks TEXT,
    validation_steps TEXT,
    implementation_plan JSONB DEFAULT '[]'::jsonb,
    is_verified BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.opportunity_research_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    url TEXT,
    snippet TEXT,
    reliability_score INT CHECK (reliability_score BETWEEN 1 AND 10),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.opportunity_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    demand_score INT CHECK (demand_score BETWEEN 1 AND 10),
    capital_compatibility INT CHECK (capital_compatibility BETWEEN 1 AND 10),
    supplier_access INT CHECK (supplier_access BETWEEN 1 AND 10),
    competition_score INT CHECK (competition_score BETWEEN 1 AND 10),
    margin_score INT CHECK (margin_score BETWEEN 1 AND 10),
    repeat_potential INT CHECK (repeat_potential BETWEEN 1 AND 10),
    distribution_feasibility INT CHECK (distribution_feasibility BETWEEN 1 AND 10),
    risk_score INT CHECK (risk_score BETWEEN 1 AND 10),
    total_score INT CHECK (total_score BETWEEN 1 AND 100),
    reasoning TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. SUPPLIERS, VERIFICATION & PRODUCTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL,
    location TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Osun',
    category TEXT NOT NULL,
    category_id UUID REFERENCES public.business_categories(id) ON DELETE SET NULL,
    description TEXT,
    wholesale_price TEXT,
    retail_price TEXT,
    moq TEXT NOT NULL DEFAULT '10 Units',
    delivery_coverage TEXT,
    commission_arrangement TEXT,
    registration_details TEXT,
    verification_status TEXT CHECK (verification_status IN ('Unverified', 'Information Reviewed', 'Verified through documented checks')) DEFAULT 'Unverified',
    verified BOOLEAN DEFAULT FALSE,
    rating NUMERIC(3,2) DEFAULT 5.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.supplier_verification_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE CASCADE,
    cac_document_url TEXT,
    utility_bill_url TEXT,
    identity_document_url TEXT,
    verification_level TEXT NOT NULL,
    reviewer_id UUID REFERENCES auth.users(id),
    review_notes TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sku TEXT,
    category TEXT,
    description TEXT,
    wholesale_price NUMERIC(12,2) NOT NULL,
    retail_price NUMERIC(12,2),
    moq INT NOT NULL DEFAULT 1,
    in_stock BOOLEAN DEFAULT TRUE,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. DISTRIBUTION OPPORTUNITIES & APPLICATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.distribution_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    commission TEXT NOT NULL,
    commission_model TEXT CHECK (commission_model IN ('Fixed per sale', 'Percentage', 'Resale margin', 'Referral', 'Territory-based')) DEFAULT 'Percentage',
    wholesale_price TEXT,
    moq TEXT,
    requirements TEXT NOT NULL,
    sales_targets TEXT,
    delivery_arrangements TEXT,
    required_experience TEXT,
    expiry_date DATE,
    approved BOOLEAN DEFAULT FALSE,
    applicants_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.distributor_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    distribution_id UUID REFERENCES public.distribution_opportunities(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    applicant_name TEXT NOT NULL,
    applicant_phone TEXT NOT NULL,
    experience_notes TEXT,
    status TEXT CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Interviewing')) DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 6. SAVED ITEMS & STARTUP CALCULATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.saved_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS public.startup_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    business_model TEXT NOT NULL DEFAULT 'resale',
    purchase_price NUMERIC(12,2) NOT NULL,
    quantity INT NOT NULL,
    transportation NUMERIC(12,2) DEFAULT 0,
    packaging NUMERIC(12,2) DEFAULT 0,
    storage NUMERIC(12,2) DEFAULT 0,
    delivery NUMERIC(12,2) DEFAULT 0,
    advertising NUMERIC(12,2) DEFAULT 0,
    other_expenses NUMERIC(12,2) DEFAULT 0,
    selling_price NUMERIC(12,2) NOT NULL,
    total_startup_cost NUMERIC(12,2) NOT NULL,
    cost_per_unit NUMERIC(12,2) NOT NULL,
    gross_profit_per_unit NUMERIC(12,2) NOT NULL,
    gross_margin_pct NUMERIC(5,2) NOT NULL,
    net_operating_profit NUMERIC(12,2) NOT NULL,
    break_even_units INT NOT NULL,
    return_on_invested_capital NUMERIC(6,2) NOT NULL,
    scenario TEXT CHECK (scenario IN ('conservative', 'expected', 'optimistic')) DEFAULT 'expected',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 7. SALES CRM: CUSTOMERS, ENQUIRIES, FOLLOW-UPS & SALES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT,
    email TEXT,
    notes TEXT,
    is_repeat BOOLEAN DEFAULT FALSE,
    total_revenue NUMERIC(12,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    product_interest TEXT NOT NULL,
    source TEXT DEFAULT 'WhatsApp Status',
    status TEXT CHECK (status IN (
      'New enquiry', 'Contacted', 'Interested', 'Follow-up required',
      'Negotiation', 'Converted', 'Lost opportunity', 'Repeat customer'
    )) DEFAULT 'New enquiry',
    value NUMERIC(12,2) DEFAULT 0,
    follow_up_date DATE,
    notes TEXT,
    responded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.follow_ups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    scheduled_date DATE NOT NULL,
    completed_at TIMESTAMPTZ,
    channel TEXT DEFAULT 'WhatsApp',
    notes TEXT,
    status TEXT CHECK (status IN ('Pending', 'Completed', 'Cancelled')) DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sales_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price NUMERIC(12,2) NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL,
    payment_method TEXT DEFAULT 'Bank Transfer',
    payment_status TEXT CHECK (payment_status IN ('Paid', 'Partial', 'Pending')) DEFAULT 'Paid',
    date_closed DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 8. MARKETING CONTENT STUDIO
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.marketing_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tool_type TEXT NOT NULL,
    product_name TEXT NOT NULL,
    generated_copy TEXT NOT NULL,
    target_audience TEXT,
    tone TEXT,
    channel TEXT,
    is_saved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 9. MEMBERSHIPS, SUBSCRIPTIONS & PAYSTACK PAYMENTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.membership_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    price NUMERIC(12,2) NOT NULL,
    interval TEXT NOT NULL DEFAULT 'yearly',
    description TEXT,
    limits JSONB NOT NULL DEFAULT '{"aiSearches": 5, "savedOpps": 3, "downloads": 0}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_key TEXT REFERENCES public.membership_plans(key),
    paystack_customer_code TEXT,
    paystack_subscription_code TEXT,
    status TEXT CHECK (status IN ('active', 'past_due', 'cancelled', 'inactive')) DEFAULT 'active',
    current_period_start TIMESTAMPTZ DEFAULT NOW(),
    current_period_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    email TEXT NOT NULL,
    reference TEXT NOT NULL UNIQUE,
    amount NUMERIC(12,2) NOT NULL,
    currency TEXT DEFAULT 'NGN',
    plan_key TEXT,
    status TEXT CHECK (status IN ('success', 'failed', 'pending', 'reversed')) DEFAULT 'pending',
    channel TEXT DEFAULT 'card',
    paystack_response JSONB,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 10. NOTIFICATIONS, REPORTS & AUDIT LOGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    report_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    parameters JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    target_table TEXT,
    target_id TEXT,
    details JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all 25 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_research_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_verification_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distribution_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distributor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startup_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can view and edit their own profile; Admins can view all
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- 2. User Roles: Admin read and write only
CREATE POLICY "Admin view roles" ON public.user_roles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin manage roles" ON public.user_roles FOR ALL USING (public.is_admin());

-- 3. Locations & Categories: Public read, Admin write
CREATE POLICY "Public read locations" ON public.locations FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage locations" ON public.locations FOR ALL USING (public.is_admin());
CREATE POLICY "Public read categories" ON public.business_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage categories" ON public.business_categories FOR ALL USING (public.is_admin());

-- 4. Opportunities: Verified public read, Admin all, Owners manage own
CREATE POLICY "Public read verified opportunities" ON public.opportunities FOR SELECT USING (is_verified = TRUE OR auth.uid() = created_by OR public.is_admin());
CREATE POLICY "Auth users insert opportunities" ON public.opportunities FOR INSERT WITH CHECK (auth.uid() = created_by OR public.is_admin());
CREATE POLICY "Owners update opportunities" ON public.opportunities FOR UPDATE USING (auth.uid() = created_by OR public.is_admin());

-- 5. Opportunity research sources & assessments
CREATE POLICY "Public read research sources" ON public.opportunity_research_sources FOR SELECT USING (TRUE);
CREATE POLICY "Assessments viewable by owner or admin" ON public.opportunity_assessments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Assessments insertable by owner" ON public.opportunity_assessments FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- 6. Suppliers: Public read active directory; Admin & Owner manage
CREATE POLICY "Public read suppliers" ON public.suppliers FOR SELECT USING (TRUE);
CREATE POLICY "Supplier owner update" ON public.suppliers FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Supplier owner insert" ON public.suppliers FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- 7. Supplier Verification Records: SENSITIVE - Supplier Owner & Admin ONLY
CREATE POLICY "Strict private verification records" ON public.supplier_verification_records
    FOR SELECT USING (
        public.is_admin() OR
        supplier_id IN (SELECT id FROM public.suppliers WHERE user_id = auth.uid())
    );
CREATE POLICY "Admin manage verification records" ON public.supplier_verification_records
    FOR ALL USING (public.is_admin());

-- 8. Products: Public read; Supplier Owner manage
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (TRUE);
CREATE POLICY "Supplier manage products" ON public.products FOR ALL USING (
    public.is_admin() OR
    supplier_id IN (SELECT id FROM public.suppliers WHERE user_id = auth.uid())
);

-- 9. Distribution Opportunities & Applications
CREATE POLICY "Public read distribution opportunities" ON public.distribution_opportunities FOR SELECT USING (approved = TRUE OR public.is_admin());
CREATE POLICY "Supplier create distribution opportunity" ON public.distribution_opportunities FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Applications viewable by applicant and opportunity owner" ON public.distributor_applications FOR SELECT USING (
    auth.uid() = user_id OR
    public.is_admin() OR
    distribution_id IN (SELECT id FROM public.distribution_opportunities WHERE supplier_id IN (SELECT id FROM public.suppliers WHERE user_id = auth.uid()))
);
CREATE POLICY "Applicant insert application" ON public.distributor_applications FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 10. Saved Opportunities & Startup Calculations: User isolated
CREATE POLICY "User manage saved opportunities" ON public.saved_opportunities FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User manage startup calculations" ON public.startup_calculations FOR ALL USING (auth.uid() = user_id);

-- 11. CRM (Customers, Enquiries, Follow-ups, Sales): User isolated
CREATE POLICY "User manage customers" ON public.customers FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User manage enquiries" ON public.enquiries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User manage follow-ups" ON public.follow_ups FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User manage sales records" ON public.sales_records FOR ALL USING (auth.uid() = user_id);

-- 12. Marketing Content: User isolated
CREATE POLICY "User manage marketing content" ON public.marketing_content FOR ALL USING (auth.uid() = user_id);

-- 13. Membership Plans: Public read; Admin manage
CREATE POLICY "Public read membership plans" ON public.membership_plans FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage membership plans" ON public.membership_plans FOR ALL USING (public.is_admin());

-- 14. Subscriptions & Payments: User view own, Admin all
CREATE POLICY "User view own subscriptions" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "User view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- 15. Notifications, Reports & Audit Logs
CREATE POLICY "User view own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User view own reports" ON public.reports FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "System insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (TRUE);

-- ============================================================================
-- 12. HIGH-PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_opportunities_state_cat ON public.opportunities(state, category);
CREATE INDEX IF NOT EXISTS idx_opportunities_verified ON public.opportunities(is_verified);
CREATE INDEX IF NOT EXISTS idx_suppliers_state_cat ON public.suppliers(state, category);
CREATE INDEX IF NOT EXISTS idx_suppliers_verification ON public.suppliers(verification_status);
CREATE INDEX IF NOT EXISTS idx_enquiries_user_status ON public.enquiries(user_id, status);
CREATE INDEX IF NOT EXISTS idx_sales_user_date ON public.sales_records(user_id, date_closed);
CREATE INDEX IF NOT EXISTS idx_saved_user_opp ON public.saved_opportunities(user_id, opportunity_id);
CREATE INDEX IF NOT EXISTS idx_payments_reference ON public.payments(reference);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs(created_at DESC);

-- ============================================================================
-- 13. SEED DATA (CORE NIGERIAN MARKETS & PLANS)
-- ============================================================================

INSERT INTO public.membership_plans (key, name, price, interval, description, limits) VALUES
('free', 'Free Explorer', 0, 'forever', 'Basic opportunity discovery and supplier directory.', '{"aiSearches": 5, "savedOpps": 3, "downloads": 0}'),
('growth', 'Growth Entrepreneur', 15000, 'yearly', 'Deep AI research, downloadable reports, and marketing generator.', '{"aiSearches": 50, "savedOpps": 25, "downloads": 10}'),
('pro', 'Pro Scaler', 35000, 'yearly', 'Full market intelligence, priority supplier discovery, CRM tools, and unlimited reports.', '{"aiSearches": 200, "savedOpps": 100, "downloads": 50}')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.locations (country, state, town, region) VALUES
('Nigeria', 'Osun', 'Ilesa', 'Osun East'),
('Nigeria', 'Osun', 'Osogbo', 'Osun Central'),
('Nigeria', 'Osun', 'Ile-Ife', 'Osun East'),
('Nigeria', 'Osun', 'Ede', 'Osun West'),
('Nigeria', 'Osun', 'Iwo', 'Osun West'),
('Nigeria', 'Lagos', 'Ikeja', 'Lagos State'),
('Nigeria', 'Oyo', 'Ibadan', 'Oyo State')
ON CONFLICT DO NOTHING;

INSERT INTO public.business_categories (name, slug, description) VALUES
('Agric & Food Processing', 'agric-food', 'Foodstuff, palm oil, grain milling, and livestock products.'),
('Tech & Gadgets', 'tech-gadgets', 'Solar inverters, battery backups, smartphones, and electronics.'),
('Fashion & Apparel', 'fashion-apparel', 'School uniforms, corporate wears, and bespoke fabrics.'),
('Health & Beauty', 'health-beauty', 'Organic cosmetics, skincare, and personal care products.'),
('Household & Building', 'household-building', 'Building supplies, furniture, and domestic hardware.')
ON CONFLICT DO NOTHING;
