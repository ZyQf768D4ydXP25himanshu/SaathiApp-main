import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Shield, Phone, CreditCard, Scan, CheckCircle,
  ArrowRight, Lock, ChevronRight, X, Loader2, RefreshCw
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";
import TrustScoreRing from "@/components/features/TrustScoreRing";
import FaceVerification from "@/components/features/FaceVerification";
import verificationImg from "@/assets/verification-hero.jpg";

type VerifStep = "phone" | "aadhaar" | "pan" | "face";

interface StepConfig {
  key: VerifStep;
  icon: typeof Shield;
  label: string;
  desc: string;
  points: number;
  color: string;
  bgColor: string;
}

const STEPS: StepConfig[] = [
  { key: "phone", icon: Phone, label: "Phone Verification", desc: "Real OTP sent to your mobile via SMS", points: 15, color: "text-blue-400", bgColor: "bg-blue-500/20" },
  { key: "aadhaar", icon: Shield, label: "Aadhaar Verification", desc: "OTP sent to Aadhaar-linked mobile via UIDAI", points: 25, color: "text-saffron-400", bgColor: "bg-saffron-500/20" },
  { key: "pan", icon: CreditCard, label: "PAN Card Verification", desc: "Instant PAN validation via NSDL gateway", points: 10, color: "text-purple-400", bgColor: "bg-purple-500/20" },
  { key: "face", icon: Scan, label: "Face Verification", desc: "Camera-based biometric face detection", points: 10, color: "text-emerald-400", bgColor: "bg-emerald-500/20" },
];

// ─── Phone Verification Modal ────────────────────────────────────────────────
function PhoneVerifyModal({ onClose, onSuccess, getToken }: {
  onClose: () => void;
  onSuccess: () => void;
  getToken: () => Promise<string | null>;
}) {
  const [phase, setPhase] = useState<"input" | "otp" | "success">("input");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { clearInterval(timer); return 0; } return c - 1; });
    }, 1000);
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);

    const token = await getToken();
    const { data, error } = await supabase.functions.invoke("send-otp", {
      body: { phone, purpose: "phone" },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    setLoading(false);

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      return;
    }

    toast.success("OTP sent to your mobile!");
    setPhase("otp");
    startCountdown();
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setLoading(true);

    const token = await getToken();
    const { error } = await supabase.functions.invoke("verify-otp", {
      body: { phone, otp, purpose: "phone" },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    setLoading(false);

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      return;
    }

    setPhase("success");
    setTimeout(() => { onSuccess(); onClose(); }, 1500);
  };

  return (
    <VerifyModalWrapper onClose={onClose} title="Phone Verification" desc="OTP sent via Fast2SMS" icon={Phone} iconClass="text-blue-400" iconBg="bg-blue-500/20">
      {phase === "success" ? (
        <SuccessView points={15} label="Phone Verification" />
      ) : phase === "input" ? (
        <form onSubmit={handleSendOTP} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Mobile Number</label>
            <input
              type="tel"
              className="input-dark"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <p className="text-xs text-white/30 mt-1">Indian mobile number (10 digits)</p>
          </div>
          <SecurityNote text="Your number is only used to send OTP and is encrypted at rest." />
          <button type="submit" disabled={loading} className="btn-saffron w-full disabled:opacity-50">
            {loading ? <LoadingSpinner label="Sending OTP..." /> : <><Phone className="w-4 h-4" /> Send OTP</>}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Enter 6-digit OTP</label>
            <input
              type="text"
              className="input-dark text-center text-2xl tracking-widest font-bold"
              placeholder="••••••"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              required
            />
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-white/30">OTP sent to {phone}</p>
              {countdown > 0 ? (
                <p className="text-xs text-white/30">Resend in {countdown}s</p>
              ) : (
                <button type="button" onClick={() => setPhase("input")} className="text-xs text-saffron-400 hover:underline flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" /> Resend
                </button>
              )}
            </div>
          </div>
          <button type="submit" disabled={loading || otp.length !== 6} className="btn-saffron w-full disabled:opacity-50">
            {loading ? <LoadingSpinner label="Verifying..." /> : "Verify OTP"}
          </button>
        </form>
      )}
    </VerifyModalWrapper>
  );
}

