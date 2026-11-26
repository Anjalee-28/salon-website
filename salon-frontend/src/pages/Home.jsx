import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import Specialities from "../components/home/Specialities";
import WhyUs from "../components/home/WhyUs";
import Testimonials from "../components/home/Testimonials";
import Reveal from "../components/Reveal";

export default function Home() {
    return (
        <>
            <Hero />
            <Specialities />
            <WhyUs />
            <Testimonials />

            {/* Final call to action */}
            <section className="relative mx-auto max-w-5xl px-6 pb-28">
                <Reveal>
                    <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/15 via-transparent to-transparent p-10 text-center sm:p-16">
                        <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">Your turn</p>
                        <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                            Ready to feel <span className="gold-shine italic">beautiful?</span>
                        </h2>
                        <p className="mx-auto mt-5 max-w-md text-sm text-white/60">
                            Book your appointment in a minute. We will take care of the rest.
                        </p>
                        <Link
                            to="/booking"
                            className="mt-9 inline-block rounded-full bg-gradient-to-r from-gold to-gold-light px-10 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_40px_rgba(201,169,110,.55)]"
                        >
                            Book Appointment →
                        </Link>
                    </div>
                </Reveal>
            </section>
        </>
    );
}