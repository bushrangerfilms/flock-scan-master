import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14.0.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { customerId, auctionId, notificationId } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Fetch all unpaid lots for this buyer in this auction
    const { data: unpaidLots } = await supabase
      .from('auction_lots')
      .select('*')
      .eq('auction_id', auctionId)
      .eq('buyer_id', customerId)
      .is('buyer_statement_id', null)
      .eq('sale_status', 'sold');

    if (!unpaidLots || unpaidLots.length === 0) {
      throw new Error('No unpaid lots found');
    }

    // 2. Fetch commission rates
    const { data: commissionRates } = await supabase
      .from('commission_rates')
      .select('*');

    // 3. Calculate totals
    let totalLotsPrice = 0;
    let totalBuyerCommission = 0;

    const lotDetails = unpaidLots.map(lot => {
      const rate = commissionRates?.find(r => r.stock_type_code === lot.stock_type_code);
      let buyerCommission = 0;
      
      if (rate) {
        buyerCommission = rate.buyer_commission_type === 'percentage'
          ? (Number(lot.sold_price) * Number(rate.buyer_commission_amount)) / 100
          : Number(rate.buyer_commission_amount);
      }

      totalLotsPrice += Number(lot.sold_price || 0);
      totalBuyerCommission += buyerCommission;

      return {
        lotId: lot.id,
        lotNumber: lot.lot_number,
        stockType: lot.stock_type,
        count: lot.total_count,
        price: Number(lot.sold_price),
        commission: buyerCommission,
        total: Number(lot.sold_price) + buyerCommission
      };
    });

    const grandTotal = totalLotsPrice + totalBuyerCommission;

    // 4. Generate statement number
    const { data: latestStatement } = await supabase
      .from('buyer_statements')
      .select('statement_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const statementNumber = generateNextStatementNumber(latestStatement?.statement_number);

    // 5. Create statement record
    const { data: statement, error } = await supabase
      .from('buyer_statements')
      .insert({
        auction_id: auctionId,
        customer_id: customerId,
        statement_number: statementNumber,
        lot_ids: unpaidLots.map(l => l.id),
        total_lots_price: totalLotsPrice,
        total_buyer_commission: totalBuyerCommission,
        total_amount: grandTotal,
        payment_status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    // 6. Link lots to this statement
    await supabase
      .from('auction_lots')
      .update({ buyer_statement_id: statement.id })
      .in('id', unpaidLots.map(l => l.id));

    // 7. Fetch customer
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', customerId)
      .single();

    // 8. Create Stripe checkout session
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2023-10-16',
    });

    const lineItems = [
      {
        price_data: {
          currency: 'eur',
          product_data: {
            name: `Auction Lots - Statement ${statement.statement_number}`,
            description: `${lotDetails.length} lot(s) won at auction`,
          },
          unit_amount: Math.round(totalLotsPrice * 100),
        },
        quantity: 1,
      }
    ];

    if (totalBuyerCommission > 0) {
      lineItems.push({
        price_data: {
          currency: 'eur',
          product_data: {
            name: 'Buyer Commission',
            description: 'Commission on purchased lots',
          },
          unit_amount: Math.round(totalBuyerCommission * 100),
        },
        quantity: 1,
      });
    }

    const siteUrl = Deno.env.get('SITE_URL') || 'http://localhost:8080';

    const session = await stripe.checkout.sessions.create({
      customer: customer.stripe_customer_id,
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${siteUrl}/payment-success?statement_id=${statement.id}`,
      cancel_url: `${siteUrl}/payment-cancelled?statement_id=${statement.id}`,
      metadata: {
        statement_id: statement.id,
        auction_id: statement.auction_id,
        customer_id: statement.customer_id,
      },
    });

    // 9. Save checkout session ID
    await supabase
      .from('buyer_statements')
      .update({ stripe_checkout_session_id: session.id })
      .eq('id', statement.id);

    // 10. Mark notification as responded
    if (notificationId) {
      await supabase
        .from('buyer_notifications')
        .update({ 
          response: 'pay_now', 
          responded_at: new Date().toISOString() 
        })
        .eq('id', notificationId);
    }

    return new Response(
      JSON.stringify({
        statement,
        checkoutUrl: session.url,
        statementNumber: statement.statement_number,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error generating statement:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateNextStatementNumber(lastNumber?: string): string {
  const year = new Date().getFullYear();
  const prefix = `BS-${year}-`;
  
  if (!lastNumber || !lastNumber.startsWith(prefix)) {
    return `${prefix}001`;
  }
  
  const lastSequence = parseInt(lastNumber.split('-')[2] || '0');
  const nextSequence = (lastSequence + 1).toString().padStart(3, '0');
  return `${prefix}${nextSequence}`;
}
