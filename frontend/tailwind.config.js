/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#F1F4F8",
          100: "#DFE7F0",
          200: "#B9C9DC",
          300: "#8AA4C1",
          400: "#5A7C9F",
          500: "#3B5F84",
          600: "#294765",
          700: "#1B3350",
          800: "#10223A",
          900: "#0A1728",
          950: "#06101C",
        },
        cream: "#FBF7EF",
        sand: "#F5EDE0",
        beige: "#EFE4D3",
        gold: {
          50: "#FDF8EA",
          100: "#FAEDC8",
          200: "#F5DCA0",
          300: "#EFC76D",
          400: "#E9B44C",
          500: "#D99F32",
          600: "#BE8321",
          700: "#99651B",
        },
        sky: "#DCEAF2",
        ink: "#0D1B2A",
        clay: "#B87333",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["'Plus Jakarta Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
        script: ["Caveat", "cursive"],
      },
      boxShadow: {
        soft: "0 18px 50px -24px rgba(10, 23, 40, 0.35)",
        card: "0 10px 40px -18px rgba(10, 23, 40, 0.22)",
        lift: "0 30px 60px -30px rgba(10, 23, 40, 0.45)",
        glow: "0 0 0 1px rgba(233,180,76,0.25), 0 20px 50px -20px rgba(233,180,76,0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      spacing: {
        4.5: "1.125rem",
        13: "3.25rem",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        drift: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
          "50%": { transform: "translate(6px, -8px) rotate(6deg)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both",
        fadeIn: "fadeIn 0.5s ease-out both",
        float: "float 6s ease-in-out infinite",
        drift: "drift 9s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};
