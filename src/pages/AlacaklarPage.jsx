import { TL, today, ayStr, ayKisa, suAy, gunFark } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import VadeRozet from "../components/VadeRozet";
import HesapSecici from "../components/HesapSecici";

/* Vadesi yakın en üstte, vadesiz kalemler en altta (kalan tutara göre) — Ödemeler
   sayfasıyla aynı, standart sıralama. */
function vadeyeGoreSirala(list) {
  return [...list].sort((a, b) => {
    const kalanA = a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
    const kalanB = b.toplam - b.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
    const ga = gunFark(a.vade), gb = gunFark(b.vade);
    if (ga === null && gb === null) return kalanB - kalanA;
    if (ga === null) return 1;
    if (gb === null) return -1;
    return ga - gb;
  });
}

export default function AlacaklarPage({ x }) {
  const {
    cariAy, setCariAy, topAlacak, alacaklar, setAlacaklar,
    setModal, alacakArama, setAlacakArama, acikKalem, setAcikKalem,
    form, f, hesaplar, cariGorunur, cariDevirMi, silOnay, setSilOnay,
    setDuzenle,
  } = x;

  return (
    <div>
      <div className="sr-month-nav">
        <button className="arrow" onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() - 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>‹</button>
        <div className="label">{ayStr(cariAy)}</div>
        <button className="arrow" onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() + 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>›</button>
        {cariAy !== suAy() && <button className="today-btn" onClick={() => setCariAy(suAy())}>Bu aya dön</button>}
      </div>

      <div className="sr-grid two tight">
        <div className="sr-stat green">
          <div className="lbl">TOPLAM AÇIK ALACAK</div>
          <div className="val">{TL(topAlacak)}</div>
        </div>
        <div className="sr-stat amber">
          <div className="lbl">TAHSİL EDİLEN</div>
          <div className="val">{TL(alacaklar.reduce((s, a) => s + a.tahsilat.reduce((x2, t) => x2 + (+t.tutar || 0), 0), 0))}</div>
        </div>
      </div>

      <div className="sr-card">
        <div className="sr-section-head">
          <span className="title">{ayStr(cariAy)} Alacakları — en yakın vadeli üstte</span>
          <Btn small onClick={() => setModal("yeniAlacak")}>+ Alacak Ekle</Btn>
        </div>
        <div style={{ padding: "12px 20px", borderBottom: "1px solid #E8E5DC", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input type="text" placeholder="🔍 Müşteri ara (tüm aylar)..." value={alacakArama} onChange={(e) => setAlacakArama(e.target.value)} className="sr-input" style={{ flex: "1 1 180px", width: "auto" }}/>
        </div>
        {(() => {
          const q = alacakArama.toLowerCase().trim();
          const list = vadeyeGoreSirala(alacaklar.filter((a) => {
            const kalan = a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
            if (q) return a.musteri.toLowerCase().includes(q);
            return cariGorunur(a, kalan, cariAy);
          }));
          if (list.length === 0) return <div className="sr-empty">{q ? "Aramayla eşleşen alacak yok" : `${ayStr(cariAy)} için görüntülenecek alacak yok`}</div>;
          return list.map((a) => {
            const odenen = a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
            const kalan = a.toplam - odenen; const tamam = kalan <= 0;
            const kismiOdendi = odenen > 0 && !tamam;
            const devir = !q && cariDevirMi(a, cariAy);
            return (
              <div key={a.id} style={{ borderBottom: "1px solid #E8E5DC", opacity: tamam ? 0.6 : 1 }}>
                <div style={{ padding: "9px 20px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setAcikKalem(acikKalem === a.id ? null : a.id)}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{a.musteri}</span>
                      {devir && <span className="sr-badge" style={{ background: "#FEE2E2", color: "#B91C1C" }}>↩ {a.acilisAy ? ayKisa(a.acilisAy) : ""} devri</span>}
                      {q && a.acilisAy && <span className="sr-badge" style={{ background: "#F3F4F6", color: "#666" }}>{ayKisa(a.acilisAy)}</span>}
                      {tamam && <span className="sr-badge" style={{ background: "#D1FAE5", color: "#065F46" }}>✓ Tahsil Edildi</span>}
                      {kismiOdendi && <span className="sr-badge" style={{ background: "#FEF3C7", color: "#92400E" }}>Kısmi</span>}
                      {!tamam && <VadeRozet vade={a.vade}/>}
                    </div>
                    {kismiOdendi && <KalanBar toplam={a.toplam} odenen={odenen} compact/>}
                  </div>
                  <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#065F46" }}>{TL(kalan)}</span>
                    {kismiOdendi && <span style={{ fontSize: 11, color: "#999", marginLeft: 4 }}>/{TL(a.toplam)}</span>}
                  </div>
                </div>
                {acikKalem === a.id && (
                  <div className="sr-detail">
                    {a.aciklama && <div style={{ fontSize: 12, color: "#999", marginBottom: 12 }}>{a.aciklama}</div>}
                    {a.tahsilat.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div className="sr-detail-label">Tahsilat Geçmişi</div>
                        {a.tahsilat.map((t, i) => (
                          <div key={i} className="sr-detail-row">
                            <span>{t.tarih || "—"}{t.hesap ? ` · ${t.hesap}` : ""}</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontWeight: 700, color: "#065F46" }}>+{TL(t.tutar)}</span>
                              <button onClick={() => setAlacaklar((p) => p.map((x2) => x2.id === a.id ? { ...x2, tahsilat: x2.tahsilat.filter((_, j) => j !== i) } : x2))} title="Bu tahsilatı sil" className="sr-icon-btn" style={{ fontSize: 15, lineHeight: 1 }}>×</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!tamam && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="number" placeholder="Tahsilat tutarı" className="sr-input auto" style={{ width: 160 }} value={form[`tahsilat_${a.id}`] || ""} onChange={(e) => f(`tahsilat_${a.id}`, e.target.value)}/>
                        <input type="date" className="sr-input auto" style={{ width: 150 }} value={form[`tahsilat_tarih_${a.id}`] || today()} onChange={(e) => f(`tahsilat_tarih_${a.id}`, e.target.value)}/>
                        <HesapSecici hesaplar={hesaplar} value={form[`tahsilat_hesap_${a.id}`]} onChange={(v) => f(`tahsilat_hesap_${a.id}`, v)}/>
                        <Btn small variant="green" onClick={() => {
                          const tutar = +form[`tahsilat_${a.id}`] || 0; if (!tutar) return;
                          const hesap = form[`tahsilat_hesap_${a.id}`] || hesaplar[0];
                          setAlacaklar((p) => p.map((x2) => x2.id === a.id ? { ...x2, tahsilat: [...x2.tahsilat, { tutar, tarih: form[`tahsilat_tarih_${a.id}`] || today(), hesap }] } : x2));
                          f(`tahsilat_${a.id}`, "");
                        }}>+ Tahsilat Ekle</Btn>
                      </div>
                    )}
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #E8E5DC" }}>
                      <div className="sr-detail-label">Bu müşteriye yeni iş ekle</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <input type="text" placeholder="İş (örn: cam giydirme)" className="sr-input" style={{ flex: "2 1 140px", minWidth: 120, width: "auto" }} value={form[`ekIs_a_${a.id}`] || ""} onChange={(e) => f(`ekIs_a_${a.id}`, e.target.value)}/>
                        <input type="number" placeholder="Tutar" className="sr-input" style={{ flex: "1 1 90px", minWidth: 90, width: "auto" }} value={form[`ekTutar_a_${a.id}`] || ""} onChange={(e) => f(`ekTutar_a_${a.id}`, e.target.value)}/>
                        <Btn small onClick={() => {
                          const ekTutar = +form[`ekTutar_a_${a.id}`] || 0; if (!ekTutar) return;
                          const isAd = form[`ekIs_a_${a.id}`] || "Ek iş";
                          setAlacaklar((p) => p.map((x2) => x2.id === a.id ? {
                            ...x2,
                            toplam: x2.toplam + ekTutar,
                            isler: [...(x2.isler || [{ ad: x2.aciklama || "İlk iş", tutar: x2.toplam, tarih: x2.tarih || today() }]), { ad: isAd, tutar: ekTutar, tarih: today() }],
                          } : x2));
                          f(`ekIs_a_${a.id}`, ""); f(`ekTutar_a_${a.id}`, "");
                        }}>+ İş Ekle</Btn>
                      </div>
                      {(a.isler || []).length > 0 && (
                        <div style={{ marginTop: 10 }}>
                          {(a.isler || []).map((is, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 10px", background: "#fff", borderRadius: 6, marginBottom: 3, fontSize: 12 }}>
                              <span style={{ color: "#666" }}>{is.tarih || "—"} · {is.ad}</span>
                              <span style={{ fontWeight: 700 }}>{TL(is.tutar)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <button onClick={() => { setDuzenle({ tur: "alacak", id: a.id, ad: a.musteri, vade: a.vade || "", aciklama: a.aciklama || "" }); setModal("duzenle"); }} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, padding: "6px 14px", color: "#555", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Adı/vadeyi düzenle</button>
                      {silOnay === `a_${a.id}` ? (
                        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 12, color: "#B91C1C", fontWeight: 600 }}>Silinsin mi?</span>
                          <button onClick={() => { setAlacaklar((p) => p.filter((x2) => x2.id !== a.id)); setSilOnay(null); setAcikKalem(null); }} style={{ background: "#B91C1C", border: "none", borderRadius: 8, padding: "6px 14px", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Evet, sil</button>
                          <button onClick={() => setSilOnay(null)} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, padding: "6px 14px", color: "#555", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Vazgeç</button>
                        </span>
                      ) : (
                        <button onClick={() => setSilOnay(`a_${a.id}`)} style={{ background: "#FEE2E2", border: "none", borderRadius: 8, padding: "6px 14px", color: "#B91C1C", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Bu alacağı sil</button>
                      )}
                    </div>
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
