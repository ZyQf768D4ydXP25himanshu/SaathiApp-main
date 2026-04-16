import { Link, useNavigate } from "react-router-dom";
import { Shield, Calendar, MapPin, Briefcase, LogOut, Award, Star, Phone, CreditCard, Scan, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getTrustLevel } from "@/lib/utils";
import { TRUST_SCORE_BREAKDOWN } from "@/constants";
import TrustScoreRing from "@/components/features/TrustScoreRing";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 mb-4">Please sign in to view your profile</p>
          <Link to="/login" className="btn-saffron">Sign In</Link>
        </div>
      </div>
    );
  }

  const trustLevel = getTrustLevel(user.trust_score);

  const scoreItems = [
    { label: "Base Account", score: TRUST_SCORE_BREAKDOWN.base, achieved: true },
    { label: "Email Confirmed", score: TRUST_SCORE_BREAKDOWN.email, achieved: true },
    { label: "Phone Verified", score: TRUST_SCORE_BREAKDOWN.phone, achieved: user.phone_verified },
    { label: "Aadhaar Verified", score: TRUST_SCORE_BREAKDOWN.aadhaar, achieved: user.aadhaar_verified },
    { label: "PAN Verified", score: TRUST_SCORE_BREAKDOWN.pan, achieved: user.pan_verified },
    { label: "Face Verified", score: TRUST_SCORE_BREAKDOWN.face, achieved: user.face_verified },
    { label: "Active Member (5+ events)", score: TRUST_SCORE_BREAKDOWN.activity, achieved: user.events_attended >= 5 },
  ];

  const verifications = [
    { key: "email", icon: Mail, label: "Email", verified: true },
    { key: "phone", icon: Phone, label: "Phone OTP", verified: user.phone_verified },
    { key: "aadhaar", icon: Shield, label: "Aadhaar", verified: user.aadhaar_verified },
    { key: "pan", icon: CreditCard, label: "PAN Card", verified: user.pan_verified },
    { key: "face", icon: Scan, label: "Face ID", verified: user.face_verified },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="glass-card p-6 sm:p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-saffron-500/5 blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-saffron-400/30 bg-saffron-500/20 flex items-center justify-center">
                <span className="font-display text-4xl font-bold text-saffron-400">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
              </div>
              <div
                className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-bold border"
                style={{
                  background: trustLevel.bgColor,
                  color: trustLevel.color,
                  borderColor: `${trustLevel.color}40`,
                }}
              >
                {trustLevel.label}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-1">{user.username}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-white/50">
                {user.profession && <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{user.profession}</span>}
                {user.city && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{user.city}</span>}
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{user.email}</span>
              </div>
            </div>

            {/* Trust Ring */}
            <div className="flex flex-col items-center gap-1">
              <TrustScoreRing score={user.trust_score} size={80} strokeWidth={7} showLabel />
              <span className="text-xs text-white/40 font-medium">Trust Score</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/8">
            {[
              { val: user.events_attended, label: "Events Attended" },
              { val: user.events_hosted, label: "Events Hosted" },
              { val: verifications.filter((v) => v.verified).length, label: "Verifications" },
            ].map(({ val, label }) => (
              <div key={label} className="text-center">
                <div className="font-display text-2xl font-bold text-white">{val}</div>
                <div className="text-xs text-white/40">{label}</div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <Link to="/verify" className="btn-saffron text-sm px-4 py-2">
              <Shield className="w-4 h-4" /> Boost Trust Score
            </Link>
            <button
              onClick={handleLogout}
              className="btn-ghost text-sm px-4 py-2 text-red-400 border-red-500/20 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trust Score Breakdown */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Award className="w-5 h-5 text-saffron-400" />
              <h2 className="font-display text-lg font-bold text-white">Trust Score Breakdown</h2>
            </div>
            <div className="space-y-2.5">
              {scoreItems.map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.achieved ? "bg-emerald-400" : "bg-white/20"}`} />
                    <span className={`text-sm ${item.achieved ? "text-white" : "text-white/40"}`}>{item.label}</span>
                  </div>
                  <span className={`text-sm font-semibold ${item.achieved ? "text-saffron-400" : "text-white/20"}`}>
                    +{item.score}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between py-2 pt-3 border-t border-white/15">
                <span className="font-semibold text-white">Total Score</span>
                <span className="font-display text-xl font-bold text-saffron-400">{user.trust_score}/100</span>
              </div>
            </div>
            {user.trust_score < 100 && (
              <Link to="/verify" className="btn-saffron w-full mt-4 text-sm">
                Complete Verification
              </Link>
            )}
          </div>

          {/* Verification Status */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Shield className="w-5 h-5 text-saffron-400" />
              <h2 className="font-display text-lg font-bold text-white">Verification Status</h2>
            </div>
            <div className="space-y-2">
              {verifications.map(({ key, icon: Icon, label, verified }) => (
                <div
                  key={key}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                    verified ? "border-emerald-500/30 bg-emerald-500/5" : "border-white/10 bg-white/3"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${verified ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/30"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`text-sm font-semibold ${verified ? "text-white" : "text-white/60"}`}>{label}</div>
                      <div className="text-xs text-white/30">{verified ? "Verified" : "Pending"}</div>
                    </div>
                  </div>
                  {verified ? (
                    <Star className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Link to="/verify" className="text-xs text-saffron-400 hover:text-saffron-300 font-semibold">Verify →</Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
