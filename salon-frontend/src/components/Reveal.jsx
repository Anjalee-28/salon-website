import { useEffect, useRef, useState } from "react";

// Fades content in when it scrolls into view
export default function Reveal({ children, delay = 0, className = "" }) {
    const ref = useRef(null);
    const [on, setOn] = useState(false);

    useEffect(() => {
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setOn(true);
                    io.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);

    return (
        <div ref={ref} className={`rv ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>
            {children}
        </div>
    );
}