import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: "#7BA393",
        peach: "#F4C2A6",
        serene: "#A8B8D0",
        sun: "#F9DE9C",
        cashmere: "#FDFBF7",
        ink: "#1F1F1F",
      },
      fontFamily: {
        heading: ["Quicksand", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
      },
      spacing: {
        "token-xs": "4px",
        "token-sm": "8px",
        "token-md": "16px",
        "token-lg": "24px",
        "token-xl": "32px",
      },
      boxShadow: {
        soft: "0 1px 2px 0 rgba(31, 31, 31, 0.04), 0 4px 16px -4px rgba(31, 31, 31, 0.06)",
        lift: "0 4px 12px -2px rgba(31, 31, 31, 0.08), 0 12px 32px -8px rgba(31, 31, 31, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
