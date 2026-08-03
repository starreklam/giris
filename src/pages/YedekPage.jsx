import { Download, Upload, FileSpreadsheet, FileText } from "lucide-react";
import { C } from "../theme";
import Btn from "../components/Btn";

export default function YedekPage({ x }) {
  const { disaAktar, iceAktar, csvAktar, pdfAylikIslemler, pdfCariRapor, rapAy } = x;

  return (
    <div>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "24px", marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Verileri yedekle ve taşı</div>
        <div style={{ fontSize: 13, color: C.mid, marginBottom: 18, lineHeight: 1.6 }}>
          Tüm kayıtlarını tek dosyaya indirir. Bu dosyayı başka bir cihaza (telefon, muhasebecinin bilgisayarı) mail/WhatsApp ile gönderip oradan "Yedek yükle" ile açabilirsin. Düzenli indirmen, veri kaybına karşı en güvenli yol.
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Btn onClick={disaAktar}><Download size={14}/> Yedek indir (.json)</Btn>
          <label style={{ cursor: "pointer" }}>
            <span className="sr-btn sr-btn-default"><Upload size={14}/> Yedek yükle</span>
            <input type="file" accept="application/json,.json" onChange={iceAktar} style={{ display: "none" }}/>
          </label>
          <Btn variant="ghost" onClick={csvAktar}><FileSpreadsheet size={14}/> Muhasebe için Excel/CSV</Btn>
          <Btn variant="ghost" onClick={() => pdfAylikIslemler(rapAy)}><FileText size={14}/> Aylık işlem raporu (PDF)</Btn>
          <Btn variant="ghost" onClick={pdfCariRapor}><FileText size={14}/> Alacak & Borç raporu (PDF)</Btn>
        </div>
      </div>
      <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 12, padding: "16px 20px", fontSize: 13, color: "#92400E", lineHeight: 1.6 }}>
        <strong>Farklı cihazlardan erişim:</strong> Veriler Firebase üzerinden buluta senkronize edilir — tüm cihazlar anlık güncel kalır. localStorage ise internet kesildiğinde yerel yedek olarak çalışır.
      </div>
    </div>
  );
}
