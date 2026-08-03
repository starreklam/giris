import { useState, useEffect, useMemo, useRef } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Menu, X, Lock } from "lucide-react";
import { buluttanDinle, buluttaKaydet } from "./firebase";
import { C, inp } from "./theme";
import { TL, today, suAy, ayStr, gunFark, oncekiAy } from "./utils/format";

import Sidebar from "./components/Sidebar";
import GirisEkrani from "./components/GirisEkrani";
import SecimEkrani from "./components/SecimEkrani";
import Modal from "./components/Modal";
import Btn from "./components/Btn";
import HesapSecici from "./components/HesapSecici";

import OzetPage from "./pages/OzetPage";
import HesaplarPage from "./pages/HesaplarPage";
import OdemelerPage from "./pages/OdemelerPage";
import IslemlerPage from "./pages/IslemlerPage";
import AlacaklarPage from "./pages/AlacaklarPage";
import BorclarPage from "./pages/BorclarPage";
import PersonelPage from "./pages/PersonelPage";
import OrtaklarPage from "./pages/OrtaklarPage";
import VadePage from "./pages/VadePage";
import RaporPage from "./pages/RaporPage";
import YedekPage from "./pages/YedekPage";

/* ═══════════════════════════════════════════════════════════
   STAR REKLAM — FİNANSAL TAKİP
   Modüller: Kasa · Cari (alacak/borç) · Personel · Ortaklar · Vade · Rapor · Yedek
   Veriler Firebase'de bulutta saklanır — tüm cihazlar anlık senkron.
   localStorage yerel yedek olarak da tutulur (internet kesilse de çalışır).
   ═══════════════════════════════════════════════════════════ */

const SK = { islemler: "sr_islemler_v4", alacaklar: "sr_alacaklar_v4", borclar: "sr_borclar_v4", personel: "sr_personel_v4", ortaklar: "sr_ortaklar_v1", hesaplar: "sr_hesaplar_v1", transferler: "sr_transferler_v1" };
const load = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const DEF_ISLEMLER = [];
const DEF_ALACAKLAR = [];
const DEF_BORCLAR = [];
const DEF_PERSONEL = [
  { id: "p1", ad: "Serdar Aydemir", maas: 40000, prim: false, baslangic: suAy(), aylar: {} },
  { id: "p2", ad: "Metin Şirin", maas: 52000, prim: false, baslangic: suAy(), aylar: {} },
  { id: "p3", ad: "Barış Bektaş", maas: 50000, prim: true, baslangic: suAy(), aylar: {} },
];
const DEF_ORTAKLAR = [
  { id: "o2", ad: "Mustafa", aldi: [], harcadi: [] },
  { id: "o1", ad: "Sadi", aldi: [], harcadi: [] },
];
const DEF_HESAPLAR = ["Kasa (Nakit)", "Vakıfbank", "Garanti BBVA", "Kuveyt Türk", "Enpara"];
const SIFRE = "star4136";

