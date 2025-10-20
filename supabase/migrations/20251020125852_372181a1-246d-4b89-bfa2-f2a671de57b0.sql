-- Create table for storing project documentation and implementation plans
CREATE TABLE public.project_documentation (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL, -- 'integration_plan', 'technical_spec', 'user_guide', etc.
  content text NOT NULL,
  version text NOT NULL DEFAULT '1.0',
  status text NOT NULL DEFAULT 'draft', -- 'draft', 'in_progress', 'completed', 'archived'
  related_feature text, -- e.g., 'aims_integration', 'mobile_app', etc.
  metadata jsonb, -- Additional flexible data
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.project_documentation ENABLE ROW LEVEL SECURITY;

-- Admins can view all documentation
CREATE POLICY "Admins can view all documentation"
ON public.project_documentation
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can insert documentation
CREATE POLICY "Admins can insert documentation"
ON public.project_documentation
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admins can update documentation
CREATE POLICY "Admins can update documentation"
ON public.project_documentation
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can delete documentation
CREATE POLICY "Admins can delete documentation"
ON public.project_documentation
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_project_documentation_updated_at
BEFORE UPDATE ON public.project_documentation
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert the DAFM AIM Integration Plan
INSERT INTO public.project_documentation (
  title,
  category,
  content,
  version,
  status,
  related_feature,
  metadata
) VALUES (
  'DAFM AIM Web Services Integration - Complete Implementation Plan',
  'integration_plan',
  '# DAFM AIM Web Services Integration - Complete Implementation Plan

## Executive Summary
Build a secure SOAP-based integration between Mountbellew Mart''s livestock management system and DAFM''s AIM Web Services for both Bovine and Ovine/Caprine species. This will automate movement notifications, validate business/herd statuses, and maintain full compliance with Irish livestock movement regulations.

---

## Phase 1: Infrastructure & Security Setup

### 1.1 SSL/TLS Client Certificate Management
**Objective:** Securely store and manage DAFM-issued client certificates for mutual TLS authentication

**Implementation:**
- Add secrets for certificate storage:
  - `DAFM_CERT_UAT` (UAT environment certificate)
  - `DAFM_CERT_PROD` (Production environment certificate)
  - `DAFM_CERT_PASSWORD` (Certificate password if encrypted)
- Add environment configuration secrets:
  - `DAFM_ENV` (toggle between ''UAT'' and ''PROD'')
  - `DAFM_BOVINE_WSDL_URL` (Bovine WSDL endpoint)
  - `DAFM_OVINE_WSDL_URL` (Ovine/Caprine WSDL endpoint)

**Note:** User must obtain certificates from DAFM by:
1. Completing Appendix A (Client Certificate Application Form)
2. Signing Appendix B (Legal Agreement)
3. Submitting to DAFM at Backweston Campus

### 1.2 Database Schema Enhancements
**Objective:** Extend the existing `aims_submissions` table and create supporting tables

**New Tables to Create:**

#### `aims_business_status` table
Stores Individual Action Codes and Global Action Codes for all businesses
```sql
- id (uuid, primary key)
- species_id (integer) -- 1=Bovine, 4=Ovine, 6=Caprine
- business_id (text) -- Herd/Flock number
- individual_action_code (text) -- B, BF, BM, N, P, PM, S
- global_action_code (text) -- N (blocked), R (remove block), or NULL
- last_updated (timestamp)
- invocation_date (date) -- From last GBL sync
- created_at (timestamp)
- updated_at (timestamp)
```

#### `aims_global_blocks` table
Stores Global Action restrictions (county/DED-based blocks)
```sql
- id (uuid, primary key)
- species_id (integer)
- county_letter (text) -- A-Z
- ded_from (text) -- 3-digit electoral district
- ded_to (text) -- 3-digit electoral district
- dealer_indicator (boolean) -- Block dealers (pos 5-6 = ''85'')
- agent_indicator (boolean) -- Block agents
- global_status_ind (text) -- N = blocked
- created_at (timestamp)
- updated_at (timestamp)
```

#### `aims_movement_references` table
Maps auction lots to AIM movement reference IDs
```sql
- id (uuid, primary key)
- lot_id (uuid, FK to auction_lots)
- species_id (integer)
- inward_movement_ref_id (text) -- AIM''s unique intake ID
- onward_movement_ref_id (text) -- AIM''s unique sale ID (nullable)
- movement_animal_ids (jsonb) -- Array of {tagNum, movementAnimalId}
- software_id (text) -- Mart''s internal reference
- created_at (timestamp)
- updated_at (timestamp)
```

#### `aims_offline_queue` table
Stores submissions when AIM is unavailable
```sql
- id (uuid, primary key)
- transaction_type (text) -- MOV, GBL, NC, MH, AD
- species_id (integer)
- request_payload (jsonb) -- Full SOAP request
- retry_count (integer) -- Number of retry attempts
- last_retry_at (timestamp)
- status (text) -- pending, retrying, failed, success
- error_message (text)
- created_at (timestamp)
- updated_at (timestamp)
```

#### Enhance `aims_submissions` table
Add columns:
- `species_id` (integer) -- 1=Bovine, 4=Ovine, 6=Caprine
- `transaction_type` (text) -- MOV, GBL, NC, MH, AD
- `inward_movement_ref_id` (text)
- `onward_movement_ref_id` (text)
- `irregularities` (jsonb) -- Array of irregularity codes
- `offline_processed` (boolean) -- Was this submitted during offline mode?

---

## Implementation Timeline
**Total Estimated Time:** 25-37 days (4-6 weeks)

## Success Criteria
✅ All intake movements automatically submitted to AIM within 5 seconds
✅ All onward movements automatically submitted to AIM within 5 seconds
✅ Business status codes synced daily without manual intervention
✅ Blocked herds prevented from buying/selling at point of transaction
✅ Offline queue processes automatically every 15 minutes
✅ 99%+ submission success rate (excluding blocked herds)
✅ Full audit trail maintained for DAFM compliance
✅ User-friendly error messages displayed for all irregularities
✅ Zero data loss during AIM downtime (via queue)
✅ Certificate renewal process documented and tested',
  '1.0',
  'draft',
  'aims_integration',
  jsonb_build_object(
    'estimated_duration_days', '25-37',
    'phases', 10,
    'dependencies', jsonb_build_array('DAFM client certificates', 'WSDL endpoints', 'Mutual TLS support'),
    'key_technologies', jsonb_build_array('SOAP', 'XML', 'Mutual TLS', 'Supabase Edge Functions'),
    'species_supported', jsonb_build_array('Bovine', 'Ovine', 'Caprine')
  )
);