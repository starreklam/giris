import { C } from "../theme";
import { TL } from "../utils/format";
import VadeRozet from "../components/VadeRozet";

export default function VadePage({ x }) {
  const { projeksiyon30, vadeliBorclar, vadeliAlacaklar } = x;

  return (
    <div>
      <div style={{ background: C.text, borderRadius: 16, padding: "24px 28px", marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: "1.2px", marginBottom: 8 }}>30 Günlük Nakit Projeksiyonu</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: projeksiyon30 >= 0 ? "#4ADE80" : "#F87171", letterSpacing: "-2px", lineHeight: 1, marginBottom: 6 }}>{TL(projeksiyon30)}</div>
        <div style={{ fontSize: 13, color: "#999" }}>Bugünkü kasa + 30 gün içi tahsilatlar − 30 gün içi ödemeler</div>
      </div>

      {(vadeliBorclar.length === 0 && vadeliAlacaklar.length === 0) ? (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 32, textAlign: "center", color: C.light, fontSize: 14 }}>
          Henüz vade tarihi girilmiş kayıt yok. Alacak/borç eklerken veya düzenlerken vade tarihi girerseniz burada takvim oluşur.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: C.surface, border: "1px solid #FECACA", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", background: "#FEE2E2", borderBottom: "1px solid #FECACA", fontSize: 13, fontWeight: 700, color: "#B91C1C" }}>⬇ Ödenecekler (çıkış)</div>
            {vadeliBorclar.length === 0 ? <div style={{ padding: 24, textAlign: "center", color: C.light, fontSize: 13 }}>Vadeli borç yok</div> :
              vadeliBorclar.map((b) => (
                <div key={b.id} style={{ padding: "12px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div><div style={{ fontSize: 14, fontWeight: 600 }}>{b.alacakli}</div><div style={{ marginTop: 3 }}><VadeRozet vade={b.vade}/></div></div>
                  <div style={{ fontWeight: 800, color: "#B91C1C" }}>{TL(b.kalan)}</div>
                </div>
              ))}
          </div>
          <div style={{ background: C.surface, border: "1px solid #A7F3D0", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", background: "#D1FAE5", borderBottom: "1px solid #A7F3D0", fontSize: 13, fontWeight: 700, color: "#065F46" }}>⬆ Beklenen tahsilat (giriş)</div>
            {vadeliAlacaklar.length === 0 ? <div style={{ padding: 24, textAlign: "center", color: C.light, fontSize: 13 }}>Vadeli alacak yok</div> :
              vadeliAlacaklar.map((a) => (
                <div key={a.id} style={{ padding: "12px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div><div style={{ fontSize: 14, fontWeight: 600 }}>{a.musteri}</div><div style={{ marginTop: 3 }}><VadeRozet vade={a.vade}/></div></div>
                  <div style={{ fontWeight: 800, color: "#065F46" }}>{TL(a.kalan)}</div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
