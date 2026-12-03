import { useState } from "react";
import { TL, today, ayStr, suAy } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import HesapSecici from "../components/HesapSecici";

export default function PersonelPage({ x }) {
  const { seciliAy, setSeciliAy, personel, setPersonel, setModal, form, f, hesaplar } = x;
  const [kaldirModu, setKaldirModu] = useState(false);
  const [seciliIdler, setSeciliIdler] = useState([]);

  const kaldirModunuAcKapat = () => {
    setKaldirModu((prev) => !prev);
    setSeciliIdler([]);
  };

  const secimDegistir = (id) => {
    setSeciliIdler((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const secilileriKaldir = () => {
    if (seciliIdler.length === 0) return;
    if (window.confirm(`Seçili ${seciliIdler.length} personeli kaldırmak istediğine emin misin?`)) {
      setPersonel((prev) => prev.filter((item) => !seciliIdler.includes(item.id)));
      setSeciliIdler([]);
      setKaldirModu(false);
    }
  };

  return (
    <div>
      <div className="sr-month-nav">
        <button className="arrow" onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() - 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>‹</button>
        <div className="label">{ayStr(seciliAy)}</div>
        <button className="arrow" onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() + 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>›</button>
        {seciliAy !== suAy() && <button className="today-btn" onClick={() => setSeciliAy(suAy())}>Bu aya dön</button>}
      </div>

      <div className="sr-grid two tight">
        <div className="sr-stat amber">
          <div className="lbl">{ayStr(seciliAy).toUpperCase()} TOPLAM</div>
          <div className="val">{TL(personel.reduce((s, p) => { const ay = p.aylar[seciliAy] || { maas: p.maas, avans: 0, prim: 0, odemeler: [] }; const g = { maas: p.maas, avans: 0, prim: 0, odemeler: [], ...ay }; return s + (+g.maas || 0) + (+g.avans || 0) + (p.prim ? (+g.prim || 0) : 0); }, 0))}</div>
        </div>
        <div className="sr-stat green">
          <div className="lbl">ÖDENEN</div>
          <div className="val">{TL(personel.reduce((s, p) => { const ay = p.aylar[seciliAy] || { odemeler: [] }; return s + (ay.odemeler || []).reduce((x2, o) => x2 + (+o.tutar || 0), 0); }, 0))}</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 12 }}>
        {kaldirModu && seciliIdler.length > 0 && (
          <Btn small onClick={secilileriKaldir}>Seçilenleri Kaldır ({seciliIdler.length})</Btn>
        )}
        <Btn small onClick={kaldirModunuAcKapat}>{kaldirModu ? "Vazgeç" : "Kaldır"}</Btn>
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
          <div key={p.id} className="sr-card" style={{ padding: 20, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                {kaldirModu && (
                  <input
                    type="checkbox"
                    checked={seciliIdler.includes(p.id)}
                    onChange={() => secimDegistir(p.id)}
                    style={{ width: 16, height: 16, marginTop: 3, cursor: "pointer" }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{p.ad}</div>
                  {p.prim && <div style={{ fontSize: 11, color: "#E6A800", marginTop: 2 }}>★ Primli çalışan</div>}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#92400E" }}>{TL(toplam)}</div>
                <div style={{ fontSize: 12, color: "#999" }}>bu ay toplam</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
              {[{ label: "Maaş", key: "maas" }, { label: "Mesai", key: "avans" }, ...(p.prim ? [{ label: "Prim", key: "prim" }] : [])].map((item) => (
                <div key={item.key}>
                  <div style={{ fontSize: 11, color: "#999", marginBottom: 4 }}>{item.label}</div>
                  <input type="number" value={guncelAy[item.key] || ""} onChange={(e) => setAy({ [item.key]: +e.target.value || 0 })} className="sr-input auto" style={{ width: 120, fontSize: 15, fontWeight: 700 }}/>
                </div>
              ))}
            </div>
            <KalanBar toplam={toplam} odenen={odenen}/>
            {(guncelAy.odemeler || []).length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div className="sr-detail-label">Ödeme Geçmişi</div>
                {(guncelAy.odemeler || []).map((o, i) => (
                  <div key={i} className="sr-detail-row" style={{ background: "#F7F7F5" }}>
                    <span style={{ color: "#666" }}>{o.tarih || "—"}{o.hesap ? ` · ${o.hesap}` : ""}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 700, color: "#065F46" }}>+{TL(o.tutar)}</span>
                      <button onClick={() => { if (window.confirm("Bu ödemeyi silmek istediğine emin misin?")) odemeSil(i); }} title="Ödemeyi sil" className="sr-icon-btn" style={{ color: "#B91C1C", fontSize: 15, padding: 0 }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {kalan > 0 && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}>
                <input type="number" placeholder="Ödeme tutarı" className="sr-input auto" style={{ width: 150 }} value={form[`per_${p.id}`] || ""} onChange={(e) => f(`per_${p.id}`, e.target.value)}/>
                <input type="date" className="sr-input auto" style={{ width: 145 }} value={form[`per_tarih_${p.id}`] || today()} onChange={(e) => f(`per_tarih_${p.id}`, e.target.value)}/>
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
