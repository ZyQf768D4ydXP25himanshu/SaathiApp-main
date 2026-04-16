import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import Razorpay from "https://esm.sh/razorpay@2.9.2";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { event_id, amount } = await req.json();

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

    // Fetch event
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("id", event_id)
      .single();

    if (eventError || !event) {
      return new Response(JSON.stringify({ error: "Event not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check user trust score
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("trust_score")
      .eq("id", user.id)
      .single();

    if ((profile?.trust_score || 0) < event.min_trust_score) {
      return new Response(JSON.stringify({
        error: `Insufficient trust score. Required: ${event.min_trust_score}, Yours: ${profile?.trust_score || 0}`,
      }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check existing booking
    const { data: existing } = await supabase
      .from("bookings")
      .select("id")
      .eq("user_id", user.id)
      .eq("event_id", event_id)
      .single();

    if (existing) {
      return new Response(JSON.stringify({ error: "You have already booked this event" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle free events
    if (event.is_free || event.price === 0) {
      const { data: booking, error: bookingError } = await supabase.from("bookings").insert({
        user_id: user.id,
        event_id,
        payment_status: "free",
        amount: 0,
      }).select().single();

      if (bookingError) throw new Error(bookingError.message);

      // Increment attendees
      await supabase.from("events").update({ attendees: event.attendees + 1 }).eq("id", event_id);

      return new Response(JSON.stringify({ success: true, booking, is_free: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Razorpay order
    const razorpay = new Razorpay({
      key_id: Deno.env.get("RAZORPAY_KEY_ID")!,
      key_secret: Deno.env.get("RAZORPAY_KEY_SECRET")!,
    });

    const amountInPaise = (amount || event.price) * 100;
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `saathi_${event_id}_${user.id.slice(0, 8)}`,
      notes: {
        event_id,
        user_id: user.id,
        event_title: event.title,
      },
    });

    console.log("Razorpay order created:", order.id);

    // Create pending booking
    await supabase.from("bookings").insert({
      user_id: user.id,
      event_id,
      razorpay_order_id: order.id,
      payment_status: "pending",
      amount: event.price,
    });

    return new Response(JSON.stringify({
      success: true,
      order_id: order.id,
      amount: amountInPaise,
      currency: "INR",
      key_id: Deno.env.get("RAZORPAY_KEY_ID"),
      event_title: event.title,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-payment error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
