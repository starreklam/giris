export const TL = (n) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n || 0);

export const today = () => new Date().toISOString().split("T")[0];

export const ayAd = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export const suAy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const ayStr = (ay) => {
  const [y, m] = ay.split("-");
  return `${ayAd[+m - 1]} ${y}`;
};

export const ayKisa = (ay) => {
  const [y, m] = ay.split("-");
  return `${ayAd[+m - 1].slice(0, 3)} ${y.slice(2)}`;
};

export const gunFark = (tarih) => {
  if (!tarih) return null;
  const d = new Date(tarih);
  const t = new Date(today());
  return Math.round((d - t) / 86400000);
};

export const aySonraki = (ay) => {
  const d = new Date(ay + "-01");
  d.setMonth(d.getMonth() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const oncekiAy = (ay) => {
  const d = new Date(ay + "-01");
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
