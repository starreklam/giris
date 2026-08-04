import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Landmark, ArrowLeftRight, Receipt, HandCoins,
  Users, Handshake, BarChart3, Archive,
} from "lucide-react";
import Logo from "./Logo";

const LINKS = [
  { to: "/ozet", label: "Özet", icon: LayoutDashboard },
  { to: "/hesaplar", label: "Hesaplar", icon: Landmark },
  { to: "/alacaklar", label: "Alacaklar", icon: HandCoins },
  { to: "/odemeler", label: "Ödemeler", icon: ArrowLeftRight },
  { to: "/islemler", label: "İşlemler", icon: Receipt },
  { to: "/personel", label: "Personel", icon: Users },
  { to: "/ortaklar", label: "Ortaklar", icon: Handshake },
  { to: "/rapor", label: "Aylık Rapor", icon: BarChart3 },
  { to: "/yedek", label: "Yedek", icon: Archive },
];

export default function Sidebar({ open, onNavigate, uyarilar = {} }) {
  return (
    <aside className={`sr-sidebar${open ? " mobile-open" : ""}`}>
      <div className="sr-sidebar-logo"><Logo/></div>
      {LINKS.map(({ to, label, icon: Icon }) => (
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
