-- Create auction_lots table to store lot information
CREATE TABLE public.auction_lots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_number text NOT NULL UNIQUE,
  seller_name text NOT NULL,
  dispatch_number text,
  stock_type text NOT NULL,
  total_count integer NOT NULL,
  average_weight text,
  sold_price numeric,
  buyer_name text,
  auction_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create scanned_tags table to store individual tag scans
CREATE TABLE public.scanned_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id uuid REFERENCES public.auction_lots(id) ON DELETE CASCADE NOT NULL,
  eid_number text NOT NULL,
  scan_method text CHECK (scan_method IN ('scanner', 'photo', 'manual')) NOT NULL,
  scanned_at timestamptz DEFAULT now(),
  UNIQUE(lot_id, eid_number)
);

-- Enable Row Level Security
ALTER TABLE public.auction_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scanned_tags ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth required for field use)
CREATE POLICY "Anyone can view auction lots"
  ON public.auction_lots FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert auction lots"
  ON public.auction_lots FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update auction lots"
  ON public.auction_lots FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can view scanned tags"
  ON public.scanned_tags FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert scanned tags"
  ON public.scanned_tags FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can delete scanned tags"
  ON public.scanned_tags FOR DELETE
  USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_auction_lots_updated_at
  BEFORE UPDATE ON public.auction_lots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster lookups
CREATE INDEX idx_auction_lots_lot_number ON public.auction_lots(lot_number);
CREATE INDEX idx_scanned_tags_lot_id ON public.scanned_tags(lot_id);
CREATE INDEX idx_auction_lots_date ON public.auction_lots(auction_date);