/* Civic Fieldbook reminder: navigation remains clear, accessible, and visually grounded. */
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import Brand from "./Brand";

const navLinkClass = ({ isActive }) => (isActive ? "nav-link nav-link--active" : "nav-link");

export default function AppShell({ children }) {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <button
            className="menu-button"
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={open ? "site-nav site-nav--open" : "site-nav"} aria-label="Primary navigation">
            <NavLink className={navLinkClass} onClick={closeMenu} to="/">Home</NavLink>
            <NavLink className={navLinkClass} onClick={closeMenu} to="/reports">Reports</NavLink>
            <NavLink className={navLinkClass} onClick={closeMenu} to="/authority">Authority</NavLink>
            <NavLink className="nav-report-link" onClick={closeMenu} to="/report">Report garbage</NavLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <Brand inverse />
        <p>Public reporting, made clear and locatable.</p>
        <span>Illustrative case records · civic connection forthcoming</span>
      </footer>
    </div>
  );
}
