import { C, inp } from "../theme";
import { TL, today } from "../utils/format";
import Btn from "../components/Btn";

export default function HesaplarPage({ x }) {
  const {
    hesaplar, setHesaplar, hesapBakiye, netKasa, hesapHareketleri,
    hesapFiltre, setHesapFiltre, transferler, setTransferler, form, f,
  } = x;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginBottom: 22 }}>
        {hesapBakiye.map((hs) => (
          <div key={hs.ad} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: C.mid, fontWeight: 700 }}>{hs.ad}</div>
              <button onClick={() => {
                if (hesaplar.length <= 1) { alert("En az bir hesap kalmalı."); return; }
                if (hs.giris > 0 || hs.cikis > 0) { alert("Bu hesapta işlem kaydı var, silinemez. Önce hareketleri başka bir hesaba taşı ya da bu hesabı kullanmayı bırak."); return; }
                if (window.confirm(`"${hs.ad}" hesabını silmek istediğine emin misin?`)) setHesaplar((p) => p.filter((x2) => x2 !== hs.ad));
              }} style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 15, lineHeight: 1 }} title="Hesabı sil">×</button>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: hs.bakiye >= 0 ? "#065F46" : "#B91C1C" }}>{TL(hs.bakiye)}</div>
            <div style={{ fontSize: 11, color: C.light, marginTop: 6 }}>giriş {TL(hs.giris)} · çıkış {TL(hs.cikis)}</div>
          </div>
        ))}
        <div style={{ background: "#FAFAF8", border: `1px dashed ${C.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
          <div style={{ fontSize: 12, color: C.mid, fontWeight: 700 }}>Yeni hesap ekle</div>
          <div style={{ display: "flex", gap: 6 }}>
            <input placeholder="örn: İş Bankası" style={{ ...inp, fontSize: 13 }} value={form.yeniHesap || ""} onChange={(e) => f("yeniHesap", e.target.value)}/>
            <Btn small onClick={() => {
              const ad = (form.yeniHesap || "").trim(); if (!ad) return;
              if (hesaplar.includes(ad)) { alert("Bu isimde bir hesap zaten var."); return; }
              setHesaplar((p) => [...p, ad]); f("yeniHesap", "");
            }}>Ekle</Btn>
          </div>
        </div>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", marginBottom: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>↔ Hesaplar Arası Transfer</div>
        <div style={{ fontSize: 12, color: C.light, marginBottom: 14 }}>Örn: kasadaki nakdi bankaya yatırdın, ya da bir bankadan diğerine havale ettin. Toplam nakdini değiştirmez, sadece hangi hesapta durduğunu günceller.</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select value={form.transferKaynak || hesaplar[0]} onChange={(e) => f("transferKaynak", e.target.value)} style={{ ...inp, width: "auto", minWidth: 140 }}>
            {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
          </select>
          <span style={{ color: C.light }}>→</span>
          <select value={form.transferHedef || hesaplar[1] || hesaplar[0]} onChange={(e) => f("transferHedef", e.target.value)} style={{ ...inp, width: "auto", minWidth: 140 }}>
            {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
          </select>
          <input type="number" placeholder="Tutar" style={{ ...inp, width: 120 }} value={form.transferTutar || ""} onChange={(e) => f("transferTutar", e.target.value)}/>
          <input type="date" style={{ ...inp, width: 145 }} value={form.transferTarih || today()} onChange={(e) => f("transferTarih", e.target.value)}/>
          <input type="text" placeholder="Not (opsiyonel)" style={{ ...inp, flex: "1 1 140px", minWidth: 120 }} value={form.transferNot || ""} onChange={(e) => f("transferNot", e.target.value)}/>
          <Btn small onClick={() => {
            const tutar = +form.transferTutar || 0; if (!tutar) return;
            const kaynakHesap = form.transferKaynak || hesaplar[0];
            const hedef = form.transferHedef || hesaplar[1] || hesaplar[0];
            if (kaynakHesap === hedef) { alert("Kaynak ve hedef hesap aynı olamaz."); return; }
            setTransferler((p) => [...p, { id: Date.now(), tutar, tarih: form.transferTarih || today(), kaynakHesap, hedef, not: form.transferNot || "" }]);
            f("transferTutar", ""); f("transferNot", "");
          }}>Transfer Yap</Btn>
        </div>
        {transferler.length > 0 && (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.4px" }}>Son Transferler</div>
            {transferler.slice().sort((a, b) => (b.tarih || "").localeCompare(a.tarih || "")).slice(0, 8).map((t) => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "#F7F7F5", borderRadius: 6, marginBottom: 4, fontSize: 13, gap: 8 }}>
                <span style={{ color: C.mid, minWidth: 80 }}>{t.tarih || "—"}</span>
                <span style={{ flex: 1 }}>{t.kaynakHesap} → {t.hedef}{t.not ? ` — ${t.not}` : ""}</span>
                <span style={{ fontWeight: 700, color: "#1E1E1E" }}>{TL(t.tutar)}</span>
                <button onClick={() => { if (window.confirm("Bu transferi silmek istediğine emin misin?")) setTransferler((p) => p.filter((x2) => x2.id !== t.id)); }} style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 800 }}>Toplam (tüm hesaplar): {TL(netKasa)}</div>
        <select value={hesapFiltre} onChange={(e) => setHesapFiltre(e.target.value)} style={{ ...inp, width: "auto", minWidth: 160 }}>
          <option value="all">Tüm hesaplar</option>
          {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
        </select>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, fontSize: 13, fontWeight: 700 }}>
          {hesapFiltre === "all" ? "Tüm Hesap Hareketleri" : `${hesapFiltre} — Hareketler`}
        </div>
        {(() => {
          const list = hesapHareketleri.filter((h) => hesapFiltre === "all" ? true : (h.hesap || hesaplar[0]) === hesapFiltre);
          if (list.length === 0) return <div style={{ padding: 36, textAlign: "center", color: C.light, fontSize: 13 }}>Bu hesapta hareket yok</div>;
          return list.slice(0, 60).map((h, i) => (
            <div key={i} style={{ padding: "11px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: h.kaynak === "Transfer" ? "#3B82F6" : (h.tip === "gelir" ? "#059669" : "#B91C1C"), flexShrink: 0 }}/>
              <div style={{ fontSize: 13, color: C.light, minWidth: 80 }}>{h.tarih || "—"}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{h.aciklama || "—"}</div>
                <div style={{ fontSize: 11, color: C.light, marginTop: 1 }}>{h.kaynak}{hesapFiltre === "all" ? ` · ${h.hesap || hesaplar[0]}` : ""}</div>
              </div>
              <div style={{ fontWeight: 800, fontSize: 15, color: h.kaynak === "Transfer" ? "#1E1E1E" : (h.tip === "gelir" ? "#065F46" : "#B91C1C"), whiteSpace: "nowrap" }}>{h.tip === "gelir" ? "+" : "-"}{TL(h.tutar)}</div>
              {h.transferId != null && (
                <button onClick={() => { if (window.confirm("Bu transferi silmek istediğine emin misin?")) setTransferler((p) => p.filter((x2) => x2.id !== h.transferId)); }} title="Transferi sil" style={{ background: "none", border: "none", color: C.light, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
              )}
            </div>
          ));
        })()}
      </div>
    </div>
  );
}
