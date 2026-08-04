import { FileText } from "lucide-react";
import { TL, ayStr } from "../utils/format";
import Btn from "../components/Btn";

export default function IslemlerPage({ x }) {
  const {
    nakitGiris, nakitCikis, netKasa, hareketAylik, hesaplar,
    setForm, setModal, silOnay, setSilOnay, setIslemler, pdfAylikIslemler,
  } = x;

  return (
    <div>
      <div className="sr-grid three tight">
        {[
          { label: "Nakit Giriş", val: nakitGiris, color: "#065F46" },
          { label: "Nakit Çıkış", val: nakitCikis, color: "#B91C1C" },
          { label: "Net", val: netKasa, color: netKasa >= 0 ? "#065F46" : "#B91C1C" },
        ].map((k) => (
          <div key={k.label} className="sr-card" style={{ padding: "14px 16px" }}>
            <div style={{ fontSize: 11, color: "#999", marginBottom: 4 }}>{k.label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{TL(k.val)}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16, gap: 8 }}>
        <Btn small variant="green" onClick={() => { setForm({ tip: "gelir" }); setModal("yeniIslem"); }}>+ Gelir</Btn>
        <Btn small variant="red" onClick={() => { setForm({ tip: "gider" }); setModal("yeniIslem"); }}>+ Gider</Btn>
      </div>

      {hareketAylik.length === 0 ? (
        <div className="sr-card sr-empty lg">Henüz hiç işlem yok.</div>
      ) : hareketAylik.map((grup) => (
        <div key={grup.ay} className="sr-card" style={{ overflow: "hidden", marginBottom: 16 }}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid #E8E5DC", background: "#FAFAF8", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 800 }}>{grup.ay === "tarihsiz" ? "Tarihsiz" : ayStr(grup.ay)}</span>
            <div style={{ display: "flex", gap: 14, alignItems: "center", fontSize: 12 }}>
              <span style={{ color: "#065F46", fontWeight: 700 }}>+{TL(grup.gelir)}</span>
              <span style={{ color: "#B91C1C", fontWeight: 700 }}>-{TL(grup.gider)}</span>
              <span style={{ color: "#666", fontWeight: 700 }}>Net {TL(grup.gelir - grup.gider)}</span>
              {grup.ay !== "tarihsiz" && (
                <button onClick={() => pdfAylikIslemler(grup.ay)} title="Bu ayı PDF olarak indir" style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "1px solid #E8E5DC", borderRadius: 6, padding: "3px 9px", fontSize: 11, cursor: "pointer", color: "#666" }}>
                  <FileText size={12}/> PDF
                </button>
              )}
            </div>
          </div>
          {grup.list.map((h, i) => (
            <div key={h.id ? `i_${h.id}` : `${grup.ay}_${i}`} className="sr-row">
              <div className={`dot ${h.tip === "gelir" ? "green" : "red"}`}/>
              <div style={{ fontSize: 13, color: "#999", minWidth: 80 }}>{h.tarih || "—"}</div>
              <div className="main">
                <div className="desc">{h.aciklama || "—"}</div>
                <div className="meta lg">{h.kaynak} · {h.hesap || hesaplar[0]}{h.kategori ? ` · ${h.kategori}` : ""}</div>
              </div>
              <div className={`amount ${h.tip === "gelir" ? "green" : "red"}`}>{h.tip === "gelir" ? "+" : "-"}{TL(h.tutar)}</div>
              {h.id != null && (
                silOnay === `i_${h.id}` ? (
                  <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    <button onClick={() => { setIslemler((p) => p.filter((x2) => x2.id !== h.id)); setSilOnay(null); }} style={{ background: "#B91C1C", border: "none", borderRadius: 6, padding: "4px 8px", color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>Sil</button>
                    <button onClick={() => setSilOnay(null)} style={{ background: "#F3F4F6", border: "none", borderRadius: 6, padding: "4px 8px", color: "#555", cursor: "pointer", fontSize: 11 }}>İptal</button>
                  </span>
                ) : (
                  <button onClick={() => setSilOnay(`i_${h.id}`)} className="sr-icon-btn" style={{ fontSize: 18, lineHeight: 1 }}>×</button>
                )
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
