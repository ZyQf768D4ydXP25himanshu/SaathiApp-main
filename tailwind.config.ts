import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
        display: ["Syne", "sans-serif"],
      },
      colors: {
        midnight: {
          50: "#f0f0ff",
          100: "#e0e0ff",
          200: "#c7c7ff",
          300: "#a5a0ff",
          400: "#8370ff",
          500: "#6b4fff",
          600: "#5c33f5",
          700: "#4e25e0",
          800: "#4020b8",
          900: "#361e93",
          950: "#0f0a2e",
        },
        saffron: {
          50: "#fff8ed",
          100: "#ffefd4",
          200: "#ffdba8",
          300: "#ffc171",
          400: "#ff9c38",
          500: "#ff7c12",
          600: "#f06007",
          700: "#c74408",
          800: "#9e360f",
          900: "#7f2e10",
          950: "#451405",
        },
        emerald: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
          950: "#022c22",
        },
        trust: {
          low: "#ef4444",
          medium: "#f97316",
          good: "#eab308",
          high: "#22c55e",
          verified: "#10b981",
        },
      },
      backgroundImage: {
        "saathi-gradient": "linear-gradient(135deg, #0f0a2e 0%, #1a0a4e 50%, #0f1a3e 100%)",
        "saffron-gradient": "linear-gradient(135deg, #ff7c12 0%, #ff9c38 100%)",
        "hero-radial": "radial-gradient(ellipse at top, #2d1b69 0%, #0f0a2e 70%)",
        "card-glass": "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
        "trust-gradient": "linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e)",
      },
      boxShadow: {
        "glass": "0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)",
        "card-hover": "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,124,18,0.2)",
        "saffron-glow": "0 0 30px rgba(255,124,18,0.3), 0 0 60px rgba(255,124,18,0.1)",
        "trust-glow": "0 0 20px rgba(16,185,129,0.4)",
        "admin": "0 4px 24px rgba(0,0,0,0.4)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "spin-slow": "spin 8s linear infinite",
        "gradient-x": "gradient-x 4s ease infinite",
        "trust-fill": "trust-fill 1.5s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "trust-fill": {
          "0%": { strokeDashoffset: "283" },
          "100%": { strokeDashoffset: "var(--trust-offset)" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
