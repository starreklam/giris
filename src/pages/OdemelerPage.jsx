import { C, inp } from "../theme";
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Gecikmiş ödeme", val: gecikmisToplam, color: "#B91C1C", bg: "#FEE2E2", border: "#FECACA" },
          { label: "Bu hafta ödenecek", val: buHaftaCikis, color: "#92400E", bg: "#FEF3C7", border: "#FDE68A" },
          { label: "Toplam borç kalan", val: toplamCikis, color: "#B91C1C", bg: "#fff", border: C.border },
          { label: "Toplam tahsilat kalan", val: toplamGiris, color: "#065F46", bg: "#fff", border: C.border },
        ].map((k) => (
          <div key={k.label} style={{ background: k.bg, border: `1px solid ${k.border}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, color: k.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: k.color, letterSpacing: "-0.5px" }}>{TL(k.val)}</div>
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
          <button key={fl.id} onClick={() => setOdemeFiltre(fl.id)} style={{
            background: odemeFiltre === fl.id ? "#FFC107" : "#fff",
            border: `1px solid ${odemeFiltre === fl.id ? "#FFC107" : C.border}`,
            borderRadius: 8, padding: "7px 16px", fontSize: 13, fontWeight: odemeFiltre === fl.id ? 700 : 400, cursor: "pointer",
          }}>{fl.label}</button>
        ))}
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Ödeme & Tahsilat Listesi</span>
          <span style={{ fontSize: 12, color: C.light }}>En acil üstte</span>
        </div>
        {(() => {
          const list = odemeSatirlari.filter((r) => {
            if (odemeFiltre === "cikis") return r.yon === "cikis";
            if (odemeFiltre === "giris") return r.yon === "giris";
            if (odemeFiltre === "gecikmis") return (gunFark(r.vade) ?? 99) < 0;
            return true;
          });
          if (list.length === 0) return <div style={{ padding: 36, textAlign: "center", color: C.light, fontSize: 13 }}>Bu filtrede bekleyen ödeme yok</div>;
          return list.map((r) => {
            const cikis = r.yon === "cikis";
            const anahtar = `oc_${r.tur}_${r.id}`;
            const tanahtar = `oct_${r.tur}_${r.id}`;
            return (
              <div key={`${r.tur}_${r.id}`} style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: cikis ? "#B91C1C" : "#059669", minHeight: 36 }}/>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{r.ad}</span>
                    {r.acil && <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>⚠ Acil</span>}
                    <VadeRozet vade={r.vade}/>
                  </div>
                  <div style={{ fontSize: 12, color: C.light, marginTop: 3 }}>Kalan {TL(r.kalan)} / toplam {TL(r.toplam)}</div>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="number" placeholder={cikis ? "Ödeme" : "Tahsilat"} style={{ ...inp, width: 110 }} value={form[anahtar] || ""} onChange={(e) => f(anahtar, e.target.value)}/>
                  <input type="date" style={{ ...inp, width: 140 }} value={form[tanahtar] || today()} onChange={(e) => f(tanahtar, e.target.value)}/>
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
      <div style={{ fontSize: 12, color: C.light, marginTop: 12, textAlign: "center" }}>
        Buraya girdiğin her ödeme/tahsilat kasaya otomatik işlenir. Vade tarihini alacak/borç sekmelerinden girebilirsin.
      </div>
    </div>
  );
}
