import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Unauthorized");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !userData.user) throw new Error("Unauthorized");

    const { data: roleData } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin_master");

    if (!roleData || roleData.length === 0) {
      throw new Error("Forbidden: admin_master role required");
    }

    // Fetch all auth users
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;

    // Fetch profiles and roles
    const { data: profiles } = await supabaseAdmin.from("profiles").select("*");
    const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role");

    // Query Stripe for subscription data
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    let stripeCustomers: Map<string, any> = new Map();

    if (stripeKey) {
      const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
      try {
        const activeSubs = await stripe.subscriptions.list({ status: "active", limit: 100 });
        const trialingSubs = await stripe.subscriptions.list({ status: "trialing", limit: 100 });
        const allSubs = [...activeSubs.data, ...trialingSubs.data];

        for (const sub of allSubs) {
          const customer = await stripe.customers.retrieve(sub.customer as string);
          if ("email" in customer && customer.email) {
            stripeCustomers.set(customer.email.toLowerCase(), {
              status: sub.status,
              current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
            });
          }
        }
      } catch (e) {
        console.error("[LIST-USERS] Stripe error:", e);
      }
    }

    const now = new Date();

    const merged = (users || []).map((u) => {
      const profile = (profiles || []).find((p: any) => p.id === u.id);
      const userRoles = (roles || []).filter((r: any) => r.user_id === u.id).map((r: any) => r.role);

      // Use trial_ends_at from profile if available, otherwise calculate
      const trialEndsAt = profile?.trial_ends_at
        ? new Date(profile.trial_ends_at)
        : new Date(new Date(u.created_at).getTime() + 7 * 24 * 60 * 60 * 1000);

      const trialActive = now < trialEndsAt;
      const trialDaysLeft = trialActive ? Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      const stripeInfo = stripeCustomers.get((u.email || "").toLowerCase());

      return {
        id: u.id,
        email: u.email || "",
        full_name: profile?.full_name || "",
        phone: profile?.phone || "",
        whatsapp: profile?.whatsapp || "",
        store_name: profile?.store_name || "",
        city: profile?.city || "",
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at || null,
        roles: userRoles,
        trial_ends_at: trialEndsAt.toISOString(),
        trial_active: trialActive,
        trial_days_left: trialDaysLeft,
        subscription_status: stripeInfo ? stripeInfo.status : null,
        subscription_end: stripeInfo ? stripeInfo.current_period_end : null,
      };
    });

    return new Response(JSON.stringify(merged), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: error instanceof Error && msg.includes("Forbidden") ? 403 : 500,
    });
  }
});