function AppShell({ onKilitle }) {
  const navigate = useNavigate();
  const [islemler, setIslemler] = useState(() => load(SK.islemler, DEF_ISLEMLER));
  const [alacaklar, setAlacaklar] = useState(() => load(SK.alacaklar, DEF_ALACAKLAR));
  const [borclar, setBorclar] = useState(() => load(SK.borclar, DEF_BORCLAR));
  const [personel, setPersonel] = useState(() => load(SK.personel, DEF_PERSONEL));
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [seciliAy, setSeciliAy] = useState(suAy());
  const [acikKalem, setAcikKalem] = useState(null);
  const [odemeFiltre, setOdemeFiltre] = useState("all");
  const [ortaklar, setOrtaklar] = useState(() => load(SK.ortaklar, DEF_ORTAKLAR));
  const [hesaplar, setHesaplar] = useState(() => load(SK.hesaplar, DEF_HESAPLAR));
  const [transferler, setTransferler] = useState(() => load(SK.transferler, []));
  const [hesapFiltre, setHesapFiltre] = useState("all");
  const [alacakArama, setAlacakArama] = useState("");
  const [borcArama, setBorcArama] = useState("");
  const [rapGorunum, setRapGorunum] = useState("kategori");
  const [acikGrup, setAcikGrup] = useState(null);
  const [cariAy, setCariAy] = useState(suAy());
  const [silOnay, setSilOnay] = useState(null);
  const [duzenle, setDuzenle] = useState(null);
  const [rapAy, setRapAy] = useState(suAy());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* ═══ FIREBASE SENKRON ═══
     Kritik: ilk bulut verisi gelmeden buluta YAZMA. Yoksa açılıştaki boş/eski
     veri, buluttaki dolu verinin üzerine biner ve veri kaybolur.
     buluttanGeldi: gelen güncellemeyi tekrar yazıp döngü yapmayı engeller.
     ilkYuklemeBitti: ilk bulut okuması bitmeden yazma useEffect'i çalışmaz. */
  const buluttanGeldi = useRef(false);
  const ilkYuklemeBitti = useRef(false);

  useEffect(() => {
    const durdur = buluttanDinle((veri) => {
      buluttanGeldi.current = true;
      if (veri.islemler) setIslemler(veri.islemler);
      if (veri.alacaklar) setAlacaklar(veri.alacaklar);
      if (veri.borclar) setBorclar(veri.borclar);
      if (veri.personel) setPersonel(veri.personel);
      if (veri.ortaklar) setOrtaklar(veri.ortaklar);
      if (veri.hesaplar) setHesaplar(veri.hesaplar);
      if (veri.transferler) setTransferler(veri.transferler);
      ilkYuklemeBitti.current = true;
      setTimeout(() => { buluttanGeldi.current = false; }, 150);
    });
    const zaman = setTimeout(() => { ilkYuklemeBitti.current = true; }, 3000);
    return () => { durdur(); clearTimeout(zaman); };
  }, []);

  useEffect(() => {
    save(SK.islemler, islemler); save(SK.alacaklar, alacaklar); save(SK.borclar, borclar);
    save(SK.personel, personel); save(SK.ortaklar, ortaklar); save(SK.hesaplar, hesaplar); save(SK.transferler, transferler);
    if (ilkYuklemeBitti.current && !buluttanGeldi.current) {
      buluttaKaydet({ islemler, alacaklar, borclar, personel, ortaklar, hesaplar, transferler });
    }
  }, [islemler, alacaklar, borclar, personel, ortaklar, hesaplar, transferler]);

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const closeModal = () => { setModal(null); setForm({}); };

  /* ═══ MERKEZİ NAKİT DEFTERİ ═══ */
  const nakitHareketler = useMemo(() => {
    const h = [];
    islemler.forEach((i) => h.push({ id: i.id, tarih: i.tarih, tip: i.tip, tutar: +i.tutar || 0, aciklama: i.aciklama, kaynak: "İşlem", kategori: i.kategori, hesap: i.hesap || hesaplar[0] }));
    alacaklar.forEach((a) => (a.tahsilat || []).forEach((t) => h.push({ tarih: t.tarih, tip: "gelir", tutar: +t.tutar || 0, aciklama: t.aciklama ? `${t.aciklama} — ${a.musteri}` : `Tahsilat — ${a.musteri}`, kaynak: "Cari", hesap: t.hesap || hesaplar[0] })));
    borclar.forEach((b) => (b.odeme || []).forEach((o) => h.push({ tarih: o.tarih, tip: "gider", tutar: +o.tutar || 0, aciklama: o.aciklama ? `${o.aciklama} — ${b.alacakli}` : `Ödeme — ${b.alacakli}`, kaynak: "Cari", hesap: o.hesap || hesaplar[0] })));
    personel.forEach((p) => Object.entries(p.aylar || {}).forEach(([ay, d]) => (d.odemeler || []).forEach((o) => h.push({ tarih: o.tarih, tip: "gider", tutar: +o.tutar || 0, aciklama: o.aciklama ? `${o.aciklama} — ${p.ad}` : `Maaş/mesai — ${p.ad}`, kaynak: "Personel", hesap: o.hesap || hesaplar[0] }))));
    ortaklar.forEach((o) => {
      (o.aldi || []).forEach((x) => h.push({ tarih: x.tarih, tip: "gider", tutar: +x.tutar || 0, aciklama: `${o.ad} kasadan aldı${x.aciklama ? " — " + x.aciklama : ""}`, kaynak: "Ortak", hesap: x.hesap || hesaplar[0] }));
    });
    return h.sort((x, y) => (y.tarih || "").localeCompare(x.tarih || ""));
  }, [islemler, alacaklar, borclar, personel, ortaklar, hesaplar]);

  const ortakNetDurum = useMemo(() => ortaklar.map((o) => {
    const toplamAldi = (o.aldi || []).reduce((s, x) => s + (+x.tutar || 0), 0);
    const toplamHarcadi = (o.harcadi || []).reduce((s, x) => s + (+x.tutar || 0), 0);
    return { id: o.id, ad: o.ad, toplamAldi, toplamHarcadi, net: toplamHarcadi - toplamAldi };
  }), [ortaklar]);

  const nakitGiris = nakitHareketler.filter((h) => h.tip === "gelir").reduce((s, h) => s + h.tutar, 0);
  const nakitCikis = nakitHareketler.filter((h) => h.tip === "gider").reduce((s, h) => s + h.tutar, 0);
  const netKasa = nakitGiris - nakitCikis;

  const hesapHareketleri = useMemo(() => {
    const h = nakitHareketler.map((x) => ({ ...x }));
    transferler.forEach((t) => {
      h.push({ tarih: t.tarih, tip: "gider", tutar: t.tutar, aciklama: `Transfer → ${t.hedef}${t.not ? " — " + t.not : ""}`, kaynak: "Transfer", hesap: t.kaynakHesap, transferId: t.id });
      h.push({ tarih: t.tarih, tip: "gelir", tutar: t.tutar, aciklama: `Transfer ← ${t.kaynakHesap}${t.not ? " — " + t.not : ""}`, kaynak: "Transfer", hesap: t.hedef, transferId: t.id });
    });
    return h.sort((a, b) => (b.tarih || "").localeCompare(a.tarih || ""));
  }, [nakitHareketler, transferler]);

  const hesapBakiye = useMemo(() => {
    const map = {};
    hesaplar.forEach((hs) => { map[hs] = { giris: 0, cikis: 0 }; });
    hesapHareketleri.forEach((h) => {
      const acc = h.hesap || hesaplar[0];
      if (!map[acc]) map[acc] = { giris: 0, cikis: 0 };
      if (h.tip === "gelir") map[acc].giris += h.tutar; else map[acc].cikis += h.tutar;
    });
    return hesaplar.map((hs) => ({ ad: hs, giris: map[hs].giris, cikis: map[hs].cikis, bakiye: map[hs].giris - map[hs].cikis }));
  }, [hesapHareketleri, hesaplar]);

  const hareketAylik = useMemo(() => {
    const groups = {};
    nakitHareketler.forEach((h) => {
      const ay = (h.tarih || "").slice(0, 7) || "tarihsiz";
      (groups[ay] = groups[ay] || []).push(h);
    });
    return Object.entries(groups)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([ay, list]) => ({
        ay, list,
        gelir: list.filter((h) => h.tip === "gelir").reduce((s, h) => s + h.tutar, 0),
        gider: list.filter((h) => h.tip === "gider").reduce((s, h) => s + h.tutar, 0),
      }));
  }, [nakitHareketler]);

  const topAlacak = alacaklar.reduce((s, a) => { const od = a.tahsilat.reduce((x, t) => x + (+t.tutar || 0), 0); return s + (a.toplam - od); }, 0);
  const topBorc = borclar.reduce((s, b) => { const od = b.odeme.reduce((x, o) => x + (+o.tutar || 0), 0); return s + (b.toplam - od); }, 0);

  const ayPersonelToplam = personel.reduce((s, p) => {
    const ay = p.aylar[seciliAy] || { maas: p.maas, avans: 0, prim: 0, odemeler: [] };
    return s + ((+ay.maas || 0) + (+ay.avans || 0) + (p.prim ? (+ay.prim || 0) : 0));
  }, 0);

  const cariGorunur = (kalem, kalan, ay) => {
    const acilis = kalem.acilisAy;
    if (!acilis) return true;
    if (acilis === ay) return true;
    if (acilis < ay) return kalan > 0;
    return false;
  };
  const cariDevirMi = (kalem, ay) => kalem.acilisAy && kalem.acilisAy < ay;

  const vadeliBorclar = useMemo(() => borclar
    .map((b) => ({ ...b, kalan: b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0) }))
    .filter((b) => b.kalan > 0 && b.vade)
    .sort((a, b) => a.vade.localeCompare(b.vade)), [borclar]);
  const vadeliAlacaklar = useMemo(() => alacaklar
    .map((a) => ({ ...a, kalan: a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0) }))
    .filter((a) => a.kalan > 0 && a.vade)
    .sort((a, b) => a.vade.localeCompare(b.vade)), [alacaklar]);

  const yakin7Borc = vadeliBorclar.filter((b) => { const g = gunFark(b.vade); return g !== null && g <= 7; }).reduce((s, b) => s + b.kalan, 0);
  const projeksiyon30 = netKasa
    + vadeliAlacaklar.filter((a) => { const g = gunFark(a.vade); return g !== null && g <= 30; }).reduce((s, a) => s + a.kalan, 0)
    - vadeliBorclar.filter((b) => { const g = gunFark(b.vade); return g !== null && g <= 30; }).reduce((s, b) => s + b.kalan, 0);

  const odemeSatirlari = useMemo(() => {
    const rows = [];
    borclar.forEach((b) => {
      const od = b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0); const kalan = b.toplam - od;
      if (kalan > 0) rows.push({ id: b.id, tur: "borc", yon: "cikis", ad: b.alacakli, kalan, toplam: b.toplam, vade: b.vade, acil: b.aciklama === "Acil ödenecek" });
    });
    alacaklar.forEach((a) => {
      const od = a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0); const kalan = a.toplam - od;
      if (kalan > 0) rows.push({ id: a.id, tur: "alacak", yon: "giris", ad: a.musteri, kalan, toplam: a.toplam, vade: a.vade, acil: false });
    });
    return rows.sort((x, y) => {
      const gx = gunFark(x.vade), gy = gunFark(y.vade);
      if (gx === null && gy === null) return y.kalan - x.kalan;
      if (gx === null) return 1; if (gy === null) return -1;
      return gx - gy;
    });
  }, [borclar, alacaklar]);

  const gecikmisToplam = odemeSatirlari.filter((r) => r.yon === "cikis" && (gunFark(r.vade) ?? 99) < 0).reduce((s, r) => s + r.kalan, 0);
  const buHaftaCikis = odemeSatirlari.filter((r) => { if (r.yon !== "cikis") return false; const g = gunFark(r.vade); return g !== null && g >= 0 && g <= 7; }).reduce((s, r) => s + r.kalan, 0);
  const toplamCikis = odemeSatirlari.filter((r) => r.yon === "cikis").reduce((s, r) => s + r.kalan, 0);
  const toplamGiris = odemeSatirlari.filter((r) => r.yon === "giris").reduce((s, r) => s + r.kalan, 0);

  const ayHareket = (ay) => nakitHareketler.filter((h) => (h.tarih || "").startsWith(ay));
  const rapor = useMemo(() => {
    const h = ayHareket(rapAy);
    const giderH = h.filter((x) => x.tip === "gider");
    const gelirH = h.filter((x) => x.tip === "gelir");
    const gelir = gelirH.reduce((s, x) => s + x.tutar, 0);
    const gider = giderH.reduce((s, x) => s + x.tutar, 0);
    const grupla = (liste, anahtarFn) => {
      const g = {};
      liste.forEach((x) => { const k = anahtarFn(x) || "Diğer"; if (!g[k]) g[k] = { toplam: 0, kayitlar: [] }; g[k].toplam += x.tutar; g[k].kayitlar.push(x); });
      return g;
    };
    const kategoriler = grupla(giderH, (x) => x.kategori || x.kaynak || "Diğer");
    const kaynaklar = grupla(giderH, (x) => x.kaynak || "Diğer");
    const gelirKaynak = grupla(gelirH, (x) => x.kaynak || "Diğer");
    const ortakGider = grupla(giderH.filter((x) => x.kaynak === "Ortak"), (x) => {
      const m = (x.aciklama || "").split(" ")[0]; return m || "Ortak";
    });
    return { gelir, gider, net: gelir - gider, kategoriler, kaynaklar, gelirKaynak, ortakGider };
  }, [nakitHareketler, rapAy]);

  const oncekiRapor = useMemo(() => {
    const h = ayHareket(oncekiAy(rapAy));
    const gelir = h.filter((x) => x.tip === "gelir").reduce((s, x) => s + x.tutar, 0);
    const gider = h.filter((x) => x.tip === "gider").reduce((s, x) => s + x.tutar, 0);
    return { gelir, gider, net: gelir - gider };
  }, [nakitHareketler, rapAy]);

  const tarih = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

  /* ═══ YEDEKLEME ═══ */
  const disaAktar = () => {
    const veri = { surum: 7, tarih: new Date().toISOString(), islemler, alacaklar, borclar, personel, ortaklar, hesaplar, transferler };
    const blob = new Blob([JSON.stringify(veri, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `star-reklam-yedek-${today()}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const iceAktar = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const v = JSON.parse(reader.result);
        if (v.islemler) setIslemler(v.islemler);
        if (v.alacaklar) setAlacaklar(v.alacaklar);
        if (v.borclar) setBorclar(v.borclar);
        if (v.personel) setPersonel(v.personel);
        if (v.ortaklar) setOrtaklar(v.ortaklar);
        if (v.hesaplar) setHesaplar(v.hesaplar);
        if (v.transferler) setTransferler(v.transferler);
        alert("Yedek başarıyla yüklendi.");
      } catch { alert("Dosya okunamadı — geçerli bir yedek dosyası seçin."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };
  const csvAktar = () => {
    const rows = [["Tarih", "Tip", "Tutar", "Açıklama", "Kaynak", "Hesap", "Kategori"]];
    nakitHareketler.forEach((h) => rows.push([h.tarih || "", h.tip, h.tutar, h.aciklama, h.kaynak, h.hesap || hesaplar[0], h.kategori || ""]));
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `star-reklam-hareketler-${today()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  /* ═══ PDF RAPORLAMA ═══ */
  const pdfPenceresiAc = (baslik, govdeHtml) => {
    const w = window.open("", "_blank");
    if (!w) { alert("Açılır pencere engellendi — tarayıcı ayarlarından bu site için izin verin."); return; }
    w.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>${baslik}</title>
      <style>
        * { box-sizing:border-box; }
        body { font-family:'Segoe UI',Arial,sans-serif; color:#1E1E1E; margin:32px; }
        h1 { font-size:20px; margin:0 0 2px; }
        .alt { font-size:12px; color:#777; margin-bottom:22px; }
        .ozet { display:flex; gap:16px; margin-bottom:22px; }
        .kart { flex:1; border:1px solid #E5E5E0; border-radius:8px; padding:12px 16px; }
        .kart .lbl { font-size:10px; text-transform:uppercase; letter-spacing:0.5px; color:#888; margin-bottom:4px; }
        .kart .val { font-size:18px; font-weight:800; }
        table { width:100%; border-collapse:collapse; margin-bottom:26px; }
        th, td { text-align:left; padding:7px 10px; font-size:12px; border-bottom:1px solid #EEEDE8; }
        th { background:#FAFAF8; font-size:10px; text-transform:uppercase; letter-spacing:0.4px; color:#666; }
        .sec-title { font-size:14px; font-weight:800; margin:26px 0 8px; padding-bottom:6px; border-bottom:2px solid #FFC107; }
        .pozitif { color:#065F46; font-weight:700; }
        .negatif { color:#B91C1C; font-weight:700; }
        .footer { font-size:10px; color:#999; margin-top:30px; }
        @media print { body{margin:14mm;} }
      </style></head><body>
      <h1>★ Star Reklam — ${baslik}</h1>
      <div class="alt">Oluşturulma: ${new Date().toLocaleString("tr-TR")}</div>
      ${govdeHtml}
      <div class="footer">Star Reklam Finansal Takip sisteminden otomatik oluşturulmuştur.</div>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 300);
  };

  const pdfAylikIslemler = (ay) => {
    const h = ayHareket(ay).slice().sort((a, b) => (a.tarih || "").localeCompare(b.tarih || ""));
    const gelir = h.filter((x) => x.tip === "gelir").reduce((s, x) => s + x.tutar, 0);
    const gider = h.filter((x) => x.tip === "gider").reduce((s, x) => s + x.tutar, 0);
    const hesapMap = {};
    h.forEach((x) => { const acc = x.hesap || hesaplar[0]; if (!hesapMap[acc]) hesapMap[acc] = { giris: 0, cikis: 0 }; if (x.tip === "gelir") hesapMap[acc].giris += x.tutar; else hesapMap[acc].cikis += x.tutar; });
    const hesapSatir = Object.entries(hesapMap).map(([ad, v]) => `<tr>
        <td>${ad}</td><td class="pozitif">+${TL(v.giris)}</td><td class="negatif">-${TL(v.cikis)}</td><td>${TL(v.giris - v.cikis)}</td>
      </tr>`).join("");
    const satirlar = h.map((x) => `<tr>
        <td>${x.tarih || "—"}</td>
        <td>${(x.aciklama || "—").replace(/</g, "&lt;")}</td>
        <td>${x.kaynak} · ${x.hesap || hesaplar[0]}${x.kategori ? ` · ${x.kategori}` : ""}</td>
        <td class="${x.tip === "gelir" ? "pozitif" : "negatif"}">${x.tip === "gelir" ? "+" : "-"}${TL(x.tutar)}</td>
      </tr>`).join("");
    const govde = `
      <div class="ozet">
        <div class="kart"><div class="lbl">Gelir</div><div class="val pozitif">${TL(gelir)}</div></div>
        <div class="kart"><div class="lbl">Gider</div><div class="val negatif">${TL(gider)}</div></div>
        <div class="kart"><div class="lbl">Net</div><div class="val" style="color:${gelir - gider >= 0 ? "#065F46" : "#B91C1C"}">${TL(gelir - gider)}</div></div>
      </div>
      <div class="sec-title">${ayStr(ay)} — Hesap Bazında Dağılım</div>
      <table><thead><tr><th>Hesap</th><th>Giriş</th><th>Çıkış</th><th>Net</th></tr></thead>
      <tbody>${hesapSatir || `<tr><td colspan="4" style="text-align:center;color:#999;">Bu ay için kayıt yok</td></tr>`}</tbody></table>
      <div class="sec-title">${ayStr(ay)} — Tüm İşlemler (${h.length} kayıt)</div>
      <table><thead><tr><th>Tarih</th><th>Açıklama</th><th>Kaynak · Hesap</th><th style="text-align:right">Tutar</th></tr></thead>
      <tbody>${satirlar || `<tr><td colspan="4" style="text-align:center;color:#999;">Bu ay için kayıt yok</td></tr>`}</tbody></table>`;
    pdfPenceresiAc(`${ayStr(ay)} Aylık Rapor`, govde);
  };

  const pdfCariRapor = () => {
    const acikAlacaklar = alacaklar.map((a) => ({ ...a, kalan: a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0) })).filter((a) => a.kalan > 0).sort((a, b) => b.kalan - a.kalan);
    const acikBorclar = borclar.map((b) => ({ ...b, kalan: b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0) })).filter((b) => b.kalan > 0).sort((a, b) => b.kalan - a.kalan);
    const toplamAlacak = acikAlacaklar.reduce((s, a) => s + a.kalan, 0);
    const toplamBorc = acikBorclar.reduce((s, b) => s + b.kalan, 0);
    const alacakSatir = acikAlacaklar.map((a) => `<tr>
        <td>${(a.musteri || "—").replace(/</g, "&lt;")}</td>
        <td>${a.vade || "—"}</td>
        <td>${TL(a.toplam)}</td>
        <td>${TL(a.toplam - a.kalan)}</td>
        <td class="pozitif">${TL(a.kalan)}</td>
      </tr>`).join("");
    const borcSatir = acikBorclar.map((b) => `<tr>
        <td>${(b.alacakli || "—").replace(/</g, "&lt;")}</td>
        <td>${b.vade || "—"}</td>
        <td>${TL(b.toplam)}</td>
        <td>${TL(b.toplam - b.kalan)}</td>
        <td class="negatif">${TL(b.kalan)}</td>
      </tr>`).join("");
    const govde = `
      <div class="ozet">
        <div class="kart"><div class="lbl">Açık Alacak</div><div class="val pozitif">${TL(toplamAlacak)}</div></div>
        <div class="kart"><div class="lbl">Açık Borç</div><div class="val negatif">${TL(toplamBorc)}</div></div>
        <div class="kart"><div class="lbl">Net Cari</div><div class="val" style="color:${toplamAlacak - toplamBorc >= 0 ? "#065F46" : "#B91C1C"}">${TL(toplamAlacak - toplamBorc)}</div></div>
      </div>
      <div class="sec-title">Açık Alacaklar (${acikAlacaklar.length})</div>
      <table><thead><tr><th>Müşteri</th><th>Vade</th><th>Toplam</th><th>Tahsil Edilen</th><th>Kalan</th></tr></thead>
      <tbody>${alacakSatir || `<tr><td colspan="5" style="text-align:center;color:#999;">Açık alacak yok</td></tr>`}</tbody></table>
      <div class="sec-title">Açık Borçlar (${acikBorclar.length})</div>
      <table><thead><tr><th>Alacaklı</th><th>Vade</th><th>Toplam</th><th>Ödenen</th><th>Kalan</th></tr></thead>
      <tbody>${borcSatir || `<tr><td colspan="5" style="text-align:center;color:#999;">Açık borç yok</td></tr>`}</tbody></table>`;
    pdfPenceresiAc("Alacak & Borç Raporu", govde);
  };

  const ctx = {
    islemler, setIslemler, alacaklar, setAlacaklar, borclar, setBorclar, personel, setPersonel,
    ortaklar, setOrtaklar, hesaplar, setHesaplar, transferler, setTransferler,
    modal, setModal, form, setForm, f, closeModal,
    seciliAy, setSeciliAy, acikKalem, setAcikKalem, odemeFiltre, setOdemeFiltre,
    hesapFiltre, setHesapFiltre, alacakArama, setAlacakArama, borcArama, setBorcArama,
    rapGorunum, setRapGorunum, acikGrup, setAcikGrup, cariAy, setCariAy,
    silOnay, setSilOnay, duzenle, setDuzenle, rapAy, setRapAy,
    nakitHareketler, ortakNetDurum, nakitGiris, nakitCikis, netKasa,
    hesapHareketleri, hesapBakiye, hareketAylik, topAlacak, topBorc, ayPersonelToplam,
    cariGorunur, cariDevirMi,
    vadeliBorclar, vadeliAlacaklar, yakin7Borc, projeksiyon30,
    odemeSatirlari, gecikmisToplam, buHaftaCikis, toplamCikis, toplamGiris,
    rapor, oncekiRapor,
    disaAktar, iceAktar, csvAktar, pdfAylikIslemler, pdfCariRapor,
  };

  const uyarilar = {
    "/vade": yakin7Borc > 0,
    "/odemeler": gecikmisToplam > 0 || buHaftaCikis > 0,
  };

  return (
    <div className="sr-app-shell">
      <style>{`
        input[type="number"] { -moz-appearance: textfield; }
      `}</style>

      <div className="sr-mobile-topbar">
        <strong>Star Reklam</strong>
        <button className="sr-mobile-menu-btn" onClick={() => setMobileMenuOpen((v) => !v)}>
          {mobileMenuOpen ? <X size={18}/> : <Menu size={18}/>}
        </button>
      </div>

      <Sidebar open={mobileMenuOpen} onNavigate={() => setMobileMenuOpen(false)} uyarilar={uyarilar}/>

      <div className="sr-main">
        <div className="sr-topheader">
          <div className="sr-net-pill" style={{ background: netKasa >= 0 ? "#D1FAE5" : "#FEE2E2", border: `1px solid ${netKasa >= 0 ? "#A7F3D0" : "#FECACA"}` }} onClick={() => navigate("/hesaplar")} title="Anlık nakit — sadece gerçekleşen hareketler; ödenmemiş borç/alacak dahil değil.">
            <div className="lbl" style={{ color: netKasa >= 0 ? "#065F46" : "#B91C1C" }}>Anlık Nakit</div>
            <div className="val" style={{ color: netKasa >= 0 ? "#065F46" : "#B91C1C" }}>{TL(netKasa)}</div>
          </div>
          <div className="sr-date-label">
            <div className="lbl">Finansal Takip</div>
            <div className="val">{tarih}</div>
          </div>
          <button onClick={onKilitle} title="Kilitle" className="sr-icon-btn" style={{ background: "#F3F4F6", borderRadius: 8, padding: "8px 10px" }}>
            <Lock size={15}/>
          </button>
        </div>

        <div className="sr-main-inner">
          <Routes>
            <Route path="/" element={<OzetPage x={ctx}/>}/>
            <Route path="/ozet" element={<OzetPage x={ctx}/>}/>
            <Route path="/hesaplar" element={<HesaplarPage x={ctx}/>}/>
            <Route path="/odemeler" element={<OdemelerPage x={ctx}/>}/>
            <Route path="/islemler" element={<IslemlerPage x={ctx}/>}/>
            <Route path="/alacaklar" element={<AlacaklarPage x={ctx}/>}/>
            <Route path="/borclar" element={<BorclarPage x={ctx}/>}/>
            <Route path="/personel" element={<PersonelPage x={ctx}/>}/>
            <Route path="/ortaklar" element={<OrtaklarPage x={ctx}/>}/>
            <Route path="/vade" element={<VadePage x={ctx}/>}/>
            <Route path="/rapor" element={<RaporPage x={ctx}/>}/>
            <Route path="/yedek" element={<YedekPage x={ctx}/>}/>
            <Route path="*" element={<Navigate to="/ozet" replace/>}/>
          </Routes>
        </div>
      </div>

      {/* ═══════════ MODALLER ═══════════ */}
      {modal === "yeniIslem" && (() => {
        const q = (form.arama || "").toLowerCase().trim();
        let oneriler = [];
        if (q.length >= 2) {
          if (form.tip === "gelir") {
            alacaklar.forEach((a) => {
              const kalan = a.toplam - a.tahsilat.reduce((s, t) => s + (+t.tutar || 0), 0);
              if (kalan > 0 && a.musteri.toLowerCase().includes(q)) oneriler.push({ tur: "alacak", id: a.id, ad: a.musteri, kalan, not: "açık alacak" });
            });
          } else {
            personel.forEach((p) => {
              if (!p.ad.toLowerCase().includes(q)) return;
              const ay = p.aylar[seciliAy] || { maas: p.maas, avans: 0, prim: 0, odemeler: [] };
              const gun = { maas: p.maas, avans: 0, prim: 0, odemeler: [], ...ay };
              const toplam = (+gun.maas || 0) + (+gun.avans || 0) + (p.prim ? (+gun.prim || 0) : 0);
              const kalan = toplam - (gun.odemeler || []).reduce((s, o) => s + (+o.tutar || 0), 0);
              oneriler.push({ tur: "personel", id: p.id, ad: p.ad, kalan, not: `${ayStr(seciliAy)} maaş kalanı` });
            });
            borclar.forEach((b) => {
              const kalan = b.toplam - b.odeme.reduce((s, o) => s + (+o.tutar || 0), 0);
              if (kalan > 0 && b.alacakli.toLowerCase().includes(q)) oneriler.push({ tur: "borc", id: b.id, ad: b.alacakli, kalan, not: "açık borç" });
            });
          }
          oneriler = oneriler.slice(0, 6);
        }
        const secili = form.bagliKaynak;
        const secKaynak = (o) => { f("bagliKaynak", o); f("aciklama", o.ad); f("arama", o.ad); };
        return (
          <Modal title={form.tip === "gelir" ? "Gelir Ekle" : "Gider Ekle"} onClose={closeModal}>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {["gelir", "gider"].map((t) => (
                <button key={t} onClick={() => { f("tip", t); f("bagliKaynak", null); f("arama", ""); }} style={{ flex: 1, padding: "9px", borderRadius: 8, border: `2px solid ${form.tip === t ? "#FFC107" : C.border}`, background: form.tip === t ? "#FFF9E6" : "#fff", fontWeight: form.tip === t ? 700 : 400, cursor: "pointer", fontSize: 13 }}>{t === "gelir" ? "+ Gelir" : "- Gider"}</button>
              ))}
            </div>

            <div style={{ marginBottom: 12, position: "relative" }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>
                {form.tip === "gelir" ? "MÜŞTERİ ARA (opsiyonel — tutar alacaktan düşer)" : "PERSONEL / TEDARİKÇİ ARA (opsiyonel — tutar oradan düşer)"}
              </label>
              <input style={inp} value={form.arama || ""} placeholder={form.tip === "gelir" ? "örn: siv → Sivil Pilates" : "örn: ser → Serdar"}
                onChange={(e) => { f("arama", e.target.value); f("bagliKaynak", null); }}/>
              {oneriler.length > 0 && !secili && (
                <div style={{ position: "absolute", zIndex: 5, left: 0, right: 0, background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 4, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", overflow: "hidden" }}>
                  {oneriler.map((o) => (
                    <div key={`${o.tur}_${o.id}`} onClick={() => secKaynak(o)} style={{ padding: "10px 12px", cursor: "pointer", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div><div style={{ fontSize: 14, fontWeight: 600 }}>{o.ad}</div><div style={{ fontSize: 11, color: C.light }}>{o.not}</div></div>
                      <div style={{ fontSize: 12, color: C.mid, whiteSpace: "nowrap" }}>kalan {TL(o.kalan)}</div>
                    </div>
                  ))}
                </div>
              )}
              {secili && (
                <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, background: "#FFF9E6", border: "1px solid #FFC107", borderRadius: 8, padding: "8px 12px" }}>
                  <span style={{ fontSize: 13, color: "#92400E", flex: 1 }}>✓ <strong>{secili.ad}</strong> seçili — tutar buradan düşecek</span>
                  <button onClick={() => { f("bagliKaynak", null); f("arama", ""); }} style={{ background: "none", border: "none", color: "#92400E", cursor: "pointer", fontSize: 16 }}>×</button>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AÇIKLAMA</label><input style={inp} value={form.aciklama || ""} onChange={(e) => f("aciklama", e.target.value)} placeholder="Ne için?"/></div>
            <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>TUTAR (₺)</label><input style={inp} type="number" value={form.tutar || ""} onChange={(e) => f("tutar", e.target.value)} placeholder="0"/></div>
            <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>TARİH</label><input style={inp} type="date" value={form.tarih || today()} onChange={(e) => f("tarih", e.target.value)}/></div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>{form.tip === "gelir" ? "HANGİ HESABA GELDİ" : "HANGİ HESAPTAN ÇIKTI"}</label>
              <select style={inp} value={form.hesap || hesaplar[0]} onChange={(e) => f("hesap", e.target.value)}>
                {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 20 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>KATEGORİ</label>
              <select style={inp} value={form.kategori || ""} onChange={(e) => f("kategori", e.target.value)}>
                <option value="">Seç...</option>
                {form.tip === "gelir" ? <><option>Müşteri Ödemesi</option><option>Avans</option><option>Diğer Gelir</option></> : <><option>Malzeme</option><option>Kira</option><option>Yakıt</option><option>Yemek</option><option>Vergi/SGK</option><option>Maaş</option><option>Diğer Gider</option></>}
              </select>
            </div>
            <Btn onClick={() => {
              const tutar = +form.tutar || 0;
              const src = form.bagliKaynak;
              const hesap = form.hesap || hesaplar[0];
              if (src && tutar > 0) {
                const trh = form.tarih || today();
                const not = (form.aciklama && form.aciklama !== src.ad) ? form.aciklama : "";
                if (src.tur === "alacak") setAlacaklar((p) => p.map((x2) => x2.id === src.id ? { ...x2, tahsilat: [...x2.tahsilat, { tutar, tarih: trh, aciklama: not, hesap }] } : x2));
                else if (src.tur === "borc") setBorclar((p) => p.map((x2) => x2.id === src.id ? { ...x2, odeme: [...x2.odeme, { tutar, tarih: trh, aciklama: not, hesap }] } : x2));
                else if (src.tur === "personel") setPersonel((p) => p.map((x2) => { if (x2.id !== src.id) return x2; const ay = x2.aylar[seciliAy] || { maas: x2.maas, avans: 0, prim: 0, odemeler: [] }; const gun = { maas: x2.maas, avans: 0, prim: 0, odemeler: [], ...ay }; return { ...x2, aylar: { ...x2.aylar, [seciliAy]: { ...gun, odemeler: [...(gun.odemeler || []), { tutar, tarih: trh, aciklama: not, hesap }] } } }; }));
              } else {
                setIslemler((p) => [...p, { id: Date.now(), tip: form.tip || "gelir", aciklama: form.aciklama || "", tutar, tarih: form.tarih || today(), kategori: form.kategori || "", hesap }]);
              }
              closeModal();
            }}>{secili ? `${secili.ad} — kaydet` : "Ekle"}</Btn>
          </Modal>
        );
      })()}

      {modal === "yeniAlacak" && (
        <Modal title="Alacak Ekle" onClose={closeModal}>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>MÜŞTERİ / FİRMA</label><input style={inp} value={form.musteri || ""} onChange={(e) => f("musteri", e.target.value)} placeholder="Müşteri adı"/></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>TOPLAM TUTAR (₺)</label><input style={inp} type="number" value={form.toplam || ""} onChange={(e) => f("toplam", e.target.value)} placeholder="0"/></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>VADE (beklenen tahsilat tarihi)</label><input style={inp} type="date" value={form.vade || ""} onChange={(e) => f("vade", e.target.value)}/></div>
          <div style={{ marginBottom: 20 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AÇIKLAMA</label><input style={inp} value={form.aciklama || ""} onChange={(e) => f("aciklama", e.target.value)} placeholder="İş tanımı..."/></div>
          <Btn onClick={() => { setAlacaklar((p) => [...p, { id: `a${Date.now()}`, musteri: form.musteri || "", toplam: +form.toplam || 0, tahsilat: [], tarih: today(), vade: form.vade || "", aciklama: form.aciklama || "", acilisAy: cariAy }]); closeModal(); }}>Ekle</Btn>
        </Modal>
      )}

      {modal === "yeniBorc" && (
        <Modal title="Borç Ekle" onClose={closeModal}>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>ALACAKLI / TEDARİKÇİ</label><input style={inp} value={form.alacakli || ""} onChange={(e) => f("alacakli", e.target.value)} placeholder="Firma / kişi"/></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>TOPLAM TUTAR (₺)</label><input style={inp} type="number" value={form.toplam || ""} onChange={(e) => f("toplam", e.target.value)} placeholder="0"/></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>VADE (son ödeme tarihi)</label><input style={inp} type="date" value={form.vade || ""} onChange={(e) => f("vade", e.target.value)}/></div>
          <div style={{ marginBottom: 20 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AÇIKLAMA</label><input style={inp} value={form.aciklama || ""} onChange={(e) => f("aciklama", e.target.value)} placeholder="Açıklama..."/></div>
          <Btn onClick={() => { setBorclar((p) => [...p, { id: `b${Date.now()}`, alacakli: form.alacakli || "", toplam: +form.toplam || 0, odeme: [], tarih: today(), vade: form.vade || "", aciklama: form.aciklama || "", acilisAy: cariAy }]); closeModal(); }}>Ekle</Btn>
        </Modal>
      )}

      {modal === "yeniPersonel" && (
        <Modal title="Personel Ekle" onClose={closeModal}>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AD SOYAD</label><input style={inp} value={form.ad || ""} onChange={(e) => f("ad", e.target.value)} placeholder="Personel adı"/></div>
          <div style={{ marginBottom: 16 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AYLIK MAAŞ (₺)</label><input style={inp} type="number" value={form.maas || ""} onChange={(e) => f("maas", e.target.value)} placeholder="0"/></div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, fontSize: 14, cursor: "pointer" }}>
            <input type="checkbox" checked={!!form.prim} onChange={(e) => f("prim", e.target.checked)}/> Primli çalışan
          </label>
          <Btn onClick={() => { if (!form.ad) return; setPersonel((p) => [...p, { id: `p${Date.now()}`, ad: form.ad, maas: +form.maas || 0, prim: !!form.prim, baslangic: suAy(), aylar: {} }]); closeModal(); }}>Ekle</Btn>
        </Modal>
      )}

      {modal === "duzenle" && duzenle && (
        <Modal title={duzenle.tur === "alacak" ? "Alacağı Düzenle" : "Borcu Düzenle"} onClose={() => { setModal(null); setDuzenle(null); }}>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>{duzenle.tur === "alacak" ? "MÜŞTERİ ADI" : "TEDARİKÇİ / KİŞİ"}</label><input style={inp} value={duzenle.ad} onChange={(e) => setDuzenle({ ...duzenle, ad: e.target.value })}/></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>VADE</label><input style={inp} type="date" value={duzenle.vade} onChange={(e) => setDuzenle({ ...duzenle, vade: e.target.value })}/></div>
          <div style={{ marginBottom: 20 }}><label style={{ fontSize: 12, fontWeight: 600, color: C.mid, display: "block", marginBottom: 5 }}>AÇIKLAMA</label><input style={inp} value={duzenle.aciklama} onChange={(e) => setDuzenle({ ...duzenle, aciklama: e.target.value })}/></div>
          <div style={{ fontSize: 12, color: C.light, marginBottom: 16, lineHeight: 1.5 }}>Tutarı değiştirmek için pencereyi kapatıp kalemi açın; "yeni iş ekle" ile tutar ekleyebilir, yanlış tahsilatı geçmişten silebilirsiniz.</div>
          <Btn onClick={() => {
            if (duzenle.tur === "alacak") setAlacaklar((p) => p.map((x2) => x2.id === duzenle.id ? { ...x2, musteri: duzenle.ad, vade: duzenle.vade, aciklama: duzenle.aciklama } : x2));
            else setBorclar((p) => p.map((x2) => x2.id === duzenle.id ? { ...x2, alacakli: duzenle.ad, vade: duzenle.vade, aciklama: duzenle.aciklama } : x2));
            setModal(null); setDuzenle(null);
          }}>Kaydet</Btn>
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [secimYapildi, setSecimYapildi] = useState(false);

  if (!girisYapildi) {
    return <GirisEkrani sifre={SIFRE} onGiris={() => setGirisYapildi(true)}/>;
  }

  if (!secimYapildi) {
    return <SecimEkrani onSecim={() => setSecimYapildi(true)}/>;
  }

  return <AppShell onKilitle={() => { setGirisYapildi(false); setSecimYapildi(false); }}/>;
}
