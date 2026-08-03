import { C, inp } from "../theme";
import { TL, today, ayStr, ayKisa, suAy } from "../utils/format";
import Btn from "../components/Btn";
import KalanBar from "../components/KalanBar";
import VadeRozet from "../components/VadeRozet";
import HesapSecici from "../components/HesapSecici";

export default function AlacaklarPage({ x }) {
  const {
    cariAy, setCariAy, topAlacak, alacaklar, setAlacaklar,
    setModal, alacakArama, setAlacakArama, acikKalem, setAcikKalem,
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
        <div style={{ background: "#D1FAE5", border: "1px solid #A7F3D0", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#065F46", fontWeight: 700, marginBottom: 4 }}>TOPLAM AÇIK ALACAK</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065F46" }}>{TL(topAlacak)}</div>
        </div>
        <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#92400E", fontWeight: 700, marginBottom: 4 }}>TAHSİL EDİLEN</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#92400E" }}>{TL(alacaklar.reduce((s, a) => s + a.tahsilat.reduce((x2, t) => x2 + (+t.tutar || 0), 0), 0))}</div>
        </div>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>{ayStr(cariAy)} Alacakları</span>
          <Btn small onClick={() => setModal("yeniAlacak")}>+ Alacak Ekle</Btn>
        </div>
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input type="text" placeholder="🔍 Müşteri ara (tüm aylar)..." value={alacakArama} onChange={(e) => setAlacakArama(e.target.value)} style={{ ...inp, flex: "1 1 180px" }}/>
        </div>
        {(() => {
          const q = alacakArama.toLowerCase().trim();
          const list = alacaklar.filter((a) => {
            const kalan = a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
            if (q) return a.musteri.toLowerCase().includes(q);
            return cariGorunur(a, kalan, cariAy);
          });
          if (list.length === 0) return <div style={{ padding: 32, textAlign: "center", color: C.light, fontSize: 13 }}>{q ? "Aramayla eşleşen alacak yok" : `${ayStr(cariAy)} için görüntülenecek alacak yok`}</div>;
          return list.map((a) => {
            const odenen = a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
            const kalan = a.toplam - odenen; const tamam = kalan <= 0;
            const devir = !q && cariDevirMi(a, cariAy);
            return (
              <div key={a.id} style={{ borderBottom: `1px solid ${C.border}`, opacity: tamam ? 0.6 : 1 }}>
                <div style={{ padding: "14px 20px", display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }} onClick={() => setAcikKalem(acikKalem === a.id ? null : a.id)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{a.musteri}</span>
                      {devir && <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>↩ {a.acilisAy ? ayKisa(a.acilisAy) : ""} devri</span>}
                      {q && a.acilisAy && <span style={{ background: "#F3F4F6", color: "#666", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{ayKisa(a.acilisAy)}</span>}
                      {tamam && <span style={{ background: "#D1FAE5", color: "#065F46", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>✓ Tahsil Edildi</span>}
                      {!tamam && kalan < a.toplam && <span style={{ background: "#FEF3C7", color: "#92400E", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>Kısmi</span>}
                      {!tamam && <VadeRozet vade={a.vade}/>}
                    </div>
                    {a.aciklama && <div style={{ fontSize: 12, color: C.light, marginTop: 2 }}>{a.aciklama}</div>}
                    <KalanBar toplam={a.toplam} odenen={odenen}/>
                  </div>
                  <div style={{ textAlign: "right", minWidth: 90 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: "#065F46" }}>{TL(kalan)}</div>
                    <div style={{ fontSize: 11, color: C.light }}>kalan /{TL(a.toplam)}</div>
                  </div>
                </div>
                {acikKalem === a.id && (
                  <div style={{ padding: "12px 20px 16px", background: "#FAFAF8", borderTop: `1px solid ${C.border}` }}>
                    {a.tahsilat.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Tahsilat Geçmişi</div>
                        {a.tahsilat.map((t, i) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: "#fff", borderRadius: 6, marginBottom: 4, fontSize: 13, gap: 8 }}>
                            <span>{t.tarih || "—"}{t.hesap ? ` · ${t.hesap}` : ""}</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontWeight: 700, color: "#065F46" }}>+{TL(t.tutar)}</span>
                              <button onClick={() => setAlacaklar((p) => p.map((x2) => x2.id === a.id ? { ...x2, tahsilat: x2.tahsilat.filter((_, j) => j !== i) } : x2))} title="Bu tahsilatı sil" style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 15, lineHeight: 1 }}>×</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!tamam && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="number" placeholder="Tahsilat tutarı" style={{ ...inp, width: 160 }} value={form[`tahsilat_${a.id}`] || ""} onChange={(e) => f(`tahsilat_${a.id}`, e.target.value)}/>
                        <input type="date" style={{ ...inp, width: 150 }} value={form[`tahsilat_tarih_${a.id}`] || today()} onChange={(e) => f(`tahsilat_tarih_${a.id}`, e.target.value)}/>
                        <HesapSecici hesaplar={hesaplar} value={form[`tahsilat_hesap_${a.id}`]} onChange={(v) => f(`tahsilat_hesap_${a.id}`, v)}/>
                        <Btn small variant="green" onClick={() => {
                          const tutar = +form[`tahsilat_${a.id}`] || 0; if (!tutar) return;
                          const hesap = form[`tahsilat_hesap_${a.id}`] || hesaplar[0];
                          setAlacaklar((p) => p.map((x2) => x2.id === a.id ? { ...x2, tahsilat: [...x2.tahsilat, { tutar, tarih: form[`tahsilat_tarih_${a.id}`] || today(), hesap }] } : x2));
                          f(`tahsilat_${a.id}`, "");
                        }}>+ Tahsilat Ekle</Btn>
                      </div>
                    )}
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.4px" }}>Bu müşteriye yeni iş ekle</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <input type="text" placeholder="İş (örn: cam giydirme)" style={{ ...inp, flex: "2 1 140px", minWidth: 120 }} value={form[`ekIs_a_${a.id}`] || ""} onChange={(e) => f(`ekIs_a_${a.id}`, e.target.value)}/>
                        <input type="number" placeholder="Tutar" style={{ ...inp, flex: "1 1 90px", minWidth: 90 }} value={form[`ekTutar_a_${a.id}`] || ""} onChange={(e) => f(`ekTutar_a_${a.id}`, e.target.value)}/>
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
                              <span style={{ color: C.mid }}>{is.tarih || "—"} · {is.ad}</span>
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
