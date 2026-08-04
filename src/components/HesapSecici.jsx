export default function HesapSecici({ hesaplar, value, onChange, style }) {
  return (
    <select value={value || hesaplar[0]} onChange={(e) => onChange(e.target.value)} className="sr-input auto" style={{ minWidth: 110, ...style }}>
      {hesaplar.map((hs) => <option key={hs} value={hs}>{hs}</option>)}
    </select>
  );
}
