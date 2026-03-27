import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: "#0f0f0f",
          900: "#1a1a1a",
          850: "#141414",
          800: "#1f1f1f",
          700: "#2a2a2a",
          600: "#333333",
          500: "#4a4a4a",
        },
        acid: {
          50: "#f0ffea",
          100: "#dcffcd",
          200: "#b8ff99",
          300: "#8cff5f",
          400: "#50ff17",
          500: "#00ff41",
          600: "#00cc33",
          700: "#009924",
          800: "#006619",
          900: "#004410",
        },
        electric: {
          50: "#e0f7ff",
          100: "#b3ebff",
          200: "#80dcff",
          300: "#4dccff",
          400: "#1abbff",
          500: "#0080ff",
          600: "#0066cc",
          700: "#004d99",
          800: "#003366",
          900: "#001a33",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "serif"],
        mono: ["Space Mono", "monospace"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["5rem", { lineHeight: "1.1" }],
        "display-lg": ["3.5rem", { lineHeight: "1.2" }],
        "display-md": ["2.5rem", { lineHeight: "1.2" }],
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glow: "0 0 20px rgba(0, 255, 65, 0.3)",
        "glow-lg": "0 0 40px rgba(0, 255, 65, 0.5)",
        "glow-blue": "0 0 20px rgba(0, 128, 255, 0.3)",
      },
    },
  },
  plugins: [],
} satisfies Config;
