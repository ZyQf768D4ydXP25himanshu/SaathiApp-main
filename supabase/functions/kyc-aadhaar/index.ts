import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { aadhaar_number, action, otp, request_id } = await req.json();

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

    // ACTION: generate_otp — initiate Aadhaar OTP via Signzy
    if (action === "generate_otp") {
      if (!aadhaar_number || aadhaar_number.replace(/\s/g, "").length !== 12) {
        return new Response(JSON.stringify({ error: "Valid 12-digit Aadhaar number required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const cleanAadhaar = aadhaar_number.replace(/\s/g, "");

      // Call Signzy Aadhaar OTP generation
      const signzyRes = await fetch(`${signzyBase}/v3/aadhaar-otp`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${signzyKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ aadhaarNumber: cleanAadhaar }),
      });

      const signzyData = await signzyRes.json();
      console.log("Signzy Aadhaar OTP response:", JSON.stringify(signzyData));

      if (!signzyRes.ok || signzyData.error) {
        return new Response(JSON.stringify({ 
          error: `Signzy: ${signzyData.message || signzyData.error || "Failed to initiate Aadhaar verification"}` 
        }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Store KYC attempt
      await supabase.from("kyc_verifications").insert({
        user_id: user.id,
        type: "aadhaar",
        masked_number: `XXXX XXXX ${cleanAadhaar.slice(-4)}`,
        signzy_ref_id: signzyData.requestId || signzyData.data?.requestId,
        status: "pending",
      });

      return new Response(JSON.stringify({
        success: true,
        request_id: signzyData.requestId || signzyData.data?.requestId,
        message: "OTP sent to Aadhaar-linked mobile number",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ACTION: verify_otp — verify OTP with Signzy
    if (action === "verify_otp") {
      if (!otp || !request_id) {
        return new Response(JSON.stringify({ error: "OTP and request_id required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const signzyRes = await fetch(`${signzyBase}/v3/aadhaar-otp/verify`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${signzyKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId: request_id, otp }),
      });

      const signzyData = await signzyRes.json();
      console.log("Signzy Aadhaar verify response:", JSON.stringify(signzyData));

      if (!signzyRes.ok || signzyData.error) {
        return new Response(JSON.stringify({
          error: `Signzy: ${signzyData.message || signzyData.error || "Invalid OTP"}`,
        }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Update KYC record
      await supabase.from("kyc_verifications")
        .update({ status: "verified", verified_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("signzy_ref_id", request_id);

      // Update user trust score
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("trust_score, aadhaar_verified")
        .eq("id", user.id)
        .single();

      let newScore = profile?.trust_score || 20;
      if (!profile?.aadhaar_verified) newScore += 25;

      await supabase.from("user_profiles").update({
        aadhaar_verified: true,
        trust_score: newScore,
      }).eq("id", user.id);

      return new Response(JSON.stringify({ success: true, message: "Aadhaar verified successfully" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("kyc-aadhaar error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
