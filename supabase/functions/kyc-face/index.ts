import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { face_descriptor, action } = await req.json();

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

    if (action === "register_face") {
      if (!face_descriptor || !Array.isArray(face_descriptor)) {
        return new Response(JSON.stringify({ error: "Valid face descriptor required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Store face descriptor
      await supabase.from("kyc_verifications").insert({
        user_id: user.id,
        type: "face",
        status: "verified",
        verified_at: new Date().toISOString(),
      });

      // Update user trust score
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("trust_score, face_verified")
        .eq("id", user.id)
        .single();

      let newScore = profile?.trust_score || 20;
      if (!profile?.face_verified) newScore += 10;

      await supabase.from("user_profiles").update({
        face_verified: true,
        face_descriptor,
        trust_score: newScore,
      }).eq("id", user.id);

      return new Response(JSON.stringify({ success: true, message: "Face registered successfully" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("kyc-face error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
