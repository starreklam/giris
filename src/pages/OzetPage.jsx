import { useNavigate } from "react-router-dom";
import { TL } from "../utils/format";
import HizliIslemTablosu from "../components/HizliIslemTablosu";

export default function OzetPage({ x }) {
  const navigate = useNavigate();
  const { netKasa, nakitGiris, nakitCikis, projeksiyon30, yakin7Borc, topAlacak, topBorc, ayPersonelToplam, hesaplar, setIslemler, setRapGorunum } = x;

  return (
    <div>
      <div style={{ background: "#1E1E1E", borderRadius: 16, padding: "20px 24px", marginBottom: 14, position: "relative", overflow: "hidden" }}>
        <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: "1.2px", marginBottom: 6 }}>Net Kasa — gerçek nakit</div>
        <div className="sr-net-tutar" style={{ fontSize: 40, fontWeight: 800, color: netKasa >= 0 ? "#4ADE80" : "#F87171", letterSpacing: "-2px", lineHeight: 1, marginBottom: 12 }}>{TL(netKasa)}</div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 1 }}>Nakit Giriş</div><div style={{ fontSize: 15, fontWeight: 700, color: "#4ADE80" }}>{TL(nakitGiris)}</div></div>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 1 }}>Nakit Çıkış</div><div style={{ fontSize: 15, fontWeight: 700, color: "#F87171" }}>{TL(nakitCikis)}</div></div>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 1 }}>30 Gün Projeksiyon</div><div style={{ fontSize: 15, fontWeight: 700, color: projeksiyon30 >= 0 ? "#4ADE80" : "#F87171" }}>{TL(projeksiyon30)}</div></div>
        </div>
        <div style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", fontSize: 76, opacity: 0.05, pointerEvents: "none" }}>★</div>
      </div>

      {yakin7Borc > 0 && (
        <div style={{ background: "#FEE2E2", border: "1px solid #FECACA", borderRadius: 10, padding: "9px 16px", marginBottom: 14, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => navigate("/odemeler")}>
          <span style={{ fontSize: 16 }}>⚠</span>
          <div style={{ flex: 1, fontSize: 13 }}>
            <span style={{ fontWeight: 700, color: "#B91C1C" }}>Önümüzdeki 7 günde {TL(yakin7Borc)} ödeme var</span>
            <span style={{ color: "#991B1B" }}> — Ödemeler'i aç →</span>
          </div>
        </div>
      )}

      <div className="sr-grid tight">
        {[
          { label: "Açık Alacak", val: topAlacak, cls: "green", to: "/alacaklar" },
          { label: "Açık Borç", val: topBorc, cls: "red", to: "/odemeler" },
          { label: "Bu Ay Personel", val: ayPersonelToplam, cls: "amber", to: "/personel" },
        ].map((k) => (
          <div key={k.label} className={`sr-stat pad-lg ${k.cls}`} style={{ cursor: "pointer" }} onClick={() => navigate(k.to)}>
            <div className="lbl">{k.label}</div>
            <div className="val">{TL(k.val)}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Hızlı Gelir / Gider Ekle</span>
        <button onClick={() => { setRapGorunum("liste"); navigate("/rapor"); }} className="sr-icon-btn" style={{ color: "#92400E", fontWeight: 700, fontSize: 12 }}>Tüm işlemleri gör (aylık) →</button>
      </div>
      <HizliIslemTablosu hesaplar={hesaplar} setIslemler={setIslemler}/>
      <div style={{ fontSize: 11, color: "#999", marginTop: 8, textAlign: "center" }}>
        Tutarı gir, türü ve hesabı seç, ✓ ile kaydet (Enter da kaydeder). Kaydedilen satır anında Hesaplar ve Rapor'a yansır.
      </div>
    </div>
  );
}
