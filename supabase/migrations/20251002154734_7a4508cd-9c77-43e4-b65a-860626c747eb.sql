-- Create commission_rates table (source of truth for all commission calculations)
CREATE TABLE public.commission_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stock_type_code TEXT NOT NULL UNIQUE,
  stock_type_name TEXT NOT NULL,
  buyer_commission_type TEXT NOT NULL CHECK (buyer_commission_type IN ('per_head', 'percentage')),
  buyer_commission_amount NUMERIC NOT NULL,
  seller_commission_type TEXT NOT NULL CHECK (seller_commission_type IN ('per_head', 'percentage')),
  seller_commission_amount NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.commission_rates ENABLE ROW LEVEL SECURITY;

-- RLS policies for commission_rates
CREATE POLICY "Anyone authenticated can view commission rates"
  ON public.commission_rates FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Only admins can update commission rates"
  ON public.commission_rates FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can insert commission rates"
  ON public.commission_rates FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can delete commission rates"
  ON public.commission_rates FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create customers table
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pic_number TEXT,
  herd_number TEXT,
  flock_number TEXT,
  business_name TEXT NOT NULL,
  contact_name TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  customer_type TEXT NOT NULL CHECK (customer_type IN ('buyer', 'seller', 'both')),
  preferred_payment_method TEXT CHECK (preferred_payment_method IN ('stripe', 'in_person')),
  bank_account_name TEXT,
  bank_account_number TEXT,
  bank_sort_code TEXT,
  stripe_customer_id TEXT,
  dept_of_agr_verified BOOLEAN DEFAULT false,
  account_status TEXT NOT NULL DEFAULT 'pending' CHECK (account_status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- RLS policies for customers
CREATE POLICY "Authenticated users can view approved customers"
  ON public.customers FOR SELECT
  USING (auth.uid() IS NOT NULL AND account_status = 'approved');

CREATE POLICY "Admins can view all customers"
  ON public.customers FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert customers"
  ON public.customers FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update customers"
  ON public.customers FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete customers"
  ON public.customers FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create auctions table
CREATE TABLE public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  auction_name TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;

-- RLS policies for auctions
CREATE POLICY "Authenticated users can view auctions"
  ON public.auctions FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can insert auctions"
  ON public.auctions FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update auctions"
  ON public.auctions FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete auctions"
  ON public.auctions FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Modify auction_lots table to add new fields
ALTER TABLE public.auction_lots
  ADD COLUMN auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE,
  ADD COLUMN dispatch_docket_serial TEXT,
  ADD COLUMN dispatch_docket_photo_url TEXT,
  ADD COLUMN seller_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  ADD COLUMN stock_type_code TEXT,
  ADD COLUMN blue_card_tag_number TEXT,
  ADD COLUMN blue_card_photo_url TEXT,
  ADD COLUMN sale_status TEXT DEFAULT 'pending' CHECK (sale_status IN ('pending', 'sold', 'passed_in', 'withdrawn')),
  ADD COLUMN buyer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  ADD COLUMN buyer_commission_amount NUMERIC,
  ADD COLUMN seller_commission_amount NUMERIC,
  ADD COLUMN buyer_payment_status TEXT DEFAULT 'unpaid' CHECK (buyer_payment_status IN ('unpaid', 'paid', 'partial', 'stock_taken_unpaid')),
  ADD COLUMN seller_payment_status TEXT DEFAULT 'unpaid' CHECK (seller_payment_status IN ('unpaid', 'paid', 'partial'));

-- Add foreign key for stock_type_code
ALTER TABLE public.auction_lots
  ADD CONSTRAINT fk_stock_type_code
  FOREIGN KEY (stock_type_code)
  REFERENCES public.commission_rates(stock_type_code);

-- Create transactions table
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE NOT NULL,
  lot_id UUID REFERENCES public.auction_lots(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('buyer_payment', 'seller_payment', 'commission_buyer', 'commission_seller')),
  amount NUMERIC NOT NULL,
  payment_method TEXT CHECK (payment_method IN ('stripe', 'cash', 'card_terminal', 'bank_transfer')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for transactions
CREATE POLICY "Authenticated users can view transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins and clerks can insert transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role));

CREATE POLICY "Admins can update transactions"
  ON public.transactions FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete transactions"
  ON public.transactions FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create aims_submissions table (Department of Agriculture batch submissions)
CREATE TABLE public.aims_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE NOT NULL,
  submission_date DATE NOT NULL,
  submission_status TEXT NOT NULL DEFAULT 'pending' CHECK (submission_status IN ('pending', 'submitted', 'success', 'failed')),
  api_request_payload JSONB,
  api_response JSONB,
  api_error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.aims_submissions ENABLE ROW LEVEL SECURITY;

-- RLS policies for aims_submissions
CREATE POLICY "Admins can view aims submissions"
  ON public.aims_submissions FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert aims submissions"
  ON public.aims_submissions FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update aims submissions"
  ON public.aims_submissions FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create pass_out_cards table (digital pass for stock removal)
CREATE TABLE public.pass_out_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE NOT NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  lot_ids UUID[] NOT NULL,
  total_amount_paid NUMERIC NOT NULL,
  card_status TEXT NOT NULL DEFAULT 'active' CHECK (card_status IN ('active', 'used', 'cancelled')),
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  used_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.pass_out_cards ENABLE ROW LEVEL SECURITY;

-- RLS policies for pass_out_cards
CREATE POLICY "Authenticated users can view their own pass out cards"
  ON public.pass_out_cards FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins and clerks can insert pass out cards"
  ON public.pass_out_cards FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role));

