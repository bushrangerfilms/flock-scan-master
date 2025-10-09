import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationPayload {
  lotId: string;
  buyerId: string;
  auctionId: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { lotId, buyerId, auctionId } = await req.json() as NotificationPayload;

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Fetch customer notification preferences
    const { data: customer } = await supabase
      .from('customers')
      .select('notification_method, email, business_name, stripe_customer_id')
      .eq('id', buyerId)
      .single();

    if (!customer || !customer.stripe_customer_id) {
      console.log('Customer not eligible for notifications');
      return new Response(
        JSON.stringify({ message: 'Customer not eligible' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Fetch the lot that was just won
    const { data: lot } = await supabase
      .from('auction_lots')
      .select('*')
      .eq('id', lotId)
      .single();

    // 3. Fetch all unpaid lots for this buyer in this auction
    const { data: allWonLots } = await supabase
      .from('auction_lots')
      .select('*')
      .eq('auction_id', auctionId)
      .eq('buyer_id', buyerId)
      .is('buyer_statement_id', null)
      .order('lot_number');

    const totalValue = allWonLots?.reduce((sum, l) => sum + Number(l.sold_price || 0), 0) || 0;

    // 4. Create notification record
    const notificationTitle = `Congratulations on winning Lot ${lot?.lot_number}!`;
    const notificationMessage = allWonLots && allWonLots.length > 1
      ? `You've now won ${allWonLots.length} lots. Total: €${totalValue.toFixed(2)}`
      : `${lot?.total_count} ${lot?.stock_type} for €${lot?.sold_price}`;

    const { data: notification } = await supabase
      .from('buyer_notifications')
      .insert({
        customer_id: buyerId,
        auction_id: auctionId,
        lot_id: lotId,
        notification_type: 'lot_won',
        title: notificationTitle,
        message: notificationMessage,
        delivery_method: customer.notification_method || 'in_app',
        status: 'pending'
      })
      .select()
      .single();

    // 5. Send notification based on preference
    if (customer.notification_method === 'email' && customer.email) {
      await sendEmailNotification(customer.email, notification, allWonLots || [], customer.business_name);
    }

    // 6. Mark notification as sent
    await supabase
      .from('buyer_notifications')
      .update({ status: 'sent', sent_at: new Date().toISOString() })
      .eq('id', notification.id);

    return new Response(
      JSON.stringify({ success: true, notification }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error sending notification:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function sendEmailNotification(email: string, notification: any, allWonLots: any[], businessName: string) {
  const lotsTable = allWonLots.map(lot => `
    <tr>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${lot.lot_number}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${lot.stock_type}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${lot.total_count}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">€${lot.sold_price}</td>
    </tr>
  `).join('');

  const siteUrl = Deno.env.get('SITE_URL') || 'http://localhost:8080';

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <h1 style="color: #10b981; margin-bottom: 10px;">🎉 ${notification.title}</h1>
        <p style="color: #374151; font-size: 16px;">${notification.message}</p>
        
        <h3 style="margin-top: 30px; color: #111827;">Your Winning Lots:</h3>
        <table style="border-collapse: collapse; width: 100%; margin: 20px 0;">
          <tr style="background-color: #f3f4f6;">
            <th style="padding: 10px; border: 1px solid #e5e7eb; text-align: left;">Lot #</th>
            <th style="padding: 10px; border: 1px solid #e5e7eb; text-align: left;">Stock Type</th>
            <th style="padding: 10px; border: 1px solid #e5e7eb; text-align: left;">Count</th>
            <th style="padding: 10px; border: 1px solid #e5e7eb; text-align: left;">Price</th>
          </tr>
          ${lotsTable}
        </table>
        
        <div style="margin-top: 30px; text-align: center;">
          <a href="${siteUrl}/pay-statement?notification=${notification.id}&action=pay" 
             style="background-color: #10b981; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 10px; font-weight: 600;">
            💳 Pay and Release Lots Now
          </a>
          <a href="${siteUrl}/notifications?action=keep_bidding&notification=${notification.id}" 
             style="background-color: #6b7280; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
            🔨 Keep Bidding
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px; text-align: center;">
          If you don't respond, we'll assume you want to keep bidding.
        </p>
      </div>
    </body>
    </html>
  `;

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  if (!resendApiKey) {
    console.error('RESEND_API_KEY not configured');
    return;
  }

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Auction Notifications <notifications@yourdomain.com>',
      to: [email],
      subject: notification.title,
      html: html,
    }),
  });
}
