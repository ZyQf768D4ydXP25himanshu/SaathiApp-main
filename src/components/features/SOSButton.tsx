import { useState, useCallback } from "react";
import { AlertTriangle, X, MapPin, Loader2, CheckCircle, Phone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";

interface SOSButtonProps {
  eventId?: string;
}

export default function SOSButton({ eventId }: SOSButtonProps) {
  const { user, getAccessToken } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState<"confirm" | "locating" | "sending" | "sent">("confirm");
  const [holdProgress, setHoldProgress] = useState(0);
  const [message, setMessage] = useState("");
  let holdTimer: ReturnType<typeof setInterval> | null = null;

  const handleMouseDown = () => {
    if (!user) { toast.error("Sign in to use SOS"); return; }
    let progress = 0;
    holdTimer = setInterval(() => {
      progress += 10;
      setHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(holdTimer!);
        setHoldProgress(0);
        setModalOpen(true);
        setPhase("confirm");
      }
    }, 100);
  };

  const handleMouseUp = () => {
    if (holdTimer) clearInterval(holdTimer);
    if (holdProgress < 100) setHoldProgress(0);
  };

  const sendSOS = useCallback(async () => {
    setPhase("locating");

    let latitude: number | null = null;
    let longitude: number | null = null;
    let address = "Location unavailable";

    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 })
      );
      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
      address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

      // Try reverse geocode
      try {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const geoData = await geoRes.json();
        address = geoData.display_name || address;
      } catch {
        // Use coordinates if geocoding fails
      }
    } catch {
      address = "Location unavailable (GPS denied)";
    }

    setPhase("sending");

    const token = await getAccessToken();
    const { data, error } = await supabase.functions.invoke("sos-alert", {
      body: { latitude, longitude, address, event_id: eventId, message },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (error) {
      let errorMessage = error.message;
      if (error instanceof FunctionsHttpError) {
        try {
          const textContent = await error.context?.text();
          errorMessage = textContent || error.message;
        } catch { /* noop */ }
      }
      toast.error(`SOS failed: ${errorMessage}`);
      setPhase("confirm");
      return;
    }

    setPhase("sent");
    toast.success("SOS alert sent! Emergency services notified.", { duration: 8000 });
  }, [eventId, getAccessToken, message]);

  const closeModal = () => {
    setModalOpen(false);
    setPhase("confirm");
    setMessage("");
    setHoldProgress(0);
  };

  if (!user) return null;

  return (
    <>
      {/* SOS Button - fixed bottom right */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        {holdProgress > 0 && holdProgress < 100 && (
          <div className="bg-midnight-950/90 border border-red-500/30 px-3 py-1.5 rounded-full text-xs text-red-300">
            Hold for SOS... {Math.round(holdProgress)}%
          </div>
        )}
        <button
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          className="relative w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 active:bg-red-700 shadow-lg shadow-red-600/40 flex items-center justify-center transition-all duration-200 select-none"
          title="Hold for SOS"
          style={{
            boxShadow: holdProgress > 0
              ? `0 0 0 ${holdProgress / 10}px rgba(239,68,68,0.3)`
              : undefined,
          }}
        >
          {/* Progress ring */}
          {holdProgress > 0 && (
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="28" cy="28" r="25"
                fill="none"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 25}`}
                strokeDashoffset={`${2 * Math.PI * 25 * (1 - holdProgress / 100)}`}
              />
            </svg>
          )}
          <AlertTriangle className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* SOS Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-midnight-950/85 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm glass-card p-6 border-red-500/30">
            <button onClick={closeModal} className="absolute top-4 right-4 text-white/30 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            {phase === "confirm" && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">Emergency SOS</h3>
                    <p className="text-xs text-white/50">Alert will be sent to Saathi safety team</p>
                  </div>
                </div>

                <textarea
                  className="input-dark mb-4 resize-none h-20 text-sm"
                  placeholder="Brief description (optional): I need help at..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                <div className="flex items-center gap-2 text-xs text-white/50 mb-5 p-3 rounded-xl bg-white/5">
                  <MapPin className="w-3.5 h-3.5 text-saffron-400 flex-shrink-0" />
                  <span>Your GPS location will be shared with the safety team.</span>
                </div>

                <div className="flex gap-3">
                  <button onClick={closeModal} className="btn-ghost flex-1 text-sm">Cancel</button>
                  <button
                    onClick={sendSOS}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-white text-sm transition-all duration-200 bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/30"
                  >
                    <Phone className="w-4 h-4" /> Send SOS
                  </button>
                </div>
              </>
            )}

            {(phase === "locating" || phase === "sending") && (
              <div className="text-center py-6">
                <Loader2 className="w-10 h-10 text-saffron-400 animate-spin mx-auto mb-3" />
                <h3 className="font-display text-base font-bold text-white mb-1">
                  {phase === "locating" ? "Getting your location..." : "Sending SOS alert..."}
                </h3>
                <p className="text-xs text-white/40">Please wait, help is coming</p>
              </div>
            )}

            {phase === "sent" && (
              <div className="text-center py-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-1">SOS Sent!</h3>
                <p className="text-sm text-white/60 mb-4">
                  The Saathi safety team has been alerted. Stay calm and stay in a safe place.
                </p>
                <button onClick={closeModal} className="btn-saffron w-full">OK</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
