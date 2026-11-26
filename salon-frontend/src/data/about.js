export const about = {
    // 👉 CHANGE: year the salon started (used in the badge on the photo)
    since: "2014",

    // 👉 CHANGE: story section heading
    storyHeading: "A passion for beauty, a promise of care",

    // 👉 CHANGE: salon story. Add or remove paragraphs as you like.
    // Ask the client: who started the salon? why? what makes it special?
    story: [
        "Our salon began with a simple idea: everyone deserves to leave feeling more confident than when they arrived.",
        "Today our team of artists brings together hair, nails, bridal beauty and tattoo artistry under one calm, luxurious roof.",
        "Every appointment starts with listening, because the best results are always personal.",
    ],

    // 👉 CHANGE: real salon photo (put the file in public/images/about.jpg)
    // If this photo is missing, the hero photo is shown instead.
    storyImage: "/images/about.jpeg",

    // 👉 CHANGE: values / what the salon stands for (4 items works best).
    // icon can be any single symbol.
    values: [
        { icon: "✦", title: "Artistry", text: "Every cut, colour and design is crafted with care and an eye for detail." },
        { icon: "❖", title: "Quality", text: "Premium, trusted products that are kind to your hair, skin and nails." },
        { icon: "❀", title: "Hygiene", text: "Sterilised tools and a spotless space, always. Your safety comes first." },
        { icon: "◆", title: "Personal care", text: "No two clients are the same, so no two treatments are either." },
    ],

    // 👉 CHANGE: team members. Add one object per person.
    // photo: put files in public/images/team/ (portrait, around 600 x 800 px)
    // If a photo is missing, the hero photo is shown instead.
    teamHeading: "Meet the artists",
    team: [
        { name: "Team Member 1", role: "Founder & Senior Stylist", photo: "/images/team-2.jpeg" },
        { name: "Team Member 2", role: "Nail Artist", photo: "/images/team-3.jpeg" },
        { name: "Team Member 3", role: "Bridal Makeup Artist", photo: "/images/team-1.jpeg" },
        { name: "Team Member 4", role: "Tattoo Artist", photo: "/images/team-4.jpeg" },
    ],

    // 👉 NOTE: the numbers (10+ Years, 5k+ Clients, 4.9 Rating) come from
    // site.js -> stats. Change them there.
};