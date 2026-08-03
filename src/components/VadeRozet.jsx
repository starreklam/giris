import { Clock } from "lucide-react";
import { gunFark } from "../utils/format";

export default function VadeRozet({ vade }) {
  const g = gunFark(vade);
  if (g === null) return null;
  let bg, col, txt;
  if (g < 0) { bg = "#FEE2E2"; col = "#B91C1C"; txt = `${Math.abs(g)} gün gecikti`; }
  else if (g === 0) { bg = "#FEF3C7"; col = "#92400E"; txt = "Bugün"; }
  else if (g <= 7) { bg = "#FEF3C7"; col = "#92400E"; txt = `${g} gün kaldı`; }
  else { bg = "#F3F4F6"; col = "#666"; txt = `${g} gün kaldı`; }
  return (
    <span className="sr-badge" style={{ background: bg, color: col }}>
      <Clock size={11}/> {txt}
    </span>
  );
}
