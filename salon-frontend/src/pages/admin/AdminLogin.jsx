import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { adminApi, token } from "../../adminApi";
import { site } from "../../data/site";

const field =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:bg-white/10";

export default function AdminLogin() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    if (token.get()) return <Navigate to="/admin" replace />;

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
            const r = await adminApi.login(email, password);
            token.set(r.token);
            navigate("/admin", { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="relative grid min-h-screen place-items-center bg-ink px-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.18),transparent_65%)]" />

            <form onSubmit={submit} className="panel-in relative w-full max-w-sm rounded-3xl border border-gold/30 bg-gradient-to-b from-white/[.06] to-transparent p-8 sm:p-10">
                <p className="text-center font-serif text-xl tracking-[.25em] text-gold-light">{site.name}</p>
                <p className="mt-1 text-center text-[9px] tracking-[.4em] uppercase text-gold/60">Admin</p>

                <h1 className="mt-8 text-center font-serif text-3xl">Welcome back</h1>

                <label className="mt-8 block">
                    <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Email</span>
                    <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
                </label>
                <label className="mt-5 block">
                    <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Password</span>
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                </label>

                {error && <p className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

                <button
                    disabled={busy}
                    className="mt-8 w-full rounded-full bg-gradient-to-r from-gold to-gold-light py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-all hover:shadow-[0_0_30px_rgba(201,169,110,.5)] disabled:cursor-wait disabled:opacity-60"
                >
                    {busy ? "Logging in..." : "Log in"}
                </button>

                <Link to="/" className="mt-6 block text-center text-[11px] tracking-[.2em] uppercase text-white/40 hover:text-gold">
                    ← Back to website
                </Link>
            </form>
        </div>
    );
}