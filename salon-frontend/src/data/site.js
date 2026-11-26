export const site = {
    name: "SHENAYA",
    tagline: "Luxury Beauty Salon",
    whatsapp: "94771234567", // country code + number, no "+"
    nav: [
        { label: "Home", to: "/" },
        { label: "Services", to: "/services" },
        { label: "Gallery", to: "/gallery" },
        { label: "About", to: "/about" },
        { label: "Contact", to: "/contact" },
    ],
    stats: [
        { value: "10+", label: "Years" },
        { value: "5k+", label: "Happy clients" },
        { value: "4.9", label: "Rating" },
    ],
    marquee: ["Hair", "Nails", "Bridal", "Makeup", "Tattoos", "Skin care"],
};

export const categories = [
    { id: "all", label: "All" },
    { id: "hair", label: "Hair" },
    { id: "nails", label: "Nails" },
    { id: "bridal", label: "Bridal" },
    { id: "tattoo", label: "Tattoo" },
];

// price = LKR, from: true shows "From"
export const services = [
    // HAIR
    { id: "haircut-style", cat: "hair", name: "Signature Cut & Style", desc: "Consultation, precision cut and a finish tailored to your face shape.", duration: 60, price: 3500 },
    { id: "hair-colour", cat: "hair", name: "Colour & Highlights", desc: "Balayage, highlights or full colour with premium, hair-safe products.", duration: 150, price: 12000, from: true },
    { id: "keratin", cat: "hair", name: "Keratin Smoothing", desc: "Frizz-free, glossy hair that lasts for months.", duration: 180, price: 18000, from: true },
    { id: "blow-dry", cat: "hair", name: "Blow-dry & Styling", desc: "Volume, waves or sleek straight, ready for any occasion.", duration: 45, price: 2500 },
    { id: "hair-spa", cat: "hair", name: "Deep Treatment Spa", desc: "Intensive repair and scalp massage for dry or damaged hair.", duration: 60, price: 4500 },

    // NAILS
    { id: "manicure", cat: "nails", name: "Classic Manicure", desc: "Shaping, cuticle care, hand massage and polish.", duration: 45, price: 2500 },
    { id: "gel-polish", cat: "nails", name: "Gel Polish", desc: "Long-lasting, chip-free colour with a mirror shine.", duration: 60, price: 3500 },
    { id: "nail-art", cat: "nails", name: "Luxury Nail Art", desc: "Hand-painted designs, gold foil and crystals, made just for you.", duration: 90, price: 5500, from: true },
    { id: "extensions", cat: "nails", name: "Gel Extensions", desc: "Natural-looking length and strength in your favourite shape.", duration: 120, price: 7500 },
    { id: "pedicure", cat: "nails", name: "Spa Pedicure", desc: "Soak, scrub, massage and polish for soft, refreshed feet.", duration: 60, price: 4000 },

    // BRIDAL
    { id: "bridal-makeup", cat: "bridal", name: "Bridal Makeup", desc: "Flawless, camera-ready makeup with a trial session included.", duration: 180, price: 35000, from: true },
    { id: "bridal-hair", cat: "bridal", name: "Bridal Hair", desc: "Elegant updos and styles that last from ceremony to last dance.", duration: 120, price: 20000, from: true },
    { id: "bridal-package", cat: "bridal", name: "Full Bridal Package", desc: "Makeup, hair, nails and draping, all in one calm morning.", duration: 360, price: 65000, from: true },
    { id: "party-makeup", cat: "bridal", name: "Party & Engagement Makeup", desc: "Glam looks for engagements, homecomings and special nights.", duration: 90, price: 12000 },

    // TATTOO
    { id: "tattoo-fine", cat: "tattoo", name: "Fine-line Tattoo", desc: "Small, delicate designs with clean, precise lines.", duration: 60, price: 8000, from: true },
    { id: "tattoo-custom", cat: "tattoo", name: "Custom Design Tattoo", desc: "A one-of-a-kind piece drawn with you, from sketch to skin.", duration: 180, price: 25000, from: true },
    { id: "tattoo-touchup", cat: "tattoo", name: "Touch-up Session", desc: "Refresh and sharpen an existing tattoo.", duration: 45, price: 5000 },
];