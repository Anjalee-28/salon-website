import { Link } from "react-router-dom";
import { site } from "../data/site";

export default function Footer() {
    return (
        <footer className="border-t border-gold/15 bg-ink">
            <div className="mx-auto max-w-7xl px-6 py-12 flex flex-col md:flex-row gap-8 md:items-center md:justify-between">
                <div>
                    <p className="font-serif text-xl tracking-[.25em] text-gold-light">{site.name}</p>
                    <p className="text-[9px] tracking-[.4em] uppercase text-gold/60 mt-1">{site.tagline}</p>
                </div>
                <nav className="flex flex-wrap gap-6">
                    {site.nav.map((n) => (
                        <Link key={n.to} to={n.to} className="text-[11px] tracking-[.25em] uppercase text-white/60 hover:text-gold transition-colors">
                            {n.label}
                        </Link>
                    ))}
                </nav>
                <p className="text-[11px] text-white/40">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            </div>
        </footer>
    );
}