import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/site";
import { gallery } from "../data/gallery";

const fallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/images/hero.jpeg";
};

export default function Gallery() {
    const [cat, setCat] = useState("all");
    const [open, setOpen] = useState(null); // index in list, or null
    const touchX = useRef(0);

    const list = cat === "all" ? gallery : gallery.filter((g) => g.cat === cat);
    const d = (s) => ({ animationDelay: `${s}s` });

    const next = () => setOpen((i) => (i + 1) % list.length);
    const prev = () => setOpen((i) => (i - 1 + list.length) % list.length);

    // Keyboard + scroll lock while the lightbox is open
    useEffect(() => {
        if (open === null) return;
        const onKey = (e) => {
            if (e.key === "Escape") setOpen(null);
            if (e.key === "ArrowRight") setOpen((i) => (i + 1) % list.length);
            if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + list.length) % list.length);
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [open, list.length]);

    const changeCat = (id) => {
        setOpen(null);
        setCat(id);
    };

    const current = open !== null ? list[open] : null;

    return (
        <div className="relative bg-ink">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.16),transparent_65%)]" />

            {/* ---------- Header ---------- */}
            <header className="relative mx-auto max-w-7xl px-6 pt-40 pb-14 text-center">
                <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.1)}>
                    <span className="h-px w-10 bg-gold" /> Our Work <span className="h-px w-10 bg-gold" />
                </p>
                <h1 className="font-serif font-normal text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mt-6">
                    <span className="reveal block"><span style={d(0.2)}>Moments of</span></span>
                    <span className="reveal block"><span style={d(0.4)}><span className="gold-shine italic">Beauty</span></span></span>
                </h1>
                <p className="fade-up mx-auto mt-6 max-w-xl text-white/65 leading-relaxed" style={d(0.8)}>
                    A glimpse of the looks we have created for our clients. Hair, nails, bridal and tattoo artistry.
                </p>
            </header>

            {/* ---------- Filter ---------- */}
            <div className="sticky top-24 z-30 flex justify-center px-4">
                <div className="flex gap-1 overflow-x-auto rounded-full border border-white/10 bg-ink/70 backdrop-blur-xl p-1.5 max-w-full">
                    {categories.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => changeCat(c.id)}
                            className={`whitespace-nowrap rounded-full px-5 py-2 text-[11px] tracking-[.25em] uppercase transition-all duration-300 ${cat === c.id ? "bg-gold text-ink font-medium" : "text-white/60 hover:text-gold"
                                }`}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ---------- Masonry ---------- */}
            <section className="relative mx-auto max-w-7xl px-4 sm:px-6 py-14">
                <div key={cat} className="columns-2 lg:columns-3 gap-4">
                    {list.map((g, i) => (
                        <button
                            key={g.id}
                            onClick={() => setOpen(i)}
                            className="fade-up group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-gold/20 text-left transition-all duration-500 hover:border-gold/70"
                            style={d(i * 0.06)}
                        >
                            <img
                                src={g.src}
                                alt={g.title}
                                loading="lazy"
                                onError={fallback}
                                className="w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                            <div className="absolute inset-x-0 bottom-0 translate-y-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                                <span className="block text-[9px] tracking-[.35em] uppercase text-gold">
                                    {categories.find((c) => c.id === g.cat)?.label}
                                </span>
                                <span className="block font-serif text-lg text-white">{g.title}</span>
                            </div>
                            <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-ink/50 text-sm text-white opacity-0 backdrop-blur transition-opacity duration-500 group-hover:opacity-100">
                                +
                            </span>
                        </button>
                    ))}
                </div>
            </section>

            {/* ---------- CTA ---------- */}
            <section className="relative mx-auto max-w-5xl px-6 pb-24">
                <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-transparent to-transparent p-10 sm:p-14 text-center">
                    <h2 className="font-serif text-3xl sm:text-4xl">
                        Ready for your own <span className="gold-shine italic">transformation?</span>
                    </h2>
                    <Link
                        to="/booking"
                        className="mt-8 inline-block rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_35px_rgba(201,169,110,.5)]"
                    >
                        Book Appointment →
                    </Link>
                </div>
            </section>

            {/* ---------- Lightbox ---------- */}
            {current && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 backdrop-blur-xl"
                    onClick={() => setOpen(null)}
                    onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
                    onTouchEnd={(e) => {
                        const dx = e.changedTouches[0].clientX - touchX.current;
                        if (dx > 60) prev();
                        if (dx < -60) next();
                    }}
                >
                    <button
                        onClick={() => setOpen(null)}
                        className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/20 text-xl text-white transition-colors hover:border-gold hover:text-gold"
                        aria-label="Close"
                    >
                        ×
                    </button>

                    <button
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                        className="absolute left-3 sm:left-8 grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-gold hover:text-gold"
                        aria-label="Previous"
                    >
                        ←
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); next(); }}
                        className="absolute right-3 sm:right-8 grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-gold hover:text-gold"
                        aria-label="Next"
                    >
                        →
                    </button>

                    <figure key={current.id} className="panel-in max-w-[88vw] sm:max-w-[70vw] text-center" onClick={(e) => e.stopPropagation()}>
                        <img
                            src={current.src}
                            alt={current.title}
                            onError={fallback}
                            className="mx-auto max-h-[78vh] rounded-2xl border border-gold/30 object-contain shadow-[0_30px_80px_rgba(0,0,0,.7)]"
                        />
                        <figcaption className="mt-5">
                            <span className="block text-[10px] tracking-[.35em] uppercase text-gold">
                                {categories.find((c) => c.id === current.cat)?.label} · {open + 1} / {list.length}
                            </span>
                            <span className="mt-1 block font-serif text-2xl text-white">{current.title}</span>
                        </figcaption>
                    </figure>
                </div>
            )}
        </div>
    );
}