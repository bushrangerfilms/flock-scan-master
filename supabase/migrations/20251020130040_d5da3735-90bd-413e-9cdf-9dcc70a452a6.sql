-- Phase 1.2: Database Schema Enhancements for DAFM AIM Integration

-- Table 1: Business Status Tracking
CREATE TABLE public.aims_business_status (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  species_id integer NOT NULL, -- 1=Bovine, 4=Ovine, 6=Caprine
  business_id text NOT NULL, -- Herd/Flock number
  individual_action_code text NOT NULL, -- B, BF, BM, N, P, PM, S
  global_action_code text, -- N (blocked), R (remove block), or NULL
  last_updated timestamp with time zone NOT NULL DEFAULT now(),
  invocation_date date NOT NULL, -- From last GBL sync
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(species_id, business_id)
);

CREATE INDEX idx_aims_business_status_lookup ON public.aims_business_status(species_id, business_id);
CREATE INDEX idx_aims_business_status_blocked ON public.aims_business_status(species_id, global_action_code) WHERE global_action_code = 'N';

-- Table 2: Global Action Blocks (County/DED restrictions)
CREATE TABLE public.aims_global_blocks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  species_id integer NOT NULL,
  county_letter text NOT NULL, -- A-Z
  ded_from text NOT NULL, -- 3-digit electoral district
  ded_to text NOT NULL, -- 3-digit electoral district
  dealer_indicator boolean NOT NULL DEFAULT false, -- Block dealers (pos 5-6 = '85')
  agent_indicator boolean NOT NULL DEFAULT false, -- Block agents
  global_status_ind text NOT NULL, -- N = blocked
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_aims_global_blocks_species ON public.aims_global_blocks(species_id);
CREATE INDEX idx_aims_global_blocks_county ON public.aims_global_blocks(species_id, county_letter);

-- Table 3: Movement References (Links auction lots to AIM IDs)
CREATE TABLE public.aims_movement_references (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_id uuid NOT NULL REFERENCES public.auction_lots(id) ON DELETE CASCADE,
  species_id integer NOT NULL,
  inward_movement_ref_id text, -- AIM's unique intake ID
  onward_movement_ref_id text, -- AIM's unique sale ID (nullable until sold)
  movement_animal_ids jsonb, -- Array of {tagNum, movementAnimalId} for bovine
  software_id text, -- Mart's internal reference
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(lot_id)
);

CREATE INDEX idx_aims_movement_refs_lot ON public.aims_movement_references(lot_id);
CREATE INDEX idx_aims_movement_refs_inward ON public.aims_movement_references(inward_movement_ref_id);
CREATE INDEX idx_aims_movement_refs_onward ON public.aims_movement_references(onward_movement_ref_id);

-- Table 4: Offline Queue (Retry failed submissions)
CREATE TABLE public.aims_offline_queue (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_type text NOT NULL, -- MOV, GBL, NC, MH, AD
  species_id integer NOT NULL,
  request_payload jsonb NOT NULL, -- Full SOAP request
  retry_count integer NOT NULL DEFAULT 0,
  last_retry_at timestamp with time zone,
  status text NOT NULL DEFAULT 'pending', -- pending, retrying, failed, success
  error_message text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_aims_offline_queue_status ON public.aims_offline_queue(status, created_at);
CREATE INDEX idx_aims_offline_queue_retry ON public.aims_offline_queue(status, retry_count, last_retry_at);

-- Table 5: Error Code Reference
CREATE TABLE public.aims_error_codes (
  code text NOT NULL PRIMARY KEY,
  description text NOT NULL,
  category text NOT NULL, -- 'validation', 'business_rule', 'system'
  suggested_action text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Table 6: Irregularity Code Reference
CREATE TABLE public.aims_irregularity_codes (
  code text NOT NULL,
  species_id integer NOT NULL,
  description text NOT NULL,
  parameter_type text, -- 'F', 'T', 'D', 'TB', 'BVD'
  suggested_action text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (code, species_id)
);

-- Enhance existing aims_submissions table
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS species_id integer;
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS transaction_type text;
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS inward_movement_ref_id text;
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS onward_movement_ref_id text;
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS irregularities jsonb;
ALTER TABLE public.aims_submissions ADD COLUMN IF NOT EXISTS offline_processed boolean DEFAULT false;

-- Enable RLS on all new tables
ALTER TABLE public.aims_business_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aims_global_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aims_movement_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aims_offline_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aims_error_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aims_irregularity_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policies: aims_business_status
CREATE POLICY "Authenticated users can view business status"
ON public.aims_business_status FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert business status"
ON public.aims_business_status FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update business status"
ON public.aims_business_status FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete business status"
ON public.aims_business_status FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies: aims_global_blocks
CREATE POLICY "Authenticated users can view global blocks"
ON public.aims_global_blocks FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert global blocks"
ON public.aims_global_blocks FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update global blocks"
ON public.aims_global_blocks FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete global blocks"
ON public.aims_global_blocks FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies: aims_movement_references
CREATE POLICY "Authenticated users can view movement references"
ON public.aims_movement_references FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins and clerks can insert movement references"
ON public.aims_movement_references FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role) OR has_role(auth.uid(), 'intake_operator'::app_role));

