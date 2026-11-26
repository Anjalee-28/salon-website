import { Link, NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { token } from "../../adminApi";
import { site } from "../../data/site";

const TABS = [
    { to: "/admin", label: "Bookings", end: true },
    { to: "/admin/services", label: "Services & prices" },
    { to: "/admin/hours", label: "Hours & settings" },
];

// Top bar + tabs shared by every admin page
export default function AdminLayout() {
    const navigate = useNavigate();
    if (!token.get()) return <Navigate to="/admin/login" replace />;

    const logout = () => {
        token.clear();
        navigate("/admin/login", { replace: true });
    };

    return (
        <div className="min-h-screen bg-ink">
            <header className="sticky top-0 z-30 border-b border-gold/20 bg-ink/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                    <div>
                        <p className="font-serif text-lg tracking-[.25em] text-gold-light">{site.name}</p>
                        <p className="text-[9px] tracking-[.4em] uppercase text-gold/60">Admin dashboard</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/" className="hidden text-[11px] tracking-[.2em] uppercase text-white/50 hover:text-gold sm:block">View website</Link>
                        <button
                            onClick={logout}
                            className="rounded-full border border-white/20 px-5 py-2 text-[11px] tracking-[.2em] uppercase text-white/80 transition-colors hover:border-gold hover:text-gold"
                        >
                            Log out
                        </button>
                    </div>
                </div>

                <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 pb-3">
                    {TABS.map((t) => (
                        <NavLink
                            key={t.to}
                            to={t.to}
                            end={t.end}
                            className={({ isActive }) =>
                                `whitespace-nowrap rounded-full px-5 py-2 text-[11px] tracking-[.2em] uppercase transition-all ${isActive ? "bg-gold text-ink font-medium" : "text-white/60 hover:text-gold"
                                }`
                            }
                        >
                            {t.label}
                        </NavLink>
                    ))}
                </nav>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-10">
                <Outlet context={{ logout }} />
            </main>
        </div>
    );
}