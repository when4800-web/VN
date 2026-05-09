import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── Velor Nuit Design Tokens ─────────────────────────────
      colors: {
        // Backgrounds
        "vn-bg": "#0A0A0F",
        "vn-surface": "#131318",
        "vn-surface-2": "#1C1C24",
        "vn-border": "#2A2A35",
        // Accents
        "vn-gold": "#C5A96A",
        "vn-gold-light": "#D4BF8A",
        "vn-gold-dark": "#9E8045",
        "vn-teal": "#7B9EAD",
        "vn-teal-light": "#9BB4C1",
        // Text
        "vn-text": "#F0EDE8",
        "vn-text-muted": "#8A8790",
        "vn-text-dim": "#4A4855",
        // Status
        "vn-danger": "#E05C5C",
        "vn-success": "#4CAF82",
        "vn-warning": "#E5A855",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "Menlo", "monospace"],
      },
      borderRadius: {
        "vn-sm": "6px",
        "vn-md": "12px",
        "vn-lg": "20px",
        "vn-xl": "28px",
      },
      boxShadow: {
        "vn-glow-gold": "0 0 30px rgba(197, 169, 106, 0.2)",
        "vn-glow-teal": "0 0 30px rgba(123, 158, 173, 0.2)",
        "vn-card": "0 4px 24px rgba(0,0,0,0.4)",
        "vn-card-hover": "0 8px 40px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "vn-gradient-gold": "linear-gradient(135deg, #C5A96A 0%, #9E8045 100%)",
        "vn-gradient-dark": "linear-gradient(180deg, #0A0A0F 0%, #131318 100%)",
        "vn-gradient-card":
          "linear-gradient(180deg, transparent 0%, rgba(10,10,15,0.9) 100%)",
        "vn-gradient-hero":
          "radial-gradient(ellipse at 50% 0%, rgba(197,169,106,0.08) 0%, transparent 70%)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease forwards",
        "fade-up": "fadeUp 0.6s ease forwards",
        "fade-down": "fadeDown 0.4s ease forwards",
        "slide-in-right": "slideInRight 0.4s ease forwards",
        "pulse-gold": "pulseGold 2s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeDown: {
          from: { opacity: "0", transform: "translateY(-10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          from: { opacity: "0", transform: "translateX(20px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        pulseGold: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(197,169,106,0.1)" },
          "50%": { boxShadow: "0 0 40px rgba(197,169,106,0.3)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      transitionDuration: {
        "vn": "300ms",
      },
      backdropBlur: {
        "vn": "12px",
      },
    },
  },
  plugins: [],
};

export default config;
