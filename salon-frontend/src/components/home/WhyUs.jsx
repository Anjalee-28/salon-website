import Reveal from "../Reveal";
import { home } from "../../data/home";

export default function WhyUs() {
    return (
        <section className="relative border-y border-gold/15 bg-gradient-to-b from-cocoa/60 to-ink py-28">
            <div className="mx-auto max-w-7xl px-6">
                <Reveal className="text-center">
                    <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">Why choose us</p>
                    <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                        The <span className="gold-shine italic">difference</span>
                    </h2>
                </Reveal>

                <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
                    {home.why.map((w, i) => (
                        <Reveal key={w.title} delay={i * 0.15}>
                            <div className="relative text-center md:text-left">
                                <span className="font-serif text-7xl text-transparent [-webkit-text-stroke:1px_rgba(201,169,110,.6)]">
                                    0{i + 1}
                                </span>
                                <h3 className="-mt-3 font-serif text-2xl text-white">{w.title}</h3>
                                <span className="mx-auto mt-4 block h-px w-12 bg-gold md:mx-0" />
                                <p className="mt-4 text-sm leading-relaxed text-white/60">{w.text}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}