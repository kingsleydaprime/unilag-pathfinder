import type { Config } from "tailwindcss";

export default {
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // The whole colour scheme. Change it here and the app follows.
        // themeColor in src/app/layout.tsx should match "land".
        land: "#eef4ef", // map background
        road: { DEFAULT: "#b7c7ca", main: "#8fa6ab" },
        wave: "#3aaed3", // Dijkstra searching
        danfo: "#ffc20e", // the route and the main action
        lagoon: "#08708f", // start marker, distance and focus rings
        ink: "#0c2b38", // text
        quiet: "#48636e", // secondary text
        sheet: "#ffffff",
        mist: "#e3eff3", // fields and quiet buttons
      },
      fontFamily: { sans: ["var(--font-outfit)", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
