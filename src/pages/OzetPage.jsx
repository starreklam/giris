import { useNavigate } from "react-router-dom";
import { C } from "../theme";
import { TL } from "../utils/format";

export default function OzetPage({ x }) {
  const navigate = useNavigate();
  const { netKasa, nakitGiris, nakitCikis, projeksiyon30, yakin7Borc, topAlacak, topBorc, ayPersonelToplam, nakitHareketler } = x;

  return (
    <div>
      <div style={{ background: C.text, borderRadius: 16, padding: "28px 32px", marginBottom: 20, position: "relative", overflow: "hidden" }}>
        <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: "1.2px", marginBottom: 8 }}>Net Kasa — gerçek nakit</div>
        <div className="sr-net-tutar" style={{ fontSize: 52, fontWeight: 800, color: netKasa >= 0 ? "#4ADE80" : "#F87171", letterSpacing: "-2.5px", lineHeight: 1, marginBottom: 16 }}>{TL(netKasa)}</div>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 2 }}>Nakit Giriş</div><div style={{ fontSize: 18, fontWeight: 700, color: "#4ADE80" }}>{TL(nakitGiris)}</div></div>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 2 }}>Nakit Çıkış</div><div style={{ fontSize: 18, fontWeight: 700, color: "#F87171" }}>{TL(nakitCikis)}</div></div>
          <div><div style={{ fontSize: 11, color: "#888", marginBottom: 2 }}>30 Gün Projeksiyon</div><div style={{ fontSize: 18, fontWeight: 700, color: projeksiyon30 >= 0 ? "#4ADE80" : "#F87171" }}>{TL(projeksiyon30)}</div></div>
        </div>
        <div style={{ position: "absolute", right: 24, top: "50%", transform: "translateY(-50%)", fontSize: 100, opacity: 0.05, pointerEvents: "none" }}>★</div>
      </div>

      {yakin7Borc > 0 && (
        <div style={{ background: "#FEE2E2", border: "1px solid #FECACA", borderRadius: 12, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => navigate("/vade")}>
          <span style={{ fontSize: 20 }}>⚠</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#B91C1C" }}>Önümüzdeki 7 günde {TL(yakin7Borc)} ödeme var</div>
            <div style={{ fontSize: 12, color: "#991B1B" }}>Vade Takvimi'ni aç →</div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: 20 }}>
        {[
          { label: "Açık Alacak", val: topAlacak, color: "#065F46", bg: "#D1FAE5", border: "#A7F3D0" },
          { label: "Açık Borç", val: topBorc, color: "#B91C1C", bg: "#FEE2E2", border: "#FECACA" },
          { label: "Bu Ay Personel", val: ayPersonelToplam, color: "#92400E", bg: "#FEF3C7", border: "#FDE68A" },
        ].map((k) => (
          <div key={k.label} style={{ background: k.bg, border: `1px solid ${k.border}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ fontSize: 11, color: k.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: k.color, letterSpacing: "-1px" }}>{TL(k.val)}</div>
          </div>
        ))}
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Son Nakit Hareketleri</span>
          <span style={{ fontSize: 12, color: C.light }}>Tüm kaynaklar birleşik</span>
        </div>
        {nakitHareketler.length === 0 ? (
          <div style={{ padding: 32, textAlign: "center", color: C.light, fontSize: 13 }}>Henüz hareket yok — işlem, tahsilat veya ödeme ekleyin</div>
        ) : nakitHareketler.slice(0, 6).map((h, i) => (
          <div key={i} style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: h.tip === "gelir" ? "#059669" : "#B91C1C", flexShrink: 0 }}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{h.aciklama}</div>
              <div style={{ fontSize: 12, color: C.light }}>{h.tarih || "—"} · {h.kaynak}</div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, color: h.tip === "gelir" ? "#065F46" : "#B91C1C" }}>{h.tip === "gelir" ? "+" : "-"}{TL(h.tutar)}</div>
          </div>
        ))}
        {nakitHareketler.length > 6 && (
          <button onClick={() => navigate("/islemler")} style={{ width: "100%", padding: "12px", background: "none", border: "none", borderTop: `1px solid ${C.border}`, color: "#92400E", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Tüm işlemleri gör (aylık) →</button>
        )}
      </div>
    </div>
  );
}
