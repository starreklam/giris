import { C, inp } from "../theme";
import { TL, today, ayStr, suAy } from "../utils/format";
import Btn from "../components/Btn";
import HesapSecici from "../components/HesapSecici";

export default function OrtaklarPage({ x }) {
  const { seciliAy, setSeciliAy, ortaklar, setOrtaklar, ortakNetDurum, form, f, hesaplar } = x;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <button onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() - 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>‹</button>
        <div style={{ fontSize: 15, fontWeight: 700, minWidth: 130, textAlign: "center" }}>{ayStr(seciliAy)}</div>
        <button onClick={() => { const d = new Date(seciliAy + "-01"); d.setMonth(d.getMonth() + 1); setSeciliAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>›</button>
        {seciliAy !== suAy() && <button onClick={() => setSeciliAy(suAy())} style={{ background: "#FFF9E6", border: "1px solid #FFC107", borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer", color: "#92400E", fontWeight: 600 }}>Bu aya dön</button>}
      </div>

      {ortaklar.map((o) => {
        const ayAldi = (o.aldi || []).filter((x2) => (x2.tarih || "").startsWith(seciliAy));
        const ayHarcadi = (o.harcadi || []).filter((x2) => (x2.tarih || "").startsWith(seciliAy));
        const topAldi = ayAldi.reduce((s, x2) => s + (+x2.tutar || 0), 0);
        const topHarcadi = ayHarcadi.reduce((s, x2) => s + (+x2.tutar || 0), 0);
        const tumZamanlar = ortakNetDurum.find((n) => n.id === o.id) || { net: 0, toplamAldi: 0, toplamHarcadi: 0 };
        const ekle = (alan) => {
          const tutar = +form[`ort_${alan}_${o.id}`] || 0; if (!tutar) return;
          const kayit = { tutar, tarih: form[`ort_${alan}_t_${o.id}`] || today(), aciklama: form[`ort_${alan}_a_${o.id}`] || "", ...(alan === "aldi" ? { hesap: form[`ort_${alan}_h_${o.id}`] || hesaplar[0] } : {}) };
          setOrtaklar((p) => p.map((x2) => x2.id === o.id ? { ...x2, [alan]: [...(x2[alan] || []), kayit] } : x2));
          f(`ort_${alan}_${o.id}`, ""); f(`ort_${alan}_a_${o.id}`, "");
        };
        const sil = (alan, idx) => setOrtaklar((p) => p.map((x2) => {
          if (x2.id !== o.id) return x2;
          const arr = [...(x2[alan] || [])];
          const gercekIdx = (alan === "aldi" ? ayAldi : ayHarcadi)[idx];
          return { ...x2, [alan]: arr.filter((it) => it !== gercekIdx) };
        }));
        return (
          <div key={o.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{o.ad}</div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, color: C.light }}>{tumZamanlar.net >= 0 ? "Şirketin ona borcu (tüm zamanlar)" : "Onun şirkete borcu (tüm zamanlar)"}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: tumZamanlar.net >= 0 ? "#065F46" : "#B91C1C" }}>{TL(Math.abs(tumZamanlar.net))}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.light, marginBottom: 16, padding: "10px 14px", background: "#FAFAF8", borderRadius: 8 }}>
              Şirket için toplam <b>{TL(tumZamanlar.toplamHarcadi)}</b> harcamış, kasadan/hesaptan toplam <b>{TL(tumZamanlar.toplamAldi)}</b> almış.
              {tumZamanlar.net > 0 ? " Aradaki fark ona ödenmemiş — şirketin ona borcu var." : tumZamanlar.net < 0 ? " Aldığı, harcadığından fazla — o şirkete borçlu." : " Hesap tam kapanmış, borç yok."}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 8 }}>
              <div style={{ background: "#FEE2E2", border: "1px solid #FECACA", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: "#B91C1C", fontWeight: 700, marginBottom: 4 }}>BU AY KASADAN ALDIĞI</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#B91C1C" }}>{TL(topAldi)}</div>
              </div>
              <div style={{ background: "#D1FAE5", border: "1px solid #A7F3D0", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: "#065F46", fontWeight: 700, marginBottom: 4 }}>BU AY ŞİRKET İÇİN HARCADIĞI</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#065F46" }}>{TL(topHarcadi)}</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: C.light, marginBottom: 16 }}>"Kasadan aldığı" gerçek nakit çıkışıdır (Hesaplar sayfasına yansır). "Şirket için harcadığı" onun kendi cebinden ödediği masraftır — kasadan/bankadan hiçbir hesaba düşülmez, sadece yukarıdaki borç durumuna eklenir.</div>

            {[
              { alan: "aldi", baslik: "Kasadan aldığı", renk: "#B91C1C", vari: "red", kayitlar: ayAldi, isaret: "−" },
              { alan: "harcadi", baslik: "Şirket için harcadığı", renk: "#065F46", vari: "green", kayitlar: ayHarcadi, isaret: "+" },
            ].map((k) => (
              <div key={k.alan} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: k.renk, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.4px" }}>{k.baslik}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  <input type="number" placeholder="Tutar" style={{ ...inp, flex: "1 1 90px", minWidth: 90 }} value={form[`ort_${k.alan}_${o.id}`] || ""} onChange={(e) => f(`ort_${k.alan}_${o.id}`, e.target.value)}/>
                  <input type="text" placeholder="Açıklama (ne için?)" style={{ ...inp, flex: "2 1 140px", minWidth: 120 }} value={form[`ort_${k.alan}_a_${o.id}`] || ""} onChange={(e) => f(`ort_${k.alan}_a_${o.id}`, e.target.value)}/>
                  <input type="date" style={{ ...inp, flex: "1 1 130px", minWidth: 130 }} value={form[`ort_${k.alan}_t_${o.id}`] || today()} onChange={(e) => f(`ort_${k.alan}_t_${o.id}`, e.target.value)}/>
                  {k.alan === "aldi" && <HesapSecici hesaplar={hesaplar} value={form[`ort_${k.alan}_h_${o.id}`]} onChange={(v) => f(`ort_${k.alan}_h_${o.id}`, v)}/>}
                  <Btn small variant={k.vari} onClick={() => ekle(k.alan)}>+ Ekle</Btn>
                </div>
                {k.kayitlar.length > 0 && k.kayitlar.map((x2, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "#F7F7F5", borderRadius: 6, marginBottom: 4, fontSize: 13, gap: 8 }}>
                    <span style={{ color: C.mid, minWidth: 74 }}>{x2.tarih || "—"}{x2.hesap ? ` · ${x2.hesap}` : ""}</span>
                    <span style={{ flex: 1, color: C.text }}>{x2.aciklama || "—"}</span>
                    <span style={{ fontWeight: 700, color: k.renk }}>{k.isaret}{TL(x2.tutar)}</span>
                    <button onClick={() => sil(k.alan, i)} style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ fontSize: 12, color: C.light, textAlign: "center", marginTop: 4 }}>
        Ortakların hareketleri kasaya otomatik işlenir. Aylar arası ‹ › ile gezinebilirsin.
      </div>
    </div>
  );
}
