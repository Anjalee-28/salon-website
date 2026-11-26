/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                gold: "#c9a96e",
                "gold-light": "#e3cb9a",
                ink: "#0d0907",
                cocoa: "#1a120d",
            },
            fontFamily: {
                serif: ['"Cormorant Garamond"', "serif"],
                sans: ["Montserrat", "sans-serif"],
            },
        },
    },
    plugins: [],
};