import { useState } from "react";
import { X, CheckCircle, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CITIES } from "@/constants";
import { toast } from "sonner";

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  city?: string;
}

export default function WaitlistModal({ isOpen, onClose, city }: WaitlistModalProps) {
  const [form, setForm] = useState({ name: "", email: "", city: city || "", phone: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("waitlist").insert({
      name: form.name,
      email: form.email,
      city: form.city,
      phone: form.phone || null,
    });

    setLoading(false);

    if (error) {
      if (error.code === "23505") {
        toast.info("You're already on the waitlist!");
        setSubmitted(true);
      } else {
        toast.error("Failed to join waitlist. Please try again.");
      }
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-midnight-950/80 backdrop-blur-sm" />
      <div className="relative w-full max-w-md glass-card p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-2">You're on the list!</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              We'll notify you as soon as Saathi launches in <strong className="text-saffron-400">{form.city || "your city"}</strong>. Stay tuned!
            </p>
            <button onClick={onClose} className="btn-saffron w-full mt-6">Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-saffron-500/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-saffron-400" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">Join the Waitlist</h3>
                <p className="text-xs text-white/50">Be first when Saathi comes to your city</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Full Name</label>
                <input type="text" className="input-dark" placeholder="Priya Sharma" value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
                <input type="email" className="input-dark" placeholder="you@example.com" value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Mobile Number (optional)</label>
                <input type="tel" className="input-dark" placeholder="+91 98765 43210" value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Your City</label>
                <select className="input-dark" value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} required>
                  <option value="">Select city...</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c} className="bg-midnight-900">{c}</option>
                  ))}
                  <option value="other" className="bg-midnight-900">Other city</option>
                </select>
              </div>
              <button type="submit" disabled={loading} className="btn-saffron w-full mt-2 disabled:opacity-50">
                {loading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" /> Joining...
                  </span>
                ) : "Join Waitlist"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
