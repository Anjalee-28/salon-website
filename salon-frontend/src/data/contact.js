export const contact = {
    // 👉 CHANGE: phone number shown on the page (display text)
    phone: "+94 77 123 4567",
    // 👉 CHANGE: same number for the "Call" button (no spaces)
    phoneLink: "+94771234567",
    // NOTE: the WhatsApp number is set in site.js -> whatsapp

    // 👉 CHANGE: client's email
    email: "hello@salonname.lk",

    // 👉 CHANGE: address, one line per item
    address: ["No. 123, Galle Road", "Dehiwala-Mount Lavinia", "Sri Lanka"],

    // 👉 CHANGE: what Google Maps should search for.
    // Best: salon name + town, as it appears on Google Maps. Example: "Salon Sanrooka Dehiwala"
    mapQuery: "Dehiwala-Mount Lavinia, Sri Lanka",

    // 👉 CHANGE: opening hours (Monday first). 24-hour format.
    // For a closed day use: { day: "Sunday", closed: true }
    hours: [
        { day: "Monday", open: "09:00", close: "19:00" },
        { day: "Tuesday", open: "09:00", close: "19:00" },
        { day: "Wednesday", open: "09:00", close: "19:00" },
        { day: "Thursday", open: "09:00", close: "19:00" },
        { day: "Friday", open: "09:00", close: "19:00" },
        { day: "Saturday", open: "09:00", close: "20:00" },
        { day: "Sunday", closed: true },
    ],

    // 👉 CHANGE: social links. Leave "" to hide a button.
    socials: [
        { label: "Instagram", url: "https://instagram.com/yoursalon" },
        { label: "Facebook", url: "https://facebook.com/yoursalon" },
        { label: "TikTok", url: "" },
    ],
};