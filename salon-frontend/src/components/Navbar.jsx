import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { site } from "../data/site";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        onScroll();
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const linkClass = ({ isActive }) =>
        `group relative text-[11px] tracking-[.25em] uppercase transition-colors ${isActive ? "text-gold" : "text-white/80 hover:text-gold"
        }`;

    return (
        <header className="fixed top-4 inset-x-0 z-50 px-4">
            <div
                className={`mx-auto max-w-6xl rounded-full border backdrop-blur-xl px-6 py-3 flex items-center justify-between transition-all duration-500 ${scrolled ? "bg-ink/80 border-gold/30 shadow-[0_8px_40px_rgba(0,0,0,.5)]" : "bg-white/5 border-white/10"
                    }`}
            >
                <Link to="/" className="leading-none">
                    <span className="block font-serif text-lg tracking-[.25em] text-gold-light">{site.name}</span>
                    <span className="block text-[8px] tracking-[.4em] text-gold/70 mt-1 uppercase">{site.tagline}</span>
                </Link>

                <nav className="hidden md:flex items-center gap-9">
                    {site.nav.map((n) => (
                        <NavLink key={n.to} to={n.to} className={linkClass} end={n.to === "/"}>
                            {n.label}
                            <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
                        </NavLink>
                    ))}
                </nav>

                <Link
                    to="/booking"
                    className="hidden md:inline-block rounded-full bg-gradient-to-r from-gold to-gold-light text-ink text-[11px] tracking-[.2em] uppercase px-6 py-2.5 font-medium hover:shadow-[0_0_25px_rgba(201,169,110,.5)] transition-shadow"
                >
                    Book now
                </Link>

                <button className="md:hidden text-gold" onClick={() => setOpen(!open)} aria-label="Menu">
                    <span className="block w-6 h-px bg-gold mb-1.5" />
                    <span className="block w-6 h-px bg-gold mb-1.5" />
                    <span className="block w-4 h-px bg-gold ml-auto" />
                </button>
            </div>

            {open && (
                <div className="md:hidden mx-auto max-w-6xl mt-2 rounded-3xl border border-gold/20 bg-ink/95 backdrop-blur-xl px-6 py-6 flex flex-col gap-5">
                    {site.nav.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            end={n.to === "/"}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) => `text-xs tracking-[.25em] uppercase ${isActive ? "text-gold" : "text-white/80"}`}
                        >
                            {n.label}
                        </NavLink>
                    ))}
                    <Link to="/booking" onClick={() => setOpen(false)} className="text-xs tracking-[.25em] uppercase text-gold">
                        Book appointment
                    </Link>
                </div>
            )}
        </header>
    );
}