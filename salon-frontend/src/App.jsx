import { useEffect } from "react";
import { Routes, Route, useLocation, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Gallery from "./pages/Gallery";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Booking from "./pages/Booking";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminServices from "./pages/admin/AdminServices";
import AdminHours from "./pages/admin/AdminHours";

// Scroll to top on every page change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Page for routes that don't exist
function NotFound() {
  return (
    <section className="min-h-screen grid place-items-center text-center px-6">
      <div>
        <p className="text-[11px] tracking-[.4em] uppercase text-gold">404</p>
        <h1 className="font-serif text-5xl mt-4">Page not found</h1>
        <Link to="/" className="inline-block mt-8 text-[11px] tracking-[.25em] uppercase text-gold border-b border-gold/50 pb-1">
          Back home
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  // The admin pages have their own look: no website menu, footer or WhatsApp button
  const isAdmin = useLocation().pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/booking" element={<Booking />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminBookings />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="hours" element={<AdminHours />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppButton />}
    </>
  );
}