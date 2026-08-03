import { NavLink } from "react-router-dom";
import { NAV_LINKS } from "../navLinks";
import Logo from "./Logo";

export default function Sidebar({ open, onNavigate, uyarilar = {} }) {
  return (
    <aside className={`sr-sidebar${open ? " mobile-open" : ""}`}>
      <div className="sr-sidebar-logo"><Logo/></div>
      {NAV_LINKS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) => `sr-sidebar-link${isActive ? " active" : ""}`}
        >
          <Icon size={16}/>
          {label}
          {uyarilar[to] && <span className="sr-sidebar-dot"/>}
        </NavLink>
      ))}
    </aside>
  );
}
