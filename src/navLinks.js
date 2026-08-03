import {
  LayoutDashboard, Landmark, ArrowLeftRight, Receipt, HandCoins,
  FileWarning, Users, Handshake, CalendarClock, BarChart3, Archive,
} from "lucide-react";

export const NAV_LINKS = [
  { to: "/ozet", label: "Özet", icon: LayoutDashboard, aciklama: "Genel durum ve son hareketler" },
  { to: "/hesaplar", label: "Hesaplar", icon: Landmark, aciklama: "Kasa ve banka bakiyeleri" },
  { to: "/odemeler", label: "Ödemeler", icon: ArrowLeftRight, aciklama: "Ödeme ve tahsilat merkezi" },
  { to: "/islemler", label: "İşlemler", icon: Receipt, aciklama: "Gelir / gider kayıtları" },
  { to: "/alacaklar", label: "Alacaklar", icon: HandCoins, aciklama: "Müşteri alacakları" },
  { to: "/borclar", label: "Borçlar", icon: FileWarning, aciklama: "Tedarikçi / kişi borçları" },
  { to: "/personel", label: "Personel", icon: Users, aciklama: "Maaş ve ödemeler" },
  { to: "/ortaklar", label: "Ortaklar", icon: Handshake, aciklama: "Ortak cari durumu" },
  { to: "/vade", label: "Vade Takvimi", icon: CalendarClock, aciklama: "Yaklaşan ödeme / tahsilat" },
  { to: "/rapor", label: "Aylık Rapor", icon: BarChart3, aciklama: "Gelir / gider analizi" },
  { to: "/yedek", label: "Yedek", icon: Archive, aciklama: "Dışa aktar / içe aktar" },
];