// ─── Aadhaar Verification Modal ──────────────────────────────────────────────
function AadhaarVerifyModal({ onClose, onSuccess, getToken }: {
  onClose: () => void;
  onSuccess: () => void;
  getToken: () => Promise<string | null>;
}) {
  const [phase, setPhase] = useState<"input" | "otp" | "success">("input");
  const [aadhaar, setAadhaar] = useState("");
  const [otp, setOtp] = useState("");
  const [requestId, setRequestId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerateOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = aadhaar.replace(/\s/g, "");
    if (clean.length !== 12) { toast.error("Enter valid 12-digit Aadhaar number"); return; }
    setLoading(true);

    const token = await getToken();
    const { data, error } = await supabase.functions.invoke("kyc-aadhaar", {
      body: { aadhaar_number: clean, action: "generate_otp" },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    setLoading(false);

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      return;
    }

    setRequestId(data.request_id);
    toast.success("OTP sent to your Aadhaar-linked mobile!");
    setPhase("otp");
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setLoading(true);

    const token = await getToken();
    const { error } = await supabase.functions.invoke("kyc-aadhaar", {
      body: { action: "verify_otp", otp, request_id: requestId },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    setLoading(false);

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      return;
    }

    setPhase("success");
    setTimeout(() => { onSuccess(); onClose(); }, 1500);
  };

  const formatAadhaar = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  return (
    <VerifyModalWrapper onClose={onClose} title="Aadhaar Verification" desc="UIDAI-backed identity verification" icon={Shield} iconClass="text-saffron-400" iconBg="bg-saffron-500/20">
      {phase === "success" ? (
        <SuccessView points={25} label="Aadhaar Verification" />
      ) : phase === "input" ? (
        <form onSubmit={handleGenerateOTP} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Aadhaar Number</label>
            <input
              type="text"
              className="input-dark text-center tracking-widest font-mono"
              placeholder="1234 5678 9012"
              value={aadhaar}
              onChange={(e) => setAadhaar(formatAadhaar(e.target.value))}
              maxLength={14}
              required
            />
          </div>
          <SecurityNote text="Your Aadhaar number is sent securely to UIDAI. It is never stored on our servers." />
          <button type="submit" disabled={loading} className="btn-saffron w-full disabled:opacity-50">
            {loading ? <LoadingSpinner label="Initiating..." /> : <><Shield className="w-4 h-4" /> Get OTP on Aadhaar Mobile</>}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Enter OTP from Aadhaar-linked mobile</label>
            <input
              type="text"
              className="input-dark text-center text-2xl tracking-widest font-bold"
              placeholder="••••••"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              required
            />
            <p className="text-xs text-white/30 mt-1.5">OTP sent to mobile linked with Aadhaar XXXX {aadhaar.slice(-4)}</p>
          </div>
          <button type="submit" disabled={loading || otp.length !== 6} className="btn-saffron w-full disabled:opacity-50">
            {loading ? <LoadingSpinner label="Verifying..." /> : "Verify Aadhaar"}
          </button>
          <button type="button" onClick={() => setPhase("input")} className="text-xs text-white/40 hover:text-white text-center">
            ← Change Aadhaar number
          </button>
        </form>
      )}
    </VerifyModalWrapper>
  );
}

// ─── PAN Verification Modal ──────────────────────────────────────────────────
function PANVerifyModal({ onClose, onSuccess, getToken }: {
  onClose: () => void;
  onSuccess: () => void;
  getToken: () => Promise<string | null>;
}) {
  const [phase, setPhase] = useState<"input" | "success">("input");
  const [pan, setPan] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(pan.toUpperCase())) {
      toast.error("Invalid PAN format. Must be like: ABCDE1234F");
      return;
    }
    setLoading(true);

    const token = await getToken();
    const { data, error } = await supabase.functions.invoke("kyc-pan", {
      body: { pan_number: pan.toUpperCase(), action: "verify_pan" },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    setLoading(false);

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      return;
    }

    if (data.name) toast.success(`PAN verified for: ${data.name}`);
    setPhase("success");
    setTimeout(() => { onSuccess(); onClose(); }, 1500);
  };

  return (
    <VerifyModalWrapper onClose={onClose} title="PAN Verification" desc="Instant NSDL-backed PAN validation" icon={CreditCard} iconClass="text-purple-400" iconBg="bg-purple-500/20">
      {phase === "success" ? (
        <SuccessView points={10} label="PAN Verification" />
      ) : (
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">PAN Number</label>
            <input
              type="text"
              className="input-dark uppercase tracking-widest font-mono"
              placeholder="ABCDE1234F"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
              maxLength={10}
              required
            />
            <p className="text-xs text-white/30 mt-1">Format: 5 letters + 4 digits + 1 letter</p>
          </div>
          <SecurityNote text="PAN is validated against NSDL records. It is never stored on our servers." />
          <button type="submit" disabled={loading || pan.length !== 10} className="btn-saffron w-full disabled:opacity-50">
            {loading ? <LoadingSpinner label="Verifying PAN..." /> : <><CreditCard className="w-4 h-4" /> Verify PAN</>}
          </button>
        </form>
      )}
    </VerifyModalWrapper>
  );
}

// ─── Face Verification Modal ─────────────────────────────────────────────────
function FaceVerifyModal({ onClose, onSuccess, getToken }: {
  onClose: () => void;
  onSuccess: () => void;
  getToken: () => Promise<string | null>;
}) {
  const [phase, setPhase] = useState<"camera" | "submitting" | "success">("camera");
  const [faceError, setFaceError] = useState<string | null>(null);

  const handleFaceDetected = useCallback(async (descriptor: number[]) => {
    setPhase("submitting");

    const token = await getToken();
    const { error } = await supabase.functions.invoke("kyc-face", {
      body: { face_descriptor: descriptor, action: "register_face" },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* noop */ }
      }
      toast.error(msg);
      setPhase("camera");
      return;
    }

    setPhase("success");
    setTimeout(() => { onSuccess(); onClose(); }, 1500);
  }, [getToken, onSuccess, onClose]);

  return (
    <VerifyModalWrapper onClose={onClose} title="Face Verification" desc="Biometric liveness detection" icon={Scan} iconClass="text-emerald-400" iconBg="bg-emerald-500/20">
      {phase === "success" ? (
        <SuccessView points={10} label="Face Verification" />
      ) : phase === "submitting" ? (
        <div className="text-center py-8">
          <Loader2 className="w-10 h-10 text-saffron-400 animate-spin mx-auto mb-3" />
          <p className="text-sm text-white/60">Registering your face securely...</p>
        </div>
      ) : (
        <>
          {faceError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-300 mb-3">
              {faceError}
            </div>
          )}
          <FaceVerification
            onFaceDetected={handleFaceDetected}
            onError={(msg) => setFaceError(msg)}
          />
        </>
      )}
    </VerifyModalWrapper>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────
function VerifyModalWrapper({ children, onClose, title, desc, icon: Icon, iconClass, iconBg }: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
  desc: string;
  icon: typeof Shield;
  iconClass: string;
  iconBg: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-midnight-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm glass-card p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-white/30 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center ${iconClass}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-white">{title}</h3>
            <p className="text-xs text-white/50">{desc}</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

function SecurityNote({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 text-xs text-saffron-400/80 bg-saffron-500/10 border border-saffron-500/20 p-3 rounded-lg">
      <Lock className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
      <span>{text}</span>
    </div>
  );
}

function LoadingSpinner({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2 justify-center">
      <Loader2 className="w-4 h-4 animate-spin" />
      {label}
    </span>
  );
}

function SuccessView({ points, label }: { points: number; label: string }) {
  return (
    <div className="text-center py-4">
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
        <CheckCircle className="w-7 h-7 text-emerald-400" />
      </div>
      <h3 className="font-display text-xl font-bold text-white mb-1">{label} Complete!</h3>
      <p className="text-white/50 text-sm">+{points} trust points added to your score.</p>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
type ActiveModal = { step: StepConfig } | null;

export default function Verification() {
  const { user, refreshProfile, getAccessToken } = useAuth();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 mb-4">Please sign in to verify your identity</p>
          <Link to="/login" className="btn-saffron">Sign In</Link>
        </div>
      </div>
    );
  }

  const handleSuccess = async () => {
    await refreshProfile();
    if (activeModal) {
      toast.success(`${activeModal.step.label} verified! +${activeModal.step.points} trust points!`);
    }
    setActiveModal(null);
  };

  const getVerified = (key: VerifStep) => {
    switch (key) {
      case "phone": return user.phone_verified;
      case "aadhaar": return user.aadhaar_verified;
      case "pan": return user.pan_verified;
      case "face": return user.face_verified;
    }
  };

  const allVerified = STEPS.every((s) => getVerified(s.key));
  const verifiedCount = STEPS.filter((s) => getVerified(s.key)).length;

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-8">
          <div className="lg:col-span-3">
            <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-2">Identity Verification</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">Build Your Trust Score</h1>
            <p className="text-white/50 text-base leading-relaxed mb-6">
              Complete each step to boost your Trust Score. Real OTPs, real KYC — every verification is backed by
              government-grade identity infrastructure.
            </p>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <div className="text-sm text-emerald-300">
                End-to-end encrypted · Saathi never stores Aadhaar or PAN numbers · Zero-knowledge face storage
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 flex items-center justify-center">
            <div className="relative">
              <TrustScoreRing score={user.trust_score} size={140} strokeWidth={12} showLabel />
              <div className="mt-3 text-center">
                <div className="text-sm font-semibold text-emerald-400">{verifiedCount}/{STEPS.length} verified</div>
              </div>
            </div>
          </div>
        </div>

        {allVerified && (
          <div className="glass-card p-6 mb-6 flex items-center gap-4 border-emerald-500/30">
            <CheckCircle className="w-8 h-8 text-emerald-400 flex-shrink-0" />
            <div>
              <h3 className="font-display text-lg font-bold text-white">Fully Verified! 🎉</h3>
              <p className="text-white/50 text-sm">Maximum trust score. All events unlocked.</p>
            </div>
          </div>
        )}

        {/* Verification Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const done = getVerified(step.key);
            return (
              <div
                key={step.key}
                className={`glass-card p-5 flex items-center gap-4 cursor-pointer transition-all duration-200 ${
                  done ? "border-emerald-500/30" : "hover:border-saffron-400/30 hover:bg-saffron-400/5"
                }`}
                onClick={() => !done && setActiveModal({ step })}
              >
                <div className={`w-12 h-12 rounded-xl ${step.bgColor} flex items-center justify-center flex-shrink-0 ${step.color}`}>
                  {done ? <CheckCircle className="w-6 h-6 text-emerald-400" /> : <Icon className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className={`font-semibold text-sm ${done ? "text-emerald-300" : "text-white"}`}>{step.label}</h3>
                    <span className="text-xs font-bold text-saffron-400 bg-saffron-400/10 px-1.5 py-0.5 rounded">+{step.points} pts</span>
                  </div>
                  <p className="text-xs text-white/40 mt-0.5 leading-snug">{step.desc}</p>
                </div>
                {done ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-white/30 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Why verify */}
        <div className="glass-card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <img src={verificationImg} alt="Verification" className="w-full h-48 md:h-auto object-cover opacity-80" />
            <div className="p-8 flex flex-col justify-center">
              <h3 className="font-display text-xl font-bold text-white mb-3">Why Verify?</h3>
              <ul className="space-y-3">
                {[
                  "Access exclusive high-trust events",
                  "Higher trust = more event invitations",
                  "Build credibility as an event host",
                  "Help keep the community safe & real",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-white/60">
                    <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/events" className="btn-saffron mt-6 self-start text-sm">
                Explore Events <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal?.step.key === "phone" && (
        <PhoneVerifyModal onClose={() => setActiveModal(null)} onSuccess={handleSuccess} getToken={getAccessToken} />
      )}
      {activeModal?.step.key === "aadhaar" && (
        <AadhaarVerifyModal onClose={() => setActiveModal(null)} onSuccess={handleSuccess} getToken={getAccessToken} />
      )}
      {activeModal?.step.key === "pan" && (
        <PANVerifyModal onClose={() => setActiveModal(null)} onSuccess={handleSuccess} getToken={getAccessToken} />
      )}
      {activeModal?.step.key === "face" && (
        <FaceVerifyModal onClose={() => setActiveModal(null)} onSuccess={handleSuccess} getToken={getAccessToken} />
      )}
    </div>
  );
}
