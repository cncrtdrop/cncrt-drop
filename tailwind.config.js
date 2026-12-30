/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F4F1EA",
        ink: "#141413",
        kraft: "#B99468",
        concrete: "#2B2B29",
        lilac: "#B79AE8",
        line: "#D9D4C8",
        muted: "#6B675D",
        body: "#3D3A33",
      },
      fontFamily: {
        ui: ['"Inter Tight"', "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', "serif"],
        label: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        stencil: ['"Saira Stencil One"', "Impact", "sans-serif"],
      },
    },
  },
  plugins: [],
};
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
