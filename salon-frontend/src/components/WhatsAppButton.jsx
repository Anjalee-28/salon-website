import { site } from "../data/site";

export default function WhatsAppButton() {
    return (
        <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gold text-ink grid place-items-center shadow-xl hover:scale-110 transition-transform"
        >
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.9 13.4c-.2.6-1.2 1.1-1.7 1.2-.5.1-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.6-4.1-.1-.2-1-1.4-1-2.6s.6-1.9 1-2.1c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .5.5l.8 1.8c.1.2.1.3 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.2 1.6 2 1 .9 2 1.2 2.3 1.4.3.1.4.1.6-.1l.7-.9c.2-.3.4-.2.6-.1l1.7.8c.3.1.4.2.5.3.1.2.1.7-.1 1.2z" />
            </svg>
        </a>
    );
}