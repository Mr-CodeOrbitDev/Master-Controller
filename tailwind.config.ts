import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors: {
        paper: "#EDF0F7",
        ink: "#1B2140",
        brand: "#3A3FD6",
        gold: "#F0A12E",
        line: "#D5DBEA",
        ok: "#1F9D6B",
        bad: "#D64545",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "system-ui", "sans-serif"],
        body: ['"Figtree Variable"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
