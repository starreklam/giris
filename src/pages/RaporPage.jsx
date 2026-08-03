import { FileText } from "lucide-react";
import { C } from "../theme";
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
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => setRapAy(oncekiAy(rapAy))} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>‹</button>
          <div style={{ fontSize: 15, fontWeight: 700, minWidth: 130, textAlign: "center" }}>{ayStr(rapAy)}</div>
          <button onClick={() => { const d = new Date(rapAy + "-01"); d.setMonth(d.getMonth() + 1); setRapAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>›</button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Btn small variant="ghost" onClick={() => pdfAylikIslemler(rapAy)}><FileText size={13}/> {ayStr(rapAy)} PDF</Btn>
          <Btn small variant="ghost" onClick={pdfCariRapor}><FileText size={13}/> Alacak & Borç PDF</Btn>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16, marginBottom: 20 }}>
        {[
          { label: "Gelir", val: rapor.gelir, onc: oncekiRapor.gelir, color: "#065F46" },
          { label: "Gider", val: rapor.gider, onc: oncekiRapor.gider, color: "#B91C1C" },
          { label: "Net (kâr/zarar)", val: rapor.net, onc: oncekiRapor.net, color: rapor.net >= 0 ? "#065F46" : "#B91C1C" },
        ].map((k) => {
          const fark = k.val - k.onc;
          return (
            <div key={k.label} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px" }}>
              <div style={{ fontSize: 11, color: C.light, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>{k.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: k.color, letterSpacing: "-1px" }}>{TL(k.val)}</div>
              {k.onc !== 0 && (
                <div style={{ fontSize: 12, color: fark >= 0 ? "#065F46" : "#B91C1C", marginTop: 4 }}>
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
          <button key={g.id} onClick={() => { setRapGorunum(g.id); setAcikGrup(null); }} style={{
            background: rapGorunum === g.id ? "#FFC107" : "#fff",
            border: `1px solid ${rapGorunum === g.id ? "#FFC107" : C.border}`,
            borderRadius: 8, padding: "7px 14px", fontSize: 13, fontWeight: rapGorunum === g.id ? 700 : 400, cursor: "pointer",
          }}>{g.label}</button>
        ))}
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, fontSize: 13, fontWeight: 700 }}>
          {ayStr(rapAy)} — {rapGorunum === "gelir" ? "Gelir Dağılımı" : rapGorunum === "ortak" ? "Ortak Harcamaları" : "Gider Dağılımı"}
          <span style={{ fontSize: 11, color: C.light, fontWeight: 400, marginLeft: 8 }}>satıra tıkla → detay</span>
        </div>
        {(() => {
          const veri = rapGorunum === "kategori" ? rapor.kategoriler
            : rapGorunum === "kaynak" ? rapor.kaynaklar
            : rapGorunum === "ortak" ? rapor.ortakGider
            : rapor.gelirKaynak;
          const toplam = rapGorunum === "gelir" ? rapor.gelir : rapor.gider;
          const anahtarlar = Object.entries(veri).sort((a, b) => b[1].toplam - a[1].toplam);
          if (anahtarlar.length === 0) return <div style={{ padding: 28, textAlign: "center", color: C.light, fontSize: 13 }}>Bu ay için kayıt yok</div>;
          return anahtarlar.map(([ad, grup]) => {
            const pct = toplam > 0 ? Math.round((grup.toplam / toplam) * 100) : 0;
            const acik = acikGrup === `${rapGorunum}_${ad}`;
            const renk = rapGorunum === "gelir" ? "#059669" : "#FFC107";
            return (
              <div key={ad} style={{ borderBottom: `1px solid ${C.border}` }}>
                <div onClick={() => setAcikGrup(acik ? null : `${rapGorunum}_${ad}`)} style={{ padding: "12px 20px", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, alignItems: "center" }}>
                    <span style={{ fontWeight: 600 }}>{acik ? "▾" : "▸"} {ad} <span style={{ color: C.light, fontWeight: 400, fontSize: 12 }}>({grup.kayitlar.length})</span></span>
                    <span style={{ fontWeight: 700 }}>{TL(grup.toplam)} <span style={{ color: C.light, fontWeight: 400 }}>· %{pct}</span></span>
                  </div>
                  <div style={{ background: "#E5E7EB", borderRadius: 4, height: 6, overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: renk }}/></div>
                </div>
                {acik && (
                  <div style={{ padding: "4px 20px 14px", background: "#FAFAF8" }}>
                    {grup.kayitlar.slice().sort((a, b) => (b.tarih || "").localeCompare(a.tarih || "")).map((y, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "#fff", borderRadius: 6, marginBottom: 4, fontSize: 13, gap: 8 }}>
                        <span style={{ color: C.mid, minWidth: 74 }}>{y.tarih || "—"}</span>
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
