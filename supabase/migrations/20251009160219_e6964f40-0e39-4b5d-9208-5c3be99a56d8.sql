-- Add IBAN column to customers table
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS iban TEXT;

-- Remove old bank fields if they exist
ALTER TABLE public.customers 
DROP COLUMN IF EXISTS bank_account_number,
DROP COLUMN IF EXISTS bank_sort_code;