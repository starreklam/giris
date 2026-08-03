import { useNavigate } from "react-router-dom";
import { NAV_LINKS } from "../navLinks";
import Logo from "./Logo";

export default function SecimEkrani({ onSecim }) {
  const navigate = useNavigate();

  const sec = (to) => {
    navigate(to);
    onSecim();
  };

  return (
    <div className="sr-secim-screen">
      <div className="sr-secim-head">
        <Logo/>
        <div className="sr-secim-subtitle">Nereye gitmek istersin?</div>
      </div>
      <div className="sr-secim-grid">
        {NAV_LINKS.map(({ to, label, icon: Icon, aciklama }) => (
          <button key={to} className="sr-secim-card" onClick={() => sec(to)}>
            <div className="sr-secim-icon"><Icon size={22}/></div>
            <div className="sr-secim-label">{label}</div>
            <div className="sr-secim-aciklama">{aciklama}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
