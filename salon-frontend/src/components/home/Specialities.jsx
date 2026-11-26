import { Link } from "react-router-dom";
import Reveal from "../Reveal";
import { home } from "../../data/home";

const fallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/images/hero.jpeg";
};

export default function Specialities() {
    return (
        <section className="relative mx-auto max-w-7xl px-6 py-28">
            <Reveal className="text-center">
                <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">What we do best</p>
                <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                    {home.specialitiesHeading.split(" ")[0]}{" "}
                    <span className="gold-shine italic">{home.specialitiesHeading.split(" ").slice(1).join(" ")}</span>
                </h2>
            </Reveal>

            <div className="mt-16 grid gap-6 md:grid-cols-3">
                {home.specialities.map((s, i) => (
                    <Reveal key={s.title} delay={i * 0.15} className={i === 1 ? "md:mt-14" : ""}>
                        <Link
                            to={s.to}
                            className="group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-gold/25 transition-all duration-500 hover:-translate-y-2 hover:border-gold/70 hover:shadow-[0_30px_80px_rgba(201,169,110,.15)]"
                        >
                            <img
                                src={s.img}
                                alt={s.title}
                                loading="lazy"
                                onError={fallback}
                                className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />

                            <span className="absolute left-6 top-6 text-[10px] tracking-[.35em] text-gold">0{i + 1}</span>

                            <div className="absolute inset-x-0 bottom-0 p-7">
                                <h3 className="font-serif text-4xl text-white">{s.title}</h3>
                                <p className="mt-2 text-xs tracking-[.15em] text-white/65">{s.sub}</p>
                                <span className="mt-5 inline-flex items-center gap-3 text-[11px] tracking-[.25em] uppercase text-gold">
                                    Explore
                                    <span className="inline-block h-px w-8 bg-gold transition-all duration-500 group-hover:w-14" />
                                </span>
                            </div>
                        </Link>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}