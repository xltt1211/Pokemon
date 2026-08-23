import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#20242e",
        muted: "#6b7280",
        line: "#e3e7ef",
        canvas: "#f3f5f9",
        brand: "#2563eb",
      },
    },
  },
  plugins: [],
};

export default config;
