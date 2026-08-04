import { TL, today, ayStr, ayKisa, suAy, gunFark } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import VadeRozet from "../components/VadeRozet";
import HesapSecici from "../components/HesapSecici";

/* Vadesi yakın en üstte, vadesiz kalemler en altta (kalan tutara göre); bu sıralama
   eskiden ayrı bir "Vade Takvimi" sayfasındaydı — artık Ödemeler'in varsayılan sırası. */
function vadeyeGoreSirala(list) {
  return [...list].sort((a, b) => {
    const kalanA = a.toplam - a.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
    const kalanB = b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
    const ga = gunFark(a.vade), gb = gunFark(b.vade);
    if (ga === null && gb === null) return kalanB - kalanA;
    if (ga === null) return 1;
    if (gb === null) return -1;
    return ga - gb;
  });
}

export default function OdemelerPage({ x }) {
  const {
    cariAy, setCariAy, topBorc, borclar, setBorclar,
    setModal, borcArama, setBorcArama, acikKalem, setAcikKalem,
    form, f, hesaplar, cariGorunur, cariDevirMi, silOnay, setSilOnay,
    setDuzenle, gecikmisToplam, buHaftaCikis,
  } = x;

  return (
    <div>
      <div className="sr-month-nav">
        <button className="arrow" onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() - 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>‹</button>
        <div className="label">{ayStr(cariAy)}</div>
        <button className="arrow" onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() + 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}>›</button>
        {cariAy !== suAy() && <button className="today-btn" onClick={() => setCariAy(suAy())}>Bu aya dön</button>}
      </div>

      <div className="sr-grid tight">
        <div className="sr-stat red">
          <div className="lbl">Gecikmiş</div>
          <div className="val">{TL(gecikmisToplam)}</div>
        </div>
        <div className="sr-stat amber">
          <div className="lbl">Bu hafta ödenecek</div>
          <div className="val">{TL(buHaftaCikis)}</div>
        </div>
        <div className="sr-stat plain-red">
          <div className="lbl">Toplam açık borç</div>
          <div className="val">{TL(topBorc)}</div>
        </div>
        <div className="sr-stat gray">
          <div className="lbl">Ödenen</div>
          <div className="val">{TL(borclar.reduce((s, b) => s + b.odeme.reduce((x2, o) => x2 + (+o.tutar || 0), 0), 0))}</div>
        </div>
      </div>

      <div className="sr-card">
        <div className="sr-section-head">
          <span className="title">{ayStr(cariAy)} Ödemeleri — en yakın vadeli üstte</span>
          <Btn small onClick={() => setModal("yeniBorc")}>+ Borç Ekle</Btn>
        </div>
        <div style={{ padding: "12px 20px", borderBottom: "1px solid #E8E5DC", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input type="text" placeholder="🔍 Tedarikçi / kişi ara (tüm aylar)..." value={borcArama} onChange={(e) => setBorcArama(e.target.value)} className="sr-input" style={{ flex: "1 1 180px", width: "auto" }}/>
        </div>
        {(() => {
          const q = borcArama.toLowerCase().trim();
          const list = vadeyeGoreSirala(borclar.filter((b) => {
            const kalan = b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
            if (q) return b.alacakli.toLowerCase().includes(q);
            return cariGorunur(b, kalan, cariAy);
          }));
          if (list.length === 0) return <div className="sr-empty">{q ? "Aramayla eşleşen borç yok" : `${ayStr(cariAy)} için ödenecek borç yok`}</div>;
          return list.map((b) => {
            const odenen = b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
            const kalan = b.toplam - odenen; const tamam = kalan <= 0;
            const kismiOdendi = odenen > 0 && !tamam;
            const devir = !q && cariDevirMi(b, cariAy);
            return (
              <div key={b.id} style={{ borderBottom: "1px solid #E8E5DC", opacity: tamam ? 0.5 : 1 }}>
                <div style={{ padding: "9px 20px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setAcikKalem(acikKalem === b.id ? null : b.id)}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{b.alacakli}</span>
                      {devir && <span className="sr-badge" style={{ background: "#FEE2E2", color: "#B91C1C" }}>↩ {b.acilisAy ? ayKisa(b.acilisAy) : ""} devri</span>}
                      {q && b.acilisAy && <span className="sr-badge" style={{ background: "#F3F4F6", color: "#666" }}>{ayKisa(b.acilisAy)}</span>}
                      {tamam && <span className="sr-badge" style={{ background: "#D1FAE5", color: "#065F46" }}>✓ Ödendi</span>}
                      {kismiOdendi && <span className="sr-badge" style={{ background: "#FEF3C7", color: "#92400E" }}>Kısmi</span>}
                      {b.aciklama === "Acil ödenecek" && <span className="sr-badge" style={{ background: "#FEE2E2", color: "#B91C1C" }}>⚠ Acil</span>}
                      {!tamam && <VadeRozet vade={b.vade}/>}
                    </div>
                    {kismiOdendi && <KalanBar toplam={b.toplam} odenen={odenen} compact/>}
                  </div>
                  <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#B91C1C" }}>{TL(kalan)}</span>
                    {kismiOdendi && <span style={{ fontSize: 11, color: "#999", marginLeft: 4 }}>/{TL(b.toplam)}</span>}
                  </div>
                </div>
                {acikKalem === b.id && (
                  <div className="sr-detail">
                    {b.aciklama && b.aciklama !== "Acil ödenecek" && <div style={{ fontSize: 12, color: "#999", marginBottom: 12 }}>{b.aciklama}</div>}
                    {b.odeme.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div className="sr-detail-label">Ödeme Geçmişi</div>
                        {b.odeme.map((o, i) => (
                          <div key={i} className="sr-detail-row">
                            <span>{o.tarih || "—"}{o.hesap ? ` · ${o.hesap}` : ""}</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontWeight: 700, color: "#B91C1C" }}>-{TL(o.tutar)}</span>
                              <button onClick={() => setBorclar((p) => p.map((x2) => x2.id === b.id ? { ...x2, odeme: x2.odeme.filter((_, j) => j !== i) } : x2))} title="Bu ödemeyi sil" className="sr-icon-btn" style={{ fontSize: 15, lineHeight: 1 }}>×</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!tamam && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="number" placeholder="Ödeme tutarı" className="sr-input auto" style={{ width: 160 }} value={form[`odeme_${b.id}`] || ""} onChange={(e) => f(`odeme_${b.id}`, e.target.value)}/>
                        <input type="date" className="sr-input auto" style={{ width: 150 }} value={form[`odeme_tarih_${b.id}`] || today()} onChange={(e) => f(`odeme_tarih_${b.id}`, e.target.value)}/>
                        <HesapSecici hesaplar={hesaplar} value={form[`odeme_hesap_${b.id}`]} onChange={(v) => f(`odeme_hesap_${b.id}`, v)}/>
                        <Btn small variant="red" onClick={() => {
                          const tutar = +form[`odeme_${b.id}`] || 0; if (!tutar) return;
                          const hesap = form[`odeme_hesap_${b.id}`] || hesaplar[0];
                          setBorclar((p) => p.map((x2) => x2.id === b.id ? { ...x2, odeme: [...x2.odeme, { tutar, tarih: form[`odeme_tarih_${b.id}`] || today(), hesap }] } : x2));
                          f(`odeme_${b.id}`, "");
                        }}>+ Ödeme Ekle</Btn>
                      </div>
                    )}
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #E8E5DC" }}>
                      <div className="sr-detail-label">Bu borca ekleme yap</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <input type="text" placeholder="Kalem (örn: ek malzeme)" className="sr-input" style={{ flex: "2 1 140px", minWidth: 120, width: "auto" }} value={form[`ekIs_b_${b.id}`] || ""} onChange={(e) => f(`ekIs_b_${b.id}`, e.target.value)}/>
                        <input type="number" placeholder="Tutar" className="sr-input" style={{ flex: "1 1 90px", minWidth: 90, width: "auto" }} value={form[`ekTutar_b_${b.id}`] || ""} onChange={(e) => f(`ekTutar_b_${b.id}`, e.target.value)}/>
                        <Btn small onClick={() => {
                          const ekTutar = +form[`ekTutar_b_${b.id}`] || 0; if (!ekTutar) return;
                          const isAd = form[`ekIs_b_${b.id}`] || "Ek kalem";
                          setBorclar((p) => p.map((x2) => x2.id === b.id ? {
                            ...x2,
                            toplam: x2.toplam + ekTutar,
                            isler: [...(x2.isler || [{ ad: x2.aciklama || "İlk kalem", tutar: x2.toplam, tarih: x2.tarih || today() }]), { ad: isAd, tutar: ekTutar, tarih: today() }],
                          } : x2));
                          f(`ekIs_b_${b.id}`, ""); f(`ekTutar_b_${b.id}`, "");
                        }}>+ Kalem Ekle</Btn>
                      </div>
                      {(b.isler || []).length > 0 && (
                        <div style={{ marginTop: 10 }}>
                          {(b.isler || []).map((is, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 10px", background: "#fff", borderRadius: 6, marginBottom: 3, fontSize: 12 }}>
                              <span style={{ color: "#666" }}>{is.tarih || "—"} · {is.ad}</span>
                              <span style={{ fontWeight: 700 }}>{TL(is.tutar)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <button onClick={() => { setDuzenle({ tur: "borc", id: b.id, ad: b.alacakli, vade: b.vade || "", aciklama: b.aciklama || "" }); setModal("duzenle"); }} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, padding: "6px 14px", color: "#555", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Adı/vadeyi düzenle</button>
                      {silOnay === `b_${b.id}` ? (
                        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 12, color: "#B91C1C", fontWeight: 600 }}>Silinsin mi?</span>
                          <button onClick={() => { setBorclar((p) => p.filter((x2) => x2.id !== b.id)); setSilOnay(null); setAcikKalem(null); }} style={{ background: "#B91C1C", border: "none", borderRadius: 8, padding: "6px 14px", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Evet, sil</button>
                          <button onClick={() => setSilOnay(null)} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, padding: "6px 14px", color: "#555", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Vazgeç</button>
                        </span>
                      ) : (
                        <button onClick={() => setSilOnay(`b_${b.id}`)} style={{ background: "#FEE2E2", border: "none", borderRadius: 8, padding: "6px 14px", color: "#B91C1C", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Bu borcu sil</button>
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
