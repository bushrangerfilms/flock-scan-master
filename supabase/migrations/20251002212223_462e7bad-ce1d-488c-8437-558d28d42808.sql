-- Add new columns to customers table for approvals, memberships, and notes
ALTER TABLE public.customers
ADD COLUMN IF NOT EXISTS aims_approved_cattle boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS aims_approved_sheep boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS ifa_eu_fund_contributor boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS vat_registered boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS notes text;