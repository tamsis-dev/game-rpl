import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        "avatar-hop": {
          "0%, 100%": { transform: "translateY(0px)" },
          "40%": { transform: "translateY(-14px)" },
          "60%": { transform: "translateY(-10px)" },
        },
        "avatar-wave": {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-10deg)" },
          "50%": { transform: "rotate(10deg)" },
          "75%": { transform: "rotate(-8deg)" },
        },
        "avatar-pop": {
          "0%": { transform: "scale(0.4)", opacity: "0" },
          "70%": { transform: "scale(1.12)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "float-idle": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-3px)" },
        },
      },
      animation: {
        "avatar-hop": "avatar-hop 0.65s ease-in-out 2",
        "avatar-wave": "avatar-wave 0.55s ease-in-out 2",
        "avatar-pop": "avatar-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "float-idle": "float-idle 2.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
