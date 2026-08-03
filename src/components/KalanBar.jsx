import { TL } from "../utils/format";

export default function KalanBar({ toplam, odenen }) {
  const kalan = toplam - odenen;
  const pct = toplam > 0 ? Math.round((odenen / toplam) * 100) : 0;
  if (toplam === 0) return null;
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: "#065F46", fontWeight: 600 }}>Ödenen: {TL(odenen)}</span>
        <span style={{ color: kalan > 0 ? "#B91C1C" : "#065F46", fontWeight: 700 }}>Kalan: {TL(kalan)}</span>
      </div>
      <div className="sr-progress-track">
        <div className="sr-progress-fill" style={{ width: `${pct}%`, background: pct >= 100 ? "#059669" : "#FFC107" }}/>
      </div>
    </div>
  );
}
