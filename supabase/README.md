# Assist2sell Opportunity Hub: Supabase PostgreSQL Architecture & Security Guide

## 1. Overview
Assist2sell Opportunity Hub utilizes a **Supabase PostgreSQL** database architecture engineered for Nigerian SMEs, aspiring entrepreneurs, and product distributors. It provides multi-tenant isolation, enterprise-grade Row Level Security (RLS), and role-based access control.

---

## 2. Table Catalog (25 Tables)

| # | Table Name | Purpose | Primary Security & Access |
|---|------------|---------|---------------------------|
| 1 | `profiles` | User profiles, capital brackets, and preferences | Owner read/write, Admin full access |
| 2 | `user_roles` | Granular role assignments (Admin, Supplier, Agent, User) | Admin only (Strict RLS) |
| 3 | `locations` | Nigerian states, towns, and commercial clusters | Public read, Admin write |
| 4 | `business_categories` | Commercial niches (Agric, Solar, Fashion, Beauty, etc.) | Public read, Admin write |
| 5 | `opportunities` | AI-curated and verified business opportunities | Public read verified, Owner manage own |
| 6 | `opportunity_research_sources` | Evidentiary citations, market reports, and trade links | Public read |
| 7 | `opportunity_assessments` | 8-dimension scoring calculations | Owner & Admin only |
| 8 | `suppliers` | Verified Nigerian wholesalers, manufacturers, and depots | Public directory, Owner update |
| 9 | `supplier_verification_records`| CAC documents, utility bills, verification checks | **Strictly Private: Supplier & Admin ONLY** |
| 10 | `products` | Wholesale catalog with MOQs and pricing tiers | Public read, Supplier write |
| 11 | `distribution_opportunities` | Agency, reseller, and commission recruitment programs | Public read approved, Admin approve |
| 12 | `distributor_applications` | Reseller and agent applications | Applicant, Supplier & Admin |
| 13 | `saved_opportunities` | Bookmarked opportunities per entrepreneur | User isolated |
| 14 | `startup_calculations` | Profitability and break-even budget scenarios | User isolated |
| 15 | `customers` | Entrepreneur's retail/wholesale customer records | User isolated |
| 16 | `enquiries` | 8-stage sales pipeline enquiries | User isolated |
| 17 | `follow_ups` | Scheduled customer follow-ups and reminders | User isolated |
| 18 | `sales_records` | Completed transactions and revenue records | User isolated |
| 19 | `marketing_content` | Saved AI marketing copies and campaign plans | User isolated |
| 20 | `membership_plans` | Free, Growth, and Pro plan configurations | Public read, Admin write |
| 21 | `subscriptions` | Active Paystack subscription records | User view own, Admin all |
| 22 | `payments` | Transaction logs and Paystack charge events | User view own, Admin all |
| 23 | `notifications` | In-app alerts, verification updates, leads | User isolated |
| 24 | `reports` | AI market intelligence & weekly sales reports | User isolated, Admin all |
| 25 | `audit_logs` | Immutable audit trail of admin and security actions | Admin read, System insert |

---

## 3. Setup Instructions

### Step 1: Create a Supabase Project
1. Log into [supabase.com](https://supabase.com) and create a new project (e.g. `assist2sell-opportunity-hub`).
2. Select your closest database region (e.g., `eu-west-1` or `eu-central-1` for low latency to West Africa).

### Step 2: Apply the Migration Schema
You can apply the schema in either of two ways:

#### Option A: Supabase Web SQL Editor (Recommended for Fast Setup)
1. In the Supabase Dashboard, navigate to the **SQL Editor**.
2. Open `supabase/migrations/20261208000001_initial_schema.sql` from this codebase.
3. Paste the contents into the SQL Editor and click **Run**.
4. All 25 tables, Row Level Security policies, indexes, and seed records will be created automatically.

#### Option B: Supabase CLI
```bash
# Login to Supabase CLI
npx supabase login

# Link your remote project
npx supabase link --project-ref your-project-ref

# Push migrations
npx supabase db push
```

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env` and fill in your keys:
```env
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-public-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-secret-key"
PAYSTACK_PUBLIC_KEY="pk_live_xxxx"
PAYSTACK_SECRET_KEY="sk_live_xxxx"
GEMINI_API_KEY="AIzaSyxxxx"
```

---

## 4. Security Architecture & RLS

1. **Row Level Security (RLS)**:
   - Enabled on 100% of tables.
   - Private user records (CRM, calculations, saved bookmarks) are keyed strictly to `auth.uid() = user_id`.
   - Supplier verification documents (CAC, utility bills) are forbidden from public access.

2. **Role-Based Access Control (RBAC)**:
   - Evaluated using PostgreSQL security definer function `public.is_admin()`.
   - Administrators can review suppliers, approve distributions, configure plan pricing, and view audit logs.
   - Ordinary users can never grant themselves the `Admin` role.

3. **Rate Limiting & Anti-Abuse**:
   - AI endpoints are protected by server-side sliding-window rate limiters.
   - IP addresses and token usage are monitored to prevent denial of service and quota exhaustion.

---

## 5. Backup & Disaster Recovery Recommendations

1. **Daily Automated Backups (Supabase Native)**:
   - Supabase automatically creates daily snapshots of your database with 7 to 30 days retention depending on your plan tier.
   - Enable **Point in Time Recovery (PITR)** in production for sub-minute rollback capabilities.

2. **Offsite Cold Storage Backup (pg_dump)**:
   Set up a weekly automated cron job or GitHub Action to take an encrypted dump:
   ```bash
   pg_dump "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres" \
     --format=custom \
     --clean \
     --if-exists \
     --file="assist2sell_backup_$(date +%Y%m%d).dump"
   ```
   Upload the encrypted `.dump` file to AWS S3, Google Cloud Storage, or Cloudflare R2 with object lock.

3. **Disaster Recovery RTO & RPO**:
   - **Recovery Point Objective (RPO)**: < 1 hour with WAL archiving and PITR.
   - **Recovery Time Objective (RTO)**: < 15 minutes to spin up a standby replica.
