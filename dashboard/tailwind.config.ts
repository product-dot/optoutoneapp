import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-lexend)", "Lexend", "system-ui", "sans-serif"],
        heading: ["var(--font-geologica)", "Geologica", "system-ui", "sans-serif"],
      },
      colors: {
        oo: {
          slate: "#242424",
          /** Highlight / page tint */
          canvas: "#fcf2fb",
          /** Warm section bands */
          warm: "#f9f7f0",
          /** Primary CTA / accent pink */
          accent: "#ffc2ff",
          /** Inline links on light backgrounds */
          blue: "#2563eb",
        },
        /*
         * Legacy primary (blue) — restore:
         * primary: { 50: "#eff6ff", ... 900: "#1e3a8a" }
         */
        primary: {
          50: "#FFFFFF",
          100: "#FFFFFF",
          200: "#FFFFFF",
          300: "#FFFFFF",
          400: "#FFFFFF",
          500: "#000000",
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },
        /*
         * Legacy silver — restore:
         * silver: { 50: "#f8f9fa", ... 800: "#212529" }
         */
        silver: {
          50: "#FFFFFF",
          100: "#FFFFFF",
          200: "#FFFFFF",
          300: "#FFFFFF",
          400: "#FFFFFF",
          500: "#000000",
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },
        /*
         * Legacy turquoise (cyan accent) — restore:
         * turquoise: { 50: "#ecfeff", ... 900: "#164e63" }
         * Now: dark neutrals for buttons / accents (reads as black-on-white UI).
         */
        turquoise: {
          50: "#FFFFFF",
          100: "#FFFFFF",
          200: "#FFFFFF",
          300: "#FFFFFF",
          400: "#FFFFFF",
          500: "#000000",
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },
        /* Map Tailwind `blue-*` usages in components to neutrals (was literal blue). */
        blue: {
          50: "#FFFFFF",
          100: "#FFFFFF",
          200: "#FFFFFF",
          300: "#FFFFFF",
          400: "#FFFFFF",
          500: "#000000",
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
