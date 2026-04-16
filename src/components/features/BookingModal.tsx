import { useState, useCallback } from "react";
import { X, CheckCircle, Shield, Smartphone, CreditCard, AlertTriangle, Loader2, IndianRupee } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { formatPrice, formatDate } from "@/lib/utils";
import type { Event } from "@/types";
import { useAuth } from "@/context/AuthContext";
import TrustScoreRing from "@/components/features/TrustScoreRing";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingModal({ isOpen, onClose, event }: BookingModalProps) {
  const { user, getAccessToken } = useAuth();
  const [step, setStep] = useState<"review" | "success">("review");
  const [loading, setLoading] = useState(false);

  if (!isOpen || !user) return null;

  const canBook = user.trust_score >= event.minTrustScore;

  const handleProceed = useCallback(async () => {
    setLoading(true);
    const token = await getAccessToken();

    // Call create-payment edge function
    const { data, error } = await supabase.functions.invoke("create-payment", {
      body: { event_id: event.id, amount: event.price },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      setLoading(false);
      return;
    }

    // Free event — done
    if (data.is_free) {
      setLoading(false);
      setStep("success");
      return;
    }

    // Load Razorpay and open payment sheet
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error("Failed to load Razorpay. Check your internet connection.");
      setLoading(false);
      return;
    }

    const options = {
      key: data.key_id,
      amount: data.amount,
      currency: data.currency,
      name: "Saathi",
      description: data.event_title,
      order_id: data.order_id,
      image: "/logo-icon.png",
      prefill: {
        name: user.username,
        email: user.email,
        contact: user.phone || "",
      },
      theme: { color: "#ff7c12" },
      modal: { confirm_close: true },
      handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        // Verify payment on backend
        const { error: verifyError } = await supabase.functions.invoke("verify-payment", {
          body: {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            event_id: event.id,
          },
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (verifyError) {
          toast.error("Payment verification failed. Contact support.");
        } else {
          setStep("success");
          toast.success("Payment successful! Booking confirmed.");
        }
        setLoading(false);
      },
      modal_closed: () => {
        setLoading(false);
        toast.info("Payment cancelled.");
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
    setLoading(false);
  }, [event, user, getAccessToken]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-midnight-950/80 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md glass-card p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
          <X className="w-5 h-5" />
        </button>

        {step === "success" ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-2">Booking Confirmed!</h3>
            <p className="text-white/60 text-sm mb-1">You're going to</p>
            <p className="text-saffron-400 font-semibold text-base mb-4">{event.title}</p>
            <p className="text-xs text-white/40">{formatDate(event.date)} · {event.time}</p>
            <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10 text-left">
              <p className="text-xs text-white/40 mb-1">Venue</p>
              <p className="text-sm text-white">{event.venue}, {event.city}</p>
            </div>
            <button onClick={onClose} className="btn-saffron w-full mt-6">Done</button>
          </div>
        ) : (
          <>
            <h3 className="font-display text-lg font-bold text-white mb-1">Confirm Booking</h3>
            <p className="text-sm text-white/50 mb-5">{event.title}</p>

            {!canBook && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/25 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-300">Trust Score Too Low</p>
                  <p className="text-xs text-red-300/70 mt-0.5">
                    This event requires trust score {event.minTrustScore}. Yours: {user.trust_score}.
                    Complete more verifications.
                  </p>
                </div>
              </div>
            )}

            {/* Event info */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/8">
                <p className="text-xs text-white/40 mb-0.5">Date</p>
                <p className="text-sm text-white font-medium">{formatDate(event.date)}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/8">
                <p className="text-xs text-white/40 mb-0.5">Amount</p>
                <p className="text-base font-bold text-saffron-400">{formatPrice(event.price)}</p>
              </div>
            </div>

            {/* User trust score */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/8 mb-5">
              <TrustScoreRing score={user.trust_score} size={48} strokeWidth={4} showLabel />
              <div>
                <p className="text-sm font-semibold text-white">{user.username}</p>
                <p className="text-xs text-white/50">Trust score: {user.trust_score}/100</p>
                {canBook && <p className="text-xs text-emerald-400 mt-0.5">✓ Eligible for this event</p>}
              </div>
            </div>

            {/* Payment method info */}
            {!event.isFree && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/8 mb-5">
                <p className="text-xs text-white/40 mb-2">Payment via Razorpay</p>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5 text-xs text-white/60">
                    <Smartphone className="w-3.5 h-3.5 text-blue-400" /> UPI
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-white/60">
                    <CreditCard className="w-3.5 h-3.5 text-purple-400" /> Cards
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-white/60">
                    <IndianRupee className="w-3.5 h-3.5 text-green-400" /> Net Banking
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs text-white/40 mb-4">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% secure payments via Razorpay</span>
            </div>

            <button
              onClick={handleProceed}
              disabled={!canBook || loading}
              className="btn-saffron w-full disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {event.isFree ? "Confirming..." : "Opening payment..."}
                </span>
              ) : event.isFree ? "Confirm Free Booking" : `Pay ${formatPrice(event.price)} →`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
