import { TL, today, gunFark } from "../utils/format";
import Btn from "../components/Btn";
import VadeRozet from "../components/VadeRozet";
import HesapSecici from "../components/HesapSecici";

export default function OdemelerPage({ x }) {
  const {
    gecikmisToplam, buHaftaCikis, toplamCikis, toplamGiris,
    odemeFiltre, setOdemeFiltre, odemeSatirlari, form, f,
    setBorclar, setAlacaklar, hesaplar,
  } = x;

  return (
    <div>
      <div className="sr-grid tight">
        {[
          { label: "Gecikmiş ödeme", val: gecikmisToplam, cls: "red" },
          { label: "Bu hafta ödenecek", val: buHaftaCikis, cls: "amber" },
          { label: "Toplam borç kalan", val: toplamCikis, cls: "plain-red" },
          { label: "Toplam tahsilat kalan", val: toplamGiris, cls: "plain-green" },
        ].map((k) => (
          <div key={k.label} className={`sr-stat ${k.cls}`}>
            <div className="lbl">{k.label}</div>
            <div className="val">{TL(k.val)}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { id: "all", label: "Tümü" },
          { id: "cikis", label: "Ödeyeceklerim" },
          { id: "giris", label: "Tahsil edeceklerim" },
          { id: "gecikmis", label: "Gecikmiş" },
        ].map((fl) => (
          <button key={fl.id} onClick={() => setOdemeFiltre(fl.id)} className={`sr-chip${odemeFiltre === fl.id ? " active" : ""}`}>{fl.label}</button>
        ))}
      </div>

      <div className="sr-card">
        <div className="sr-section-head">
          <span className="title">Ödeme & Tahsilat Listesi</span>
          <span className="hint">En acil üstte</span>
        </div>
        {(() => {
          const list = odemeSatirlari.filter((r) => {
            if (odemeFiltre === "cikis") return r.yon === "cikis";
            if (odemeFiltre === "giris") return r.yon === "giris";
            if (odemeFiltre === "gecikmis") return (gunFark(r.vade) ?? 99) < 0;
            return true;
          });
          if (list.length === 0) return <div className="sr-empty lg">Bu filtrede bekleyen ödeme yok</div>;
          return list.map((r) => {
            const cikis = r.yon === "cikis";
            const anahtar = `oc_${r.tur}_${r.id}`;
            const tanahtar = `oct_${r.tur}_${r.id}`;
            return (
              <div key={`${r.tur}_${r.id}`} style={{ padding: "14px 20px", borderBottom: "1px solid #E8E5DC", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: cikis ? "#B91C1C" : "#059669", minHeight: 36 }}/>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{r.ad}</span>
                    {r.acil && <span className="sr-badge" style={{ background: "#FEE2E2", color: "#B91C1C" }}>⚠ Acil</span>}
                    <VadeRozet vade={r.vade}/>
                  </div>
                  <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>Kalan {TL(r.kalan)} / toplam {TL(r.toplam)}</div>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="number" placeholder={cikis ? "Ödeme" : "Tahsilat"} className="sr-input auto" style={{ width: 110 }} value={form[anahtar] || ""} onChange={(e) => f(anahtar, e.target.value)}/>
                  <input type="date" className="sr-input auto" style={{ width: 140 }} value={form[tanahtar] || today()} onChange={(e) => f(tanahtar, e.target.value)}/>
                  <HesapSecici hesaplar={hesaplar} value={form[`${anahtar}_h`]} onChange={(v) => f(`${anahtar}_h`, v)}/>
                  <Btn small variant={cikis ? "red" : "green"} onClick={() => {
                    const tutar = +form[anahtar] || 0; if (!tutar) return;
                    const trh = form[tanahtar] || today();
                    const hesap = form[`${anahtar}_h`] || hesaplar[0];
                    if (cikis) setBorclar((p) => p.map((x2) => x2.id === r.id ? { ...x2, odeme: [...x2.odeme, { tutar, tarih: trh, hesap }] } : x2));
                    else setAlacaklar((p) => p.map((x2) => x2.id === r.id ? { ...x2, tahsilat: [...x2.tahsilat, { tutar, tarih: trh, hesap }] } : x2));
                    f(anahtar, "");
                  }}>{cikis ? "− Öde" : "+ Tahsil et"}</Btn>
                </div>
              </div>
            );
          });
        })()}
      </div>
      <div style={{ fontSize: 12, color: "#999", marginTop: 12, textAlign: "center" }}>
        Buraya girdiğin her ödeme/tahsilat kasaya otomatik işlenir. Vade tarihini alacak/borç sekmelerinden girebilirsin.
      </div>
    </div>
  );
}
