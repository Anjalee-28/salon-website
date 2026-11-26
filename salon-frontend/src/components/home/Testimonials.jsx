import { useEffect, useState } from "react";
import Reveal from "../Reveal";
import { home } from "../../data/home";

export default function Testimonials() {
    const [i, setI] = useState(0);
    const list = home.testimonials;

    // Auto-rotate (clicking a dot resets the timer)
    useEffect(() => {
        const t = setInterval(() => setI((x) => (x + 1) % list.length), 6000);
        return () => clearInterval(t);
    }, [i, list.length]);

    const t = list[i];

    return (
        <section className="relative mx-auto max-w-4xl px-6 py-28 text-center">
            <Reveal>
                <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">Kind words</p>
                <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                    Loved by our <span className="gold-shine italic">clients</span>
                </h2>

                <div className="relative mt-14 rounded-3xl border border-gold/25 bg-gradient-to-b from-white/[.05] to-transparent px-6 py-14 sm:px-16">
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 font-serif text-8xl leading-none text-gold">“</span>

                    <div key={i} className="panel-in">
                        <p className="text-sm tracking-[.4em] text-gold">★★★★★</p>
                        <p className="mt-6 font-serif text-2xl leading-relaxed text-white/90 sm:text-3xl">{t.text}</p>
                        <p className="mt-8 text-[11px] tracking-[.3em] uppercase text-gold">{t.name}</p>
                        <p className="mt-1 text-xs text-white/45">{t.service}</p>
                    </div>
                </div>

                <div className="mt-8 flex justify-center gap-3">
                    {list.map((_, n) => (
                        <button
                            key={n}
                            onClick={() => setI(n)}
                            aria-label={`Review ${n + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-10 bg-gold" : "w-4 bg-white/25 hover:bg-white/50"}`}
                        />
                    ))}
                </div>
            </Reveal>
        </section>
    );
}