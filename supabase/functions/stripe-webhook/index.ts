import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14.0.0';

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
    apiVersion: '2023-10-16',
  });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature!,
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!
    );

    console.log('Webhook event:', event.type);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const statementId = session.metadata?.statement_id;

      if (!statementId) {
        console.error('No statement_id in metadata');
        return new Response(JSON.stringify({ error: 'Missing statement_id' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Update statement as paid
      await supabase
        .from('buyer_statements')
        .update({
          payment_status: 'paid',
          stripe_payment_intent_id: session.payment_intent as string,
          paid_at: new Date().toISOString()
        })
        .eq('id', statementId);

      // Update all lots as paid
      const { data: statement } = await supabase
        .from('buyer_statements')
        .select('lot_ids')
        .eq('id', statementId)
        .single();

      if (statement?.lot_ids) {
        await supabase
          .from('auction_lots')
          .update({ buyer_payment_status: 'paid' })
          .in('id', statement.lot_ids);
      }

      console.log(`Payment successful for statement ${statementId}`);
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session;
      const statementId = session.metadata?.statement_id;

      if (statementId) {
        await supabase
          .from('buyer_statements')
          .update({ payment_status: 'failed' })
          .eq('id', statementId);

        console.log(`Payment expired for statement ${statementId}`);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
