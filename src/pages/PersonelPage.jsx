import { C, inp } from "../theme";
import { TL, today, ayStr, suAy } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import HesapSecici from "../components/HesapSecici";

export default function PersonelPage({ x }) {
  const { seciliAy, setSeciliAy, personel, setPersonel, setModal, form, f, hesaplar } = x;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <button onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() - 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>‹</button>
        <div style={{ fontSize: 15, fontWeight: 700, minWidth: 130, textAlign: "center" }}>{ayStr(seciliAy)}</div>
        <button onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() + 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>›</button>
        {seciliAy !== suAy() && <button onClick={() => setSeciliAy(suAy())} style={{ background: "#FFF9E6", border: "1px solid #FFC107", borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer", color: "#92400E", fontWeight: 600 }}>Bu aya dön</button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#92400E", fontWeight: 700, marginBottom: 4 }}>{ayStr(seciliAy).toUpperCase()} TOPLAM</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#92400E" }}>{TL(personel.reduce((s, p) => { const ay = p.aylar[seciliAy] || { maas: p.maas, avans: 0, prim: 0, odemeler: [] }; const g = { maas: p.maas, avans: 0, prim: 0, odemeler: [], ...ay }; return s + (+g.maas || 0) + (+g.avans || 0) + (p.prim ? (+g.prim || 0) : 0); }, 0))}</div>
        </div>
        <div style={{ background: "#D1FAE5", border: "1px solid #A7F3D0", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#065F46", fontWeight: 700, marginBottom: 4 }}>ÖDENEN</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065F46" }}>{TL(personel.reduce((s, p) => { const ay = p.aylar[seciliAy] || { odemeler: [] }; return s + (ay.odemeler || []).reduce((x2, o) => x2 + (+o.tutar || 0), 0); }, 0))}</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <Btn small onClick={() => setModal("yeniPersonel")}>+ Personel Ekle</Btn>
      </div>

      {personel.map((p) => {
        const ay = p.aylar[seciliAy] || { maas: p.maas, avans: 0, prim: 0, odemeler: [] };
        const guncelAy = { maas: p.maas, avans: 0, prim: 0, odemeler: [], ...ay };
        const toplam = (+guncelAy.maas || 0) + (+guncelAy.avans || 0) + (p.prim ? (+guncelAy.prim || 0) : 0);
        const odenen = (guncelAy.odemeler || []).reduce((s, o) => s + (+o.tutar || 0), 0);
        const kalan = toplam - odenen;
        const setAy = (data) => setPersonel((prev) => prev.map((x2) => x2.id === p.id ? { ...x2, aylar: { ...x2.aylar, [seciliAy]: { ...guncelAy, ...data } } } : x2));
        const odemeSil = (idx) => setAy({ odemeler: (guncelAy.odemeler || []).filter((_, i) => i !== idx) });
        return (
          <div key={p.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "20px", marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{p.ad}</div>
                {p.prim && <div style={{ fontSize: 11, color: "#E6A800", marginTop: 2 }}>★ Primli çalışan</div>}
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#92400E" }}>{TL(toplam)}</div>
                <div style={{ fontSize: 12, color: C.light }}>bu ay toplam</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
              {[{ label: "Maaş", key: "maas" }, { label: "Mesai", key: "avans" }, ...(p.prim ? [{ label: "Prim", key: "prim" }] : [])].map((item) => (
                <div key={item.key}>
                  <div style={{ fontSize: 11, color: C.light, marginBottom: 4 }}>{item.label}</div>
                  <input type="number" value={guncelAy[item.key] || ""} onChange={(e) => setAy({ [item.key]: +e.target.value || 0 })} style={{ ...inp, width: 120, fontSize: 15, fontWeight: 700 }}/>
                </div>
              ))}
            </div>
            <KalanBar toplam={toplam} odenen={odenen}/>
            {(guncelAy.odemeler || []).length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Ödeme Geçmişi</div>
                {(guncelAy.odemeler || []).map((o, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: "#F7F7F5", borderRadius: 6, marginBottom: 4, fontSize: 13 }}>
                    <span style={{ color: C.mid }}>{o.tarih || "—"}{o.hesap ? ` · ${o.hesap}` : ""}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 700, color: "#065F46" }}>+{TL(o.tutar)}</span>
                      <button onClick={() => { if (window.confirm("Bu ödemeyi silmek istediğine emin misin?")) odemeSil(i); }} title="Ödemeyi sil" style={{ background: "none", border: "none", color: "#B91C1C", cursor: "pointer", fontSize: 15, padding: 0, lineHeight: 1 }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {kalan > 0 && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}>
                <input type="number" placeholder="Ödeme tutarı" style={{ ...inp, width: 150 }} value={form[`per_${p.id}`] || ""} onChange={(e) => f(`per_${p.id}`, e.target.value)}/>
                <input type="date" style={{ ...inp, width: 145 }} value={form[`per_tarih_${p.id}`] || today()} onChange={(e) => f(`per_tarih_${p.id}`, e.target.value)}/>
                <HesapSecici hesaplar={hesaplar} value={form[`per_hesap_${p.id}`]} onChange={(v) => f(`per_hesap_${p.id}`, v)}/>
                <Btn small variant="green" onClick={() => {
                  const tutar = +form[`per_${p.id}`] || 0; if (!tutar) return;
                  const hesap = form[`per_hesap_${p.id}`] || hesaplar[0];
                  setAy({ odemeler: [...(guncelAy.odemeler || []), { tutar, tarih: form[`per_tarih_${p.id}`] || today(), hesap }] });
                  f(`per_${p.id}`, "");
                }}>+ Ödeme Ekle</Btn>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
