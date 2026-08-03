import { C, inp } from "../theme";
import { TL, today, ayStr, ayKisa, suAy } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import VadeRozet from "../components/VadeRozet";
import HesapSecici from "../components/HesapSecici";

export default function BorclarPage({ x }) {
  const {
    cariAy, setCariAy, topBorc, borclar, setBorclar,
    setModal, borcArama, setBorcArama, acikKalem, setAcikKalem,
    form, f, hesaplar, cariGorunur, cariDevirMi, silOnay, setSilOnay,
    setDuzenle,
  } = x;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() - 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>‹</button>
        <div style={{ fontSize: 15, fontWeight: 700, minWidth: 130, textAlign: "center" }}>{ayStr(cariAy)}</div>
        <button onClick={() => { const d = new Date(cariAy + "-01"); d.setMonth(d.getMonth() + 1); setCariAy(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 16, cursor: "pointer", color: C.mid }}>›</button>
        {cariAy !== suAy() && <button onClick={() => setCariAy(suAy())} style={{ background: "#FFF9E6", border: "1px solid #FFC107", borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer", color: "#92400E", fontWeight: 600 }}>Bu aya dön</button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <div style={{ background: "#FEE2E2", border: "1px solid #FECACA", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#B91C1C", fontWeight: 700, marginBottom: 4 }}>TOPLAM AÇIK BORÇ</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#B91C1C" }}>{TL(topBorc)}</div>
        </div>
        <div style={{ background: "#F3F4F6", border: "1px solid #E5E7EB", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: C.mid, fontWeight: 700, marginBottom: 4 }}>ÖDENEN</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.mid }}>{TL(borclar.reduce((s, b) => s + b.odeme.reduce((x2, o) => x2 + (+o.tutar || 0), 0), 0))}</div>
        </div>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>{ayStr(cariAy)} Borçları</span>
          <Btn small onClick={() => setModal("yeniBorc")}>+ Borç Ekle</Btn>
        </div>
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input type="text" placeholder="🔍 Tedarikçi / kişi ara (tüm aylar)..." value={borcArama} onChange={(e) => setBorcArama(e.target.value)} style={{ ...inp, flex: "1 1 180px" }}/>
        </div>
        {(() => {
          const q = borcArama.toLowerCase().trim();
          const list = borclar.filter((b) => {
            const kalan = b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
            if (q) return b.alacakli.toLowerCase().includes(q);
            return cariGorunur(b, kalan, cariAy);
          });
          if (list.length === 0) return <div style={{ padding: 32, textAlign: "center", color: C.light, fontSize: 13 }}>{q ? "Aramayla eşleşen borç yok" : `${ayStr(cariAy)} için görüntülenecek borç yok`}</div>;
          return list.map((b) => {
            const odenen = b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
            const kalan = b.toplam - odenen; const tamam = kalan <= 0;
            const devir = !q && cariDevirMi(b, cariAy);
            return (
              <div key={b.id} style={{ borderBottom: `1px solid ${C.border}`, opacity: tamam ? 0.5 : 1 }}>
                <div style={{ padding: "14px 20px", display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }} onClick={() => setAcikKalem(acikKalem === b.id ? null : b.id)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{b.alacakli}</span>
                      {devir && <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>↩ {b.acilisAy ? ayKisa(b.acilisAy) : ""} devri</span>}
                      {q && b.acilisAy && <span style={{ background: "#F3F4F6", color: "#666", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{ayKisa(b.acilisAy)}</span>}
                      {tamam && <span style={{ background: "#D1FAE5", color: "#065F46", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>✓ Ödendi</span>}
                      {!tamam && kalan < b.toplam && <span style={{ background: "#FEF3C7", color: "#92400E", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>Kısmi</span>}
                      {b.aciklama === "Acil ödenecek" && <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>⚠ Acil</span>}
                      {!tamam && <VadeRozet vade={b.vade}/>}
                    </div>
                    {b.aciklama && b.aciklama !== "Acil ödenecek" && <div style={{ fontSize: 12, color: C.light, marginTop: 2 }}>{b.aciklama}</div>}
                    <KalanBar toplam={b.toplam} odenen={odenen}/>
                  </div>
                  <div style={{ textAlign: "right", minWidth: 90 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: "#B91C1C" }}>{TL(kalan)}</div>
                    <div style={{ fontSize: 11, color: C.light }}>kalan /{TL(b.toplam)}</div>
                  </div>
                </div>
                {acikKalem === b.id && (
                  <div style={{ padding: "12px 20px 16px", background: "#FAFAF8", borderTop: `1px solid ${C.border}` }}>
                    {b.odeme.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Ödeme Geçmişi</div>
                        {b.odeme.map((o, i) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: "#fff", borderRadius: 6, marginBottom: 4, fontSize: 13, gap: 8 }}>
                            <span>{o.tarih || "—"}{o.hesap ? ` · ${o.hesap}` : ""}</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontWeight: 700, color: "#B91C1C" }}>-{TL(o.tutar)}</span>
                              <button onClick={() => setBorclar((p) => p.map((x2) => x2.id === b.id ? { ...x2, odeme: x2.odeme.filter((_, j) => j !== i) } : x2))} title="Bu ödemeyi sil" style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 15, lineHeight: 1 }}>×</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!tamam && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="number" placeholder="Ödeme tutarı" style={{ ...inp, width: 160 }} value={form[`odeme_${b.id}`] || ""} onChange={(e) => f(`odeme_${b.id}`, e.target.value)}/>
                        <input type="date" style={{ ...inp, width: 150 }} value={form[`odeme_tarih_${b.id}`] || today()} onChange={(e) => f(`odeme_tarih_${b.id}`, e.target.value)}/>
                        <HesapSecici hesaplar={hesaplar} value={form[`odeme_hesap_${b.id}`]} onChange={(v) => f(`odeme_hesap_${b.id}`, v)}/>
                        <Btn small variant="red" onClick={() => {
                          const tutar = +form[`odeme_${b.id}`] || 0; if (!tutar) return;
                          const hesap = form[`odeme_hesap_${b.id}`] || hesaplar[0];
                          setBorclar((p) => p.map((x2) => x2.id === b.id ? { ...x2, odeme: [...x2.odeme, { tutar, tarih: form[`odeme_tarih_${b.id}`] || today(), hesap }] } : x2));
                          f(`odeme_${b.id}`, "");
                        }}>+ Ödeme Ekle</Btn>
                      </div>
                    )}
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.4px" }}>Bu borca ekleme yap</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <input type="text" placeholder="Kalem (örn: ek malzeme)" style={{ ...inp, flex: "2 1 140px", minWidth: 120 }} value={form[`ekIs_b_${b.id}`] || ""} onChange={(e) => f(`ekIs_b_${b.id}`, e.target.value)}/>
                        <input type="number" placeholder="Tutar" style={{ ...inp, flex: "1 1 90px", minWidth: 90 }} value={form[`ekTutar_b_${b.id}`] || ""} onChange={(e) => f(`ekTutar_b_${b.id}`, e.target.value)}/>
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
                              <span style={{ color: C.mid }}>{is.tarih || "—"} · {is.ad}</span>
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
