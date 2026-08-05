import { useState } from "react";
import { ChevronDown, ChevronRight, ArrowLeftRight, Receipt } from "lucide-react";
import { TL, today, ayStr, suAy, oncekiAy, aySonraki } from "../utils/format";
import Btn from "../components/Btn";

export default function HesaplarPage({ x }) {
  const {
    hesaplar, setHesaplar, hesapBakiye, netKasa, hesapHareketleri,
    hesapFiltre, setHesapFiltre, transferler, setTransferler, form, f,
  } = x;
  const [transferAcik, setTransferAcik] = useState(false);
  const [hareketlerAcik, setHareketlerAcik] = useState(false);
  const [hesapAy, setHesapAy] = useState(suAy());

  return (
    <div>
      <div className="sr-grid tight">
        {hesapBakiye.map((hs) => (
          <div key={hs.ad} className="sr-card" style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: "#666", fontWeight: 700 }}>{hs.ad}</div>
              <button onClick={() => {
                if (hesaplar.length <= 1) { alert("En az bir hesap kalmalı."); return; }
                if (hs.giris > 0 || hs.cikis > 0) { alert("Bu hesapta işlem kaydı var, silinemez. Önce hareketleri başka bir hesaba taşı ya da bu hesabı kullanmayı bırak."); return; }
                if (window.confirm(`"${hs.ad}" hesabını silmek istediğine emin misin?`)) setHesaplar((p) => p.filter((x2) => x2 !== hs.ad));
              }} className="sr-icon-btn" style={{ fontSize: 15, lineHeight: 1 }} title="Hesabı sil">×</button>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: hs.bakiye >= 0 ? "#065F46" : "#B91C1C" }}>{TL(hs.bakiye)}</div>
            <div style={{ fontSize: 11, color: "#999", marginTop: 6 }}>giriş {TL(hs.giris)} · çıkış {TL(hs.cikis)}</div>
          </div>
        ))}
        <div className="sr-card" style={{ padding: "18px 20px", borderStyle: "dashed", background: "#FAFAF8", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
          <div style={{ fontSize: 12, color: "#666", fontWeight: 700 }}>Yeni hesap ekle</div>
          <div style={{ display: "flex", gap: 6 }}>
            <input placeholder="örn: İş Bankası" className="sr-input" style={{ fontSize: 13 }} value={form.yeniHesap || ""} onChange={(e) => f("yeniHesap", e.target.value)}/>
            <Btn small onClick={() => {
              const ad = (form.yeniHesap || "").trim(); if (!ad) return;
              if (hesaplar.includes(ad)) { alert("Bu isimde bir hesap zaten var."); return; }
              setHesaplar((p) => [...p, ad]); f("yeniHesap", "");
            }}>Ekle</Btn>
          </div>
        </div>
      </div>

      <div className="sr-card" style={{ marginBottom: 22 }}>
        <div className="sr-section-head" style={{ cursor: "pointer", borderBottom: transferAcik ? "1px solid #E8E5DC" : "none" }} onClick={() => setTransferAcik((v) => !v)}>
          <span className="title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {transferAcik ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}
            <ArrowLeftRight size={14}/> Hesaplar Arası Transfer
          </span>
          <span className="hint">{transferler.length > 0 ? `${transferler.length} kayıt` : "yeni transfer ekle"}</span>
        </div>
        {transferAcik && (
          <div style={{ padding: "14px 20px 18px" }}>
            <div style={{ fontSize: 12, color: "#999", marginBottom: 14 }}>Örn: kasadaki nakdi bankaya yatırdın, ya da bir bankadan diğerine havale ettin. Toplam nakdini değiştirmez, sadece hangi hesapta durduğunu günceller.</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <select value={form.transferKaynak || hesaplar[0]} onChange={(e) => f("transferKaynak", e.target.value)} className="sr-input auto" style={{ minWidth: 140 }}>
                {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
              </select>
              <span style={{ color: "#999" }}>→</span>
              <select value={form.transferHedef || hesaplar[1] || hesaplar[0]} onChange={(e) => f("transferHedef", e.target.value)} className="sr-input auto" style={{ minWidth: 140 }}>
                {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
              </select>
              <input type="number" placeholder="Tutar" className="sr-input auto" style={{ width: 120 }} value={form.transferTutar || ""} onChange={(e) => f("transferTutar", e.target.value)}/>
              <input type="date" className="sr-input auto" style={{ width: 145 }} value={form.transferTarih || today()} onChange={(e) => f("transferTarih", e.target.value)}/>
              <input type="text" placeholder="Not (opsiyonel)" className="sr-input" style={{ flex: "1 1 140px", minWidth: 120, width: "auto" }} value={form.transferNot || ""} onChange={(e) => f("transferNot", e.target.value)}/>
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
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #E8E5DC" }}>
                <div className="sr-detail-label">Son Transferler</div>
                {transferler.slice().sort((a, b) => (b.tarih || "").localeCompare(a.tarih || "")).slice(0, 8).map((t) => (
                  <div key={t.id} className="sr-detail-row">
                    <span style={{ color: "#666", minWidth: 80 }}>{t.tarih || "—"}</span>
                    <span style={{ flex: 1 }}>{t.kaynakHesap} → {t.hedef}{t.not ? ` — ${t.not}` : ""}</span>
                    <span style={{ fontWeight: 700, color: "#1E1E1E" }}>{TL(t.tutar)}</span>
                    <button onClick={() => { if (window.confirm("Bu transferi silmek istediğine emin misin?")) setTransferler((p) => p.filter((x2) => x2.id !== t.id)); }} className="sr-icon-btn" style={{ fontSize: 16, lineHeight: 1 }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Toplam (tüm hesaplar): {TL(netKasa)}</div>

      <div className="sr-card">
        <div className="sr-section-head" style={{ cursor: "pointer", borderBottom: hareketlerAcik ? "1px solid #E8E5DC" : "none" }} onClick={() => setHareketlerAcik((v) => !v)}>
          <span className="title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {hareketlerAcik ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}
            <Receipt size={14}/> Hesap Hareketleri
          </span>
          <span className="hint">{ayStr(hesapAy)}{hesapFiltre !== "all" ? ` · ${hesapFiltre}` : ""}</span>
        </div>
        {hareketlerAcik && (
          <div>
            <div style={{ padding: "12px 20px", borderBottom: "1px solid #E8E5DC", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div className="sr-month-nav" style={{ marginBottom: 0 }}>
                <button className="arrow" onClick={() => setHesapAy(oncekiAy(hesapAy))}>‹</button>
                <div className="label">{ayStr(hesapAy)}</div>
                <button className="arrow" onClick={() => setHesapAy(aySonraki(hesapAy))}>›</button>
                {hesapAy !== suAy() && <button className="today-btn" onClick={() => setHesapAy(suAy())}>Bu aya dön</button>}
              </div>
              <select value={hesapFiltre} onChange={(e) => setHesapFiltre(e.target.value)} className="sr-input auto" style={{ minWidth: 160 }}>
                <option value="all">Tüm hesaplar</option>
                {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
              </select>
            </div>
            {(() => {
              const list = hesapHareketleri.filter((h) =>
                (hesapFiltre === "all" ? true : (h.hesap || hesaplar[0]) === hesapFiltre)
                && (h.tarih || "").startsWith(hesapAy)
              );
              if (list.length === 0) return <div className="sr-empty lg">{ayStr(hesapAy)} için hareket yok</div>;
              return list.map((h, i) => (
                <div key={i} className="sr-row">
                  <div className={`dot ${h.kaynak === "Transfer" ? "blue" : (h.tip === "gelir" ? "green" : "red")}`}/>
                  <div style={{ fontSize: 13, color: "#999", minWidth: 80 }}>{h.tarih || "—"}</div>
                  <div className="main">
                    <div className="desc">{h.aciklama || "—"}</div>
                    <div className="meta lg">{h.kaynak}{hesapFiltre === "all" ? ` · ${h.hesap || hesaplar[0]}` : ""}</div>
                  </div>
                  <div className={`amount ${h.kaynak === "Transfer" ? "plain" : (h.tip === "gelir" ? "green" : "red")}`}>{h.tip === "gelir" ? "+" : "-"}{TL(h.tutar)}</div>
                  {h.transferId != null && (
                    <button onClick={() => { if (window.confirm("Bu transferi silmek istediğine emin misin?")) setTransferler((p) => p.filter((x2) => x2.id !== h.transferId)); }} title="Transferi sil" className="sr-icon-btn" style={{ fontSize: 16, lineHeight: 1 }}>×</button>
                  )}
                </div>
              ));
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
