import { FileText } from "lucide-react";
import { TL, ayStr, oncekiAy } from "../utils/format";
import Btn from "../components/Btn";

export default function RaporPage({ x }) {
  const {
    rapAy, setRapAy, rapor, oncekiRapor, rapGorunum, setRapGorunum,
    acikGrup, setAcikGrup, pdfAylikIslemler, pdfCariRapor,
  } = x;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap", justifyContent: "space-between" }}>
        <div className="sr-month-nav" style={{ marginBottom: 0 }}>
          <button className="arrow" onClick={() => setRapAy(oncekiAy(rapAy))}>‹</button>
          <div className="label">{ayStr(rapAy)}</div>
          <button className="arrow" onClick={() => { const d = new Date(rapAy + "-01"); d.setMonth(d.getMonth() + 1); setRapAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>›</button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Btn small variant="ghost" onClick={() => pdfAylikIslemler(rapAy)}><FileText size={13}/> {ayStr(rapAy)} PDF</Btn>
          <Btn small variant="ghost" onClick={pdfCariRapor}><FileText size={13}/> Alacak & Borç PDF</Btn>
        </div>
      </div>

      <div className="sr-grid">
        {[
          { label: "Gelir", val: rapor.gelir, onc: oncekiRapor.gelir, color: "#065F46" },
          { label: "Gider", val: rapor.gider, onc: oncekiRapor.gider, color: "#B91C1C" },
          { label: "Net (kâr/zarar)", val: rapor.net, onc: oncekiRapor.net, color: rapor.net >= 0 ? "#065F46" : "#B91C1C" },
        ].map((k) => {
          const fark = k.val - k.onc;
          return (
            <div key={k.label} className="sr-stat plain pad-lg">
              <div className="lbl">{k.label}</div>
              <div className="val" style={{ color: k.color }}>{TL(k.val)}</div>
              {k.onc !== 0 && (
                <div className="hint" style={{ color: fark >= 0 ? "#065F46" : "#B91C1C" }}>
                  {fark >= 0 ? "▲" : "▼"} {TL(Math.abs(fark))} geçen aya göre
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        {[
          { id: "kategori", label: "Kategoriye göre" },
          { id: "kaynak", label: "Kaynağa göre" },
          { id: "ortak", label: "Ortak bazında" },
          { id: "gelir", label: "Gelir kaynağı" },
        ].map((g) => (
          <button key={g.id} onClick={() => { setRapGorunum(g.id); setAcikGrup(null); }} className={`sr-chip${rapGorunum === g.id ? " active" : ""}`}>{g.label}</button>
        ))}
      </div>

      <div className="sr-card">
        <div className="sr-section-head" style={{ display: "block" }}>
          <span className="title">{ayStr(rapAy)} — {rapGorunum === "gelir" ? "Gelir Dağılımı" : rapGorunum === "ortak" ? "Ortak Harcamaları" : "Gider Dağılımı"}</span>
          <span className="hint" style={{ marginLeft: 8 }}>satıra tıkla → detay</span>
        </div>
        {(() => {
          const veri = rapGorunum === "kategori" ? rapor.kategoriler
            : rapGorunum === "kaynak" ? rapor.kaynaklar
            : rapGorunum === "ortak" ? rapor.ortakGider
            : rapor.gelirKaynak;
          const toplam = rapGorunum === "gelir" ? rapor.gelir : rapor.gider;
          const anahtarlar = Object.entries(veri).sort((a, b) => b[1].toplam - a[1].toplam);
          if (anahtarlar.length === 0) return <div className="sr-empty">Bu ay için kayıt yok</div>;
          return anahtarlar.map(([ad, grup]) => {
            const pct = toplam > 0 ? Math.round((grup.toplam / toplam) * 100) : 0;
            const acik = acikGrup === `${rapGorunum}_${ad}`;
            const renk = rapGorunum === "gelir" ? "#059669" : "#FFC107";
            return (
              <div key={ad} style={{ borderBottom: "1px solid #E8E5DC" }}>
                <div onClick={() => setAcikGrup(acik ? null : `${rapGorunum}_${ad}`)} style={{ padding: "12px 20px", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, alignItems: "center" }}>
                    <span style={{ fontWeight: 600 }}>{acik ? "▾" : "▸"} {ad} <span style={{ color: "#999", fontWeight: 400, fontSize: 12 }}>({grup.kayitlar.length})</span></span>
                    <span style={{ fontWeight: 700 }}>{TL(grup.toplam)} <span style={{ color: "#999", fontWeight: 400 }}>· %{pct}</span></span>
                  </div>
                  <div className="sr-progress-track"><div className="sr-progress-fill" style={{ width: `${pct}%`, background: renk }}/></div>
                </div>
                {acik && (
                  <div style={{ padding: "4px 20px 14px", background: "#FAFAF8" }}>
                    {grup.kayitlar.slice().sort((a, b) => (b.tarih || "").localeCompare(a.tarih || "")).map((y, i) => (
                      <div key={i} className="sr-detail-row">
                        <span style={{ color: "#666", minWidth: 74 }}>{y.tarih || "—"}</span>
                        <span style={{ flex: 1 }}>{y.aciklama}</span>
                        <span style={{ fontWeight: 700, color: rapGorunum === "gelir" ? "#065F46" : "#B91C1C" }}>{rapGorunum === "gelir" ? "+" : "-"}{TL(y.tutar)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}
