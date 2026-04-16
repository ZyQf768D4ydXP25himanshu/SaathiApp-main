import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { phone, otp, purpose = "phone" } = await req.json();

    if (!phone || !otp) {
      return new Response(JSON.stringify({ error: "Phone and OTP are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cleanPhone = phone.replace(/\D/g, "").replace(/^91/, "");

    // Hash incoming OTP
    const encoder = new TextEncoder();
    const data = encoder.encode(otp + Deno.env.get("SUPABASE_JWT_SECRET"));
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const otpHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find latest unverified OTP for this phone
    const { data: record, error } = await supabase
      .from("otp_verifications")
      .select("*")
      .eq("phone", cleanPhone)
      .eq("purpose", purpose)
      .eq("verified", false)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !record) {
      return new Response(JSON.stringify({ error: "OTP expired or not found. Please request a new one." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check attempts
    if (record.attempts >= 3) {
      return new Response(JSON.stringify({ error: "Too many failed attempts. Request a new OTP." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (record.otp_hash !== otpHash) {
      // Increment attempts
      await supabase
        .from("otp_verifications")
        .update({ attempts: record.attempts + 1 })
        .eq("id", record.id);

      return new Response(JSON.stringify({ error: `Invalid OTP. ${2 - record.attempts} attempts left.` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mark OTP as verified
    await supabase.from("otp_verifications").update({ verified: true }).eq("id", record.id);

    // Get auth user and update phone_verified on profile
    const authHeader = req.headers.get("Authorization");
    if (authHeader && purpose === "phone") {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        // Calculate new trust score
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        let newScore = profile?.trust_score || 20;
        if (!profile?.phone_verified) newScore += 15;

        await supabase.from("user_profiles").update({
          phone: cleanPhone,
          phone_verified: true,
          trust_score: newScore,
        }).eq("id", user.id);
      }
    }

    return new Response(JSON.stringify({ success: true, message: "OTP verified successfully" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("verify-otp error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
