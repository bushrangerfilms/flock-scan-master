import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.58.0';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      throw new Error("Email and code are required");
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Find valid OTP
    const { data: otpData, error: otpError } = await supabaseAdmin
      .from('otp_codes')
      .select('*')
      .eq('email', email)
      .eq('code', code)
      .eq('verified', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (otpError || !otpData) {
      console.error('OTP verification failed:', otpError);
      throw new Error('Invalid or expired code');
    }

    // Mark OTP as verified
    await supabaseAdmin
      .from('otp_codes')
      .update({ verified: true })
      .eq('id', otpData.id);

    // Check if user exists
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (listError) {
      console.error('Error listing users:', listError);
      throw new Error('Authentication error');
    }

    const existingUser = users?.find(u => u.email === email);

    let userId: string;

    if (!existingUser) {
      // Create new user
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email,
        email_confirm: true,
      });

      if (createError || !newUser.user) {
        console.error('Error creating user:', createError);
        throw new Error('Failed to create user');
      }

      userId = newUser.user.id;
      console.log(`New user created: ${email}`);
    } else {
      userId = existingUser.id;
      console.log(`Existing user found: ${email}`);
    }

    // Set a temporary password for the user so we can get a proper session
    const tempPassword = `${otpData.code}-${Date.now()}-${Math.random()}`;
    
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: tempPassword,
    });

    // Now sign in with that password to get a session
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password: tempPassword,
    });

    if (signInError || !signInData.session) {
      console.error('Error signing in:', signInError);
      throw new Error('Failed to create session');
    }

    const { access_token, refresh_token } = signInData.session;

    if (!access_token || !refresh_token) {
      throw new Error('Failed to generate session token');
    }

    console.log(`Session created successfully for ${email}`);

    return new Response(
      JSON.stringify({ 
        success: true,
        access_token,
        refresh_token,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in verify-otp function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
