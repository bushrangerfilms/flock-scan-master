import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  fullName: string;
  loginUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, fullName, loginUrl }: WelcomeEmailRequest = await req.json();

    console.log("Sending welcome email to:", email);

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Livestock Auction <onboarding@resend.dev>',
        to: [email],
        subject: 'Welcome to Livestock Auction System',
        html: `
          <!DOCTYPE html>
          <html>
          <body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #333; font-size: 24px; font-weight: bold; margin: 40px 0;">Welcome, ${fullName}!</h1>
              <p style="color: #333; font-size: 14px; margin: 24px 0;">
                Your staff account has been created for the Livestock Auction System.
              </p>
              <p style="color: #333; font-size: 14px; margin: 24px 0;">
                You can now log in to the system using your email address and the OTP code that will be sent to you when you attempt to log in.
              </p>
              <a href="${loginUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; font-size: 14px;">Go to Login Page</a>
              <p style="color: #ababab; font-size: 14px; margin: 24px 0;">
                If you have any questions, please contact your administrator.
              </p>
              <p style="color: #898989; font-size: 12px; margin: 24px 0;">
                Best regards,<br>The Livestock Auction Team
              </p>
            </div>
          </body>
          </html>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const errorData = await resendResponse.json();
      console.error('Resend API error:', errorData);
      throw new Error('Failed to send welcome email');
    }

    console.log("Welcome email sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-welcome-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
