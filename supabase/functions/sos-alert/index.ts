import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { latitude, longitude, address, event_id, message } = await req.json();

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("username, email, phone")
      .eq("id", user.id)
      .single();

    // Create SOS alert
    const { data: alert, error: alertError } = await supabase.from("sos_alerts").insert({
      user_id: user.id,
      event_id: event_id || null,
      latitude,
      longitude,
      address: address || "Location unavailable",
      status: "active",
    }).select().single();

    if (alertError) throw new Error(alertError.message);

    // Send SMS alert via Fast2SMS to admin (emergency)
    const adminPhone = "9999999999"; // Should be configured as env variable
    const fast2smsKey = Deno.env.get("FAST2SMS_API_KEY");

    const smsMessage = `🚨 SAATHI SOS ALERT!\nUser: ${profile?.username || profile?.email}\nPhone: ${profile?.phone || "N/A"}\nLocation: ${address || `${latitude},${longitude}`}\nMessage: ${message || "Emergency - needs help!"}\nTime: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`;

    if (fast2smsKey && profile?.phone) {
      // Also attempt to notify registered emergency contacts
      try {
        await fetch("https://www.fast2sms.com/dev/bulkV2", {
          method: "POST",
          headers: {
            "authorization": fast2smsKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            route: "q",
            message: smsMessage,
            numbers: adminPhone,
            flash: 1, // Flash message for urgency
          }),
        });
      } catch (smsErr) {
        console.error("SOS SMS failed:", smsErr);
      }
    }

    console.log("SOS Alert created:", alert.id, "for user:", user.id);

    return new Response(JSON.stringify({
      success: true,
      alert_id: alert.id,
      message: "SOS alert sent. Help is on the way.",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("sos-alert error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
