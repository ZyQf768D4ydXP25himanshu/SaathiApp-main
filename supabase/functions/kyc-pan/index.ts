import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { pan_number, action, otp, request_id } = await req.json();

    const signzyKey = Deno.env.get("SIGNZY_API_KEY");
    const signzyBase = Deno.env.get("SIGNZY_BASE_URL");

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

    // ACTION: verify_pan — instant PAN verification via Signzy
    if (action === "verify_pan" || !action) {
      if (!pan_number) {
        return new Response(JSON.stringify({ error: "PAN number is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const cleanPAN = pan_number.trim().toUpperCase();
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(cleanPAN)) {
        return new Response(JSON.stringify({ error: "Invalid PAN format. Use format: ABCDE1234F" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Call Signzy PAN verification
      const signzyRes = await fetch(`${signzyBase}/v3/pan`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${signzyKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ panNumber: cleanPAN }),
      });

      const signzyData = await signzyRes.json();
      console.log("Signzy PAN response:", JSON.stringify(signzyData));

      if (!signzyRes.ok || signzyData.error) {
        return new Response(JSON.stringify({
          error: `Signzy: ${signzyData.message || signzyData.error || "PAN verification failed"}`,
        }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Store KYC record
      await supabase.from("kyc_verifications").insert({
        user_id: user.id,
        type: "pan",
        masked_number: `${cleanPAN.slice(0, 2)}XXXXX${cleanPAN.slice(-2)}`,
        signzy_ref_id: signzyData.requestId || signzyData.data?.requestId,
        status: "verified",
        verified_at: new Date().toISOString(),
      });

      // Update user trust score
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("trust_score, pan_verified")
        .eq("id", user.id)
        .single();

      let newScore = profile?.trust_score || 20;
      if (!profile?.pan_verified) newScore += 10;

      await supabase.from("user_profiles").update({
        pan_verified: true,
        trust_score: newScore,
      }).eq("id", user.id);

      return new Response(JSON.stringify({
        success: true,
        message: "PAN verified successfully",
        name: signzyData.data?.name || signzyData.name,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("kyc-pan error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
