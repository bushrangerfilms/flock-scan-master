-- Add separate Irish address fields to customers table
ALTER TABLE public.customers 
  ADD COLUMN address_line1 TEXT,
  ADD COLUMN address_line2 TEXT,
  ADD COLUMN town TEXT,
  ADD COLUMN county TEXT,
  ADD COLUMN eircode TEXT;

-- Migrate existing address data to address_line1 for backwards compatibility
UPDATE public.customers 
SET address_line1 = address 
WHERE address IS NOT NULL AND address_line1 IS NULL;

-- Create a function to generate full address from components
CREATE OR REPLACE FUNCTION public.get_full_address(
  _address_line1 TEXT,
  _address_line2 TEXT,
  _town TEXT,
  _county TEXT,
  _eircode TEXT
)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
AS $$
  SELECT TRIM(BOTH ', ' FROM 
    CONCAT_WS(', ',
      NULLIF(_address_line1, ''),
      NULLIF(_address_line2, ''),
      NULLIF(_town, ''),
      NULLIF(_county, ''),
      NULLIF(_eircode, '')
    )
  )
$$;