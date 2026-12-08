/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#132A46",
        navyDeep: "#0D1F36",
        navyLight: "#1E3A5F",
        accent: "#2E5C8A",
        posBg: "#F4F6F9",
        posGreen: "#1C9A6C",
        posGreenSoft: "#E4F6EE",
        posRed: "#E1454C",
        posRedSoft: "#FCE7E8",
        posYellow: "#E3A008",
        posYellowSoft: "#FEF3D6",
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.1rem",
      },
    },
  },
  plugins: [],
};
