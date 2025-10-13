import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Verify the requester is an admin
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      throw new Error("Unauthorized");
    }

    // Check if user has admin role
    const { data: roleData, error: roleError } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (roleError || roleData?.role !== "admin") {
      throw new Error("Admin access required");
    }

    const { email, fullName, roles } = await req.json();

    if (!email || !roles || !Array.isArray(roles) || roles.length === 0) {
      throw new Error("Email and at least one role are required");
    }

    // Generate a random password (user will use OTP to login)
    const randomPassword = crypto.randomUUID();

    // Create the user account with random password
    const { data: newUser, error: createError } = await supabaseClient.auth.admin.createUser({
      email,
      password: randomPassword,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (createError) {
      console.error("Error creating user:", createError);
      throw createError;
    }

    console.log("User created successfully:", newUser.user.id);

    // Assign all selected roles
    const roleInserts = roles.map(role => ({
      user_id: newUser.user.id,
      role: role,
    }));

    const { error: roleInsertError } = await supabaseClient
      .from("user_roles")
      .insert(roleInserts);

    if (roleInsertError) {
      console.error("Error assigning roles:", roleInsertError);
      throw roleInsertError;
    }

    console.log("Roles assigned successfully");

    // Send welcome email to new staff member
    try {
      const { data: sendEmailData, error: sendEmailError } = await supabaseClient.functions.invoke(
        "send-welcome-email",
        {
          body: {
            email,
            fullName,
            loginUrl: `${Deno.env.get("SUPABASE_URL")?.replace("/supabase.co/", ".lovableproject.com/")}/auth`,
          },
        }
      );

      if (sendEmailError) {
        console.error("Failed to send welcome email:", sendEmailError);
      } else {
        console.log("Welcome email sent successfully to new staff member");
      }
    } catch (emailError) {
      console.error("Error sending welcome email:", emailError);
      // Don't fail the entire operation if email fails
    }

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: newUser.user.id,
          email: newUser.user.email,
          roles: roles,
        },
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in create-staff-member function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
