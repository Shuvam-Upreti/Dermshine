/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Medical blue — primary brand color
        primary: {
          50: "#eef8ff",
          100: "#d9efff",
          200: "#bce3ff",
          300: "#8ed2ff",
          400: "#59b8fb",
          500: "#3199f0",
          600: "#1b7bd8",
          700: "#1863b3",
          800: "#1a5390",
          900: "#1b4773",
          950: "#122b4a",
        },
        // Teal — secondary accent (healthcare / trust)
        teal: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        // Light green / mint — wellness accent
        mint: {
          50: "#f2fcf7",
          100: "#e0f9ec",
          200: "#c2f2da",
          300: "#92e5bf",
          400: "#5bd09e",
          500: "#35b683",
          600: "#25946b",
          700: "#207658",
          800: "#1e5e48",
          900: "#1a4d3c",
          950: "#0d2a22",
        },
        slate: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617",
        },
      },
      fontFamily: {
        display: ['"Sora"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 16px -4px rgba(15, 23, 42, 0.08)",
        card: "0 6px 28px -8px rgba(15, 23, 42, 0.12)",
        lift: "0 16px 40px -12px rgba(15, 23, 42, 0.18)",
        glow: "0 0 0 1px rgba(49,153,240,0.12), 0 8px 30px -6px rgba(49,153,240,0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease forwards",
        "slide-up": "slideUp 0.6s ease forwards",
        shimmer: "shimmer 1.8s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
    },
  },
  plugins: [],
};
