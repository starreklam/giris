import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import Logo from "./Logo";

export default function GirisEkrani({ sifre, onGiris }) {
  const [deger, setDeger] = useState("");
  const [hata, setHata] = useState(false);
  const [goster, setGoster] = useState(false);

  const dene = () => {
    if (deger === sifre) onGiris();
    else setHata(true);
  };

  return (
    <div className="sr-login-screen">
      <div className="sr-login-box">
        <div className="sr-login-icon"><Lock size={20}/></div>
        <div className="sr-login-logo"><Logo/></div>
        <div className="sr-login-subtitle">Finansal Takip — giriş</div>
        <div className="sr-login-input-wrap">
          <input
            type={goster ? "text" : "password"}
            inputMode="text" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck="false"
            autoFocus placeholder="Şifre" value={deger}
            onChange={(e) => { setDeger(e.target.value); setHata(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") dene(); }}
            className={`sr-login-input${hata ? " sr-error" : ""}`}
          />
          <button type="button" onClick={() => setGoster((g) => !g)} className="sr-login-eye">
            {goster ? <EyeOff size={18}/> : <Eye size={18}/>}
          </button>
        </div>
        {hata && <div className="sr-login-error">Şifre hatalı, tekrar deneyin</div>}
        <button onClick={dene} className="sr-btn sr-btn-primary sr-login-submit">Giriş yap</button>
      </div>
    </div>
  );
}
