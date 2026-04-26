# Income Tax e-Filing Simulation Platform

An EdTech platform simulating India's Income Tax e-Filing portal for student practice with mentor assignments.

> ⚠️ For educational use only. Not affiliated with Income Tax Department, Government of India.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS v4
- **Database**: Supabase (PostgreSQL + Auth)
- **UI**: shadcn/ui, Recharts, Lucide Icons
- **Forms**: React Hook Form + Zod
- **Hosting**: Vercel

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your Supabase credentials
cp .env.local.example .env.local

# 3. Run database schema
# Paste supabase/schema.sql into Supabase SQL Editor and run

# 4. Seed test data
npm run seed

# 5. Start development server
npm run dev
```

## Seed Credentials
- Admin: admin@itrsim.edu / Admin@1234
- Mentor 1: mentor1@itrsim.edu / Mentor@1234
- Students: student1@itrsim.edu ... student10@itrsim.edu / Student@1234

## ITR Filing Wizard
8-step wizard at /itr/new/[assignmentId]:
1. Personal Information
2. ITR Form Selection
3. Income Details (Salary, House Property, Capital Gains, Other Sources)
4. Deductions (80C, 80D, 80E, 80G, 80TTA, 80CCD)
5. Tax Computation (Old vs New regime, auto-calculated)
6. Tax Paid Details
7. Bank Account
8. Declaration & e-Verify

## Tax Engine (FY 2024-25)
Run tests: `npm run test:tax`

Old Regime slabs, New Regime slabs, Surcharge, Rebate 87A, Health & Education Cess (4%), HRA Exemption, Capital Gains (STCG/LTCG).

## Deployment (Vercel)
1. Push to GitHub
2. Import at vercel.com
3. Add env vars in Vercel dashboard
4. Set Supabase Auth redirect URL to your Vercel domain
