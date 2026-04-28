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
    },
  },
  plugins: [],
};

export default config;
