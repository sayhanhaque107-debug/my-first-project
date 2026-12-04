import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-nav${scrolled ? " scrolled" : ""}`}>
      <Link to="/" className="brand-mark" aria-label="Helper home">
        Helper
      </Link>
      <div className="nav-actions">
        <NavLink to="/assist" className="btn btn-ghost">
          Screen Helper
        </NavLink>
        <Link to="/create" className="btn btn-primary">
          Make a video
        </Link>
      </div>
    </header>
  );
}
