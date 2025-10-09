-- Phase 1: Database Schema for Instant Buyer Payments

-- 1.1 Create buyer_statements table
CREATE TABLE buyer_statements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES auctions(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  statement_number TEXT NOT NULL UNIQUE,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  lot_ids UUID[] NOT NULL,
  
  total_lots_price NUMERIC NOT NULL,
  total_buyer_commission NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  
  payment_status TEXT NOT NULL DEFAULT 'pending',
  stripe_payment_intent_id TEXT,
  stripe_checkout_session_id TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_buyer_statements_customer ON buyer_statements(customer_id);
CREATE INDEX idx_buyer_statements_auction ON buyer_statements(auction_id);
CREATE INDEX idx_buyer_statements_payment_status ON buyer_statements(payment_status);

ALTER TABLE buyer_statements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and clerks can insert buyer statements"
  ON buyer_statements FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role));

CREATE POLICY "Admins and clerks can update buyer statements"
  ON buyer_statements FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'clerk'::app_role));

CREATE POLICY "Authenticated users can view buyer statements"
  ON buyer_statements FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE TRIGGER update_buyer_statements_updated_at
  BEFORE UPDATE ON buyer_statements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 1.2 Create buyer_notifications table
CREATE TABLE buyer_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id),
  auction_id UUID NOT NULL REFERENCES auctions(id),
  lot_id UUID NOT NULL REFERENCES auction_lots(id),
  
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  status TEXT NOT NULL DEFAULT 'pending',
  response TEXT,
  
  delivery_method TEXT NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  responded_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_buyer_notifications_customer ON buyer_notifications(customer_id);
CREATE INDEX idx_buyer_notifications_status ON buyer_notifications(status);
CREATE INDEX idx_buyer_notifications_auction_lot ON buyer_notifications(auction_id, lot_id);

ALTER TABLE buyer_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view their notifications"
  ON buyer_notifications FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "System can insert notifications"
  ON buyer_notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their notification responses"
  ON buyer_notifications FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- 1.3 Add notification preferences to customers table
ALTER TABLE customers ADD COLUMN IF NOT EXISTS notification_method TEXT DEFAULT 'in_app';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS stripe_enabled BOOLEAN DEFAULT false;

-- 1.4 Update auction_lots table
ALTER TABLE auction_lots ADD COLUMN IF NOT EXISTS buyer_statement_id UUID REFERENCES buyer_statements(id);
CREATE INDEX IF NOT EXISTS idx_auction_lots_statement ON auction_lots(buyer_statement_id);

-- Enable realtime for buyer_notifications
ALTER PUBLICATION supabase_realtime ADD TABLE buyer_notifications;