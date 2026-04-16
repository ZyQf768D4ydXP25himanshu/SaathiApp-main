import { Shield, Phone, CreditCard, Scan, Mail, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerificationBadgeProps {
  type: "email" | "phone" | "aadhaar" | "pan" | "face";
  verified: boolean;
  compact?: boolean;
}

const BADGE_CONFIG = {
  email: { icon: Mail, label: "Email", points: 15 },
  phone: { icon: Phone, label: "Phone OTP", points: 15 },
  aadhaar: { icon: Shield, label: "Aadhaar", points: 25 },
  pan: { icon: CreditCard, label: "PAN Card", points: 10 },
  face: { icon: Scan, label: "Face ID", points: 10 },
};

export default function VerificationBadge({ type, verified, compact = false }: VerificationBadgeProps) {
  const config = BADGE_CONFIG[type];
  const Icon = config.icon;

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
          verified
            ? "text-emerald-300 bg-emerald-500/15 border-emerald-500/30"
            : "text-white/40 bg-white/5 border-white/10"
        )}
        title={`${config.label}: ${verified ? "Verified" : "Not verified"}`}
      >
        <Icon className="w-3 h-3" />
        <span>{config.label}</span>
        {verified && <CheckCircle className="w-3 h-3" />}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-xl border transition-all duration-200",
        verified
          ? "border-emerald-500/30 bg-emerald-500/8"
          : "border-white/10 bg-white/3 hover:border-white/20"
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            verified ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/30"
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className={cn("text-sm font-semibold", verified ? "text-white" : "text-white/60")}>
            {config.label}
          </div>
          <div className="text-xs text-white/40">+{config.points} trust points</div>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {verified ? (
          <CheckCircle className="w-5 h-5 text-emerald-400" />
        ) : (
          <Clock className="w-4 h-4 text-white/30" />
        )}
      </div>
    </div>
  );
}
