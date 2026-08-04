import { useRef, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Check } from "lucide-react";
import { today } from "../utils/format";

const SATIR_SAYISI = 3;

function bosSatir() {
  return { tarih: today(), aciklama: "", tutar: "", tip: "gelir", hesap: null };
}

/* Excel'de yazar gibi hızlı gelir/gider girişi — kasa'daki KasaTable ile aynı mantık:
   satır doldurulup Enter'a basılınca / onay tuşuna basılınca merkezi işlem defterine
   (setIslemler → Hesaplar, İşlemler, Rapor, Vade'nin hepsinin beslendiği tek kaynak)
   yazılır ve satır otomatik boşalıp yerine yenisi gelir. */
export default function HizliIslemTablosu({ hesaplar, setIslemler }) {
  const [satirlar, setSatirlar] = useState(() => Array.from({ length: SATIR_SAYISI }, bosSatir));
  const inputRefs = useRef({});
  const kaydedenRef = useRef(new Set());

  const satirGuncelle = (idx, alan, deger) => {
    setSatirlar((p) => p.map((s, i) => (i === idx ? { ...s, [alan]: deger } : s)));
  };

  const odakla = (idx, kolon) => {
    const el = inputRefs.current[`${idx}_${kolon}`];
    if (el) { el.focus(); if (el.select) el.select(); }
  };

  const kaydet = (idx) => {
    const satir = satirlar[idx];
    const tutar = +satir.tutar || 0;
    if (tutar <= 0 || kaydenVar(idx)) return;
    kaydedenRef.current.add(idx);
    setIslemler((p) => [...p, {
      id: Date.now(),
      tip: satir.tip,
      aciklama: satir.aciklama || "",
      tutar,
      tarih: satir.tarih || today(),
      hesap: satir.hesap || hesaplar[0],
      kategori: "",
    }]);
    setSatirlar((p) => p.map((s, i) => (i === idx ? bosSatir() : s)));
    kaydedenRef.current.delete(idx);
  };

  const kaydenVar = (idx) => kaydedenRef.current.has(idx);

  const tusaBas = (e, idx, kolon) => {
    if (e.key === "Enter") {
      e.preventDefault();
      kaydet(idx);
      odakla(idx + 1, kolon);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      odakla(idx + 1, kolon);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      odakla(idx - 1, kolon);
    }
  };

  return (
    <div className="sr-quick-wrap">
      <table className="sr-quick-table">
        <thead>
          <tr>
            <th>Tarih</th>
            <th>Açıklama</th>
            <th>Tür</th>
            <th>Hangi Hesap</th>
            <th>Tutar</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s, idx) => (
            <tr key={idx} className={s.tip === "gelir" ? "row-gelir" : "row-gider"}>
              <td>
                <input type="date" ref={(el) => (inputRefs.current[`${idx}_tarih`] = el)}
                  value={s.tarih} onChange={(e) => satirGuncelle(idx, "tarih", e.target.value)}
                  onKeyDown={(e) => tusaBas(e, idx, "tarih")}/>
              </td>
              <td>
                <input type="text" ref={(el) => (inputRefs.current[`${idx}_aciklama`] = el)}
                  placeholder="Ne için?" value={s.aciklama} onChange={(e) => satirGuncelle(idx, "aciklama", e.target.value)}
                  onKeyDown={(e) => tusaBas(e, idx, "aciklama")}/>
              </td>
              <td style={{ padding: "6px 10px" }}>
                <button type="button" className={`sr-type-pill ${s.tip}`} onClick={() => satirGuncelle(idx, "tip", s.tip === "gelir" ? "gider" : "gelir")}>
                  {s.tip === "gelir" ? <ArrowDownLeft size={13}/> : <ArrowUpRight size={13}/>}
                  {s.tip === "gelir" ? "Gelen" : "Çıkan"}
                </button>
              </td>
              <td>
                <select ref={(el) => (inputRefs.current[`${idx}_hesap`] = el)}
                  value={s.hesap || hesaplar[0]} onChange={(e) => satirGuncelle(idx, "hesap", e.target.value)}
                  onKeyDown={(e) => tusaBas(e, idx, "hesap")}>
                  {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
                </select>
              </td>
              <td>
                <input type="number" inputMode="decimal" ref={(el) => (inputRefs.current[`${idx}_tutar`] = el)}
                  placeholder="0" className="sr-quick-amount" value={s.tutar} onChange={(e) => satirGuncelle(idx, "tutar", e.target.value)}
                  onKeyDown={(e) => tusaBas(e, idx, "tutar")}/>
              </td>
              <td>
                <button type="button" className="sr-quick-confirm" disabled={!((+s.tutar || 0) > 0)} title="Satırı kaydet" onClick={() => kaydet(idx)}>
                  <Check size={15}/>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