CREATE POLICY "Admins can update pass out cards"
  ON public.pass_out_cards FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Add updated_at triggers for all new tables
CREATE TRIGGER update_commission_rates_updated_at
  BEFORE UPDATE ON public.commission_rates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_auctions_updated_at
  BEFORE UPDATE ON public.auctions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_aims_submissions_updated_at
  BEFORE UPDATE ON public.aims_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed commission_rates table with provided data
INSERT INTO public.commission_rates (stock_type_code, stock_type_name, buyer_commission_type, buyer_commission_amount, seller_commission_type, seller_commission_amount) VALUES
  ('BK', 'Bullocks', 'per_head', 10.00, 'per_head', 11.00),
  ('HF', 'Heifers', 'per_head', 5.00, 'per_head', 6.00),
  ('WH', 'Weanling Heifers', 'per_head', 10.00, 'per_head', 11.00),
  ('WB', 'Weanling Bulls', 'per_head', 10.00, 'per_head', 11.00),
  ('CO', 'Cows', 'per_head', 10.00, 'per_head', 11.00),
  ('CC', 'Cow/Calf', 'per_head', 5.00, 'per_head', 6.00),
  ('DC', 'Dairy Cows', 'per_head', 15.00, 'per_head', 16.00),
  ('PS', 'Pedigree Sheep', 'percentage', 5.00, 'percentage', 6.00),
  ('SC', 'Suck Calf', 'per_head', 6.00, 'per_head', 7.00),
  ('LB', 'Lambs', 'per_head', 2.00, 'per_head', 3.00),
  ('ST', 'Stags', 'per_head', 1.00, 'per_head', 2.00),
  ('BR', 'Breeders', 'per_head', 2.00, 'per_head', 3.00),
  ('RM', 'Rams', 'percentage', 3.00, 'percentage', 4.00),
  ('HO', 'Horses', 'per_head', 20.00, 'per_head', 21.00),
  ('BW', 'Buy by Weight', 'per_head', 8.00, 'per_head', 9.00),
  ('BBW', 'Wngs', 'per_head', 10.00, 'per_head', 11.00),
  ('BW2', 'BW2', 'per_head', 7.00, 'per_head', 8.00);

-- Add indexes for performance
CREATE INDEX idx_customers_account_status ON public.customers(account_status);
CREATE INDEX idx_customers_customer_type ON public.customers(customer_type);
CREATE INDEX idx_auction_lots_auction_id ON public.auction_lots(auction_id);
CREATE INDEX idx_auction_lots_seller_id ON public.auction_lots(seller_id);
CREATE INDEX idx_auction_lots_buyer_id ON public.auction_lots(buyer_id);
CREATE INDEX idx_auction_lots_sale_status ON public.auction_lots(sale_status);
CREATE INDEX idx_transactions_auction_id ON public.transactions(auction_id);
CREATE INDEX idx_transactions_customer_id ON public.transactions(customer_id);
CREATE INDEX idx_transactions_payment_status ON public.transactions(payment_status);
CREATE INDEX idx_pass_out_cards_customer_id ON public.pass_out_cards(customer_id);
CREATE INDEX idx_pass_out_cards_auction_id ON public.pass_out_cards(auction_id);