CREATE POLICY "Admins and clerks can update movement references"
ON public.aims_movement_references FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role));

CREATE POLICY "Admins can delete movement references"
ON public.aims_movement_references FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies: aims_offline_queue
CREATE POLICY "Authenticated users can view offline queue"
ON public.aims_offline_queue FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert offline queue"
ON public.aims_offline_queue FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update offline queue"
ON public.aims_offline_queue FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete offline queue"
ON public.aims_offline_queue FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies: aims_error_codes (read-only reference data)
CREATE POLICY "Anyone authenticated can view error codes"
ON public.aims_error_codes FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert error codes"
ON public.aims_error_codes FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update error codes"
ON public.aims_error_codes FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies: aims_irregularity_codes (read-only reference data)
CREATE POLICY "Anyone authenticated can view irregularity codes"
ON public.aims_irregularity_codes FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert irregularity codes"
ON public.aims_irregularity_codes FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update irregularity codes"
ON public.aims_irregularity_codes FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add triggers for updated_at columns
CREATE TRIGGER update_aims_business_status_updated_at
BEFORE UPDATE ON public.aims_business_status
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_aims_global_blocks_updated_at
BEFORE UPDATE ON public.aims_global_blocks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_aims_movement_references_updated_at
BEFORE UPDATE ON public.aims_movement_references
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_aims_offline_queue_updated_at
BEFORE UPDATE ON public.aims_offline_queue
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert common error codes from DAFM documentation
INSERT INTO public.aims_error_codes (code, description, category, suggested_action) VALUES
('098', 'Invalid File Format', 'validation', 'Check XML schema and file structure'),
('525', 'Species not supported', 'validation', 'Verify species ID (1=Bovine, 4=Ovine, 6=Caprine)'),
('1090', 'Moved To Id not on file', 'business_rule', 'Verify buyer herd number is registered with DAFM'),
('1660', 'Business Id not on file', 'business_rule', 'Register herd/flock number with DAFM before submission'),
('2001', 'System error', 'system', 'Retry submission or contact DAFM support');

-- Insert common irregularity codes from DAFM documentation
INSERT INTO public.aims_irregularity_codes (code, species_id, description, parameter_type, suggested_action) VALUES
('011', 1, 'Moved From Id not the latest location', 'F', 'Update animal location in AIM before moving'),
('011', 4, 'Moved From Id not the latest location', 'F', 'Update flock location in AIM before moving'),
('041', 1, 'Animal not in test', 'TB', 'Complete TB test before movement'),
('042', 1, 'Herd TB test overdue', 'TB', 'Complete herd TB test before movement'),
('505', 4, 'Flock suspended', 'F', 'Contact DAFM to resolve flock suspension'),
('505', 6, 'Flock suspended', 'F', 'Contact DAFM to resolve flock suspension');