/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Paleta de cores customizada para a identidade visual Therapy
      colors: {
        therapy: {
          50: "#f0f7f4",
          100: "#d9ede5",
          200: "#b3dbcb",
          300: "#7dc2a8",
          400: "#4da485",
          500: "#2d8a6a", // Verde principal — transmite saúde e calma
          600: "#227055",
          700: "#1c5a44",
          800: "#174737",
          900: "#133b2e",
        },
        sand: {
          50: "#fdfaf5",
          100: "#f7f0e4",
          200: "#ede0c8",
          300: "#dfc9a3",
          400: "#ccad78",
          500: "#b8945a",
        },
      },
      fontFamily: {
        // Fonte principal: serifada para acolhimento e profissionalismo
        serif: ['"Lora"', '"Georgia"', "serif"],
        // Fonte secundária: sans-serif limpa para UI
        sans: ['"Inter"', '"Helvetica Neue"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.5s ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
