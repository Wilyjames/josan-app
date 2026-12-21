// ============================================================
//  V2 · ANSICHT · zeitluecken1220/WissenAmHost.jsx (compte 3, 20.12.2026) — l'hôte de la carte « Passé » : le client par la porte
//  commune (kern/appTor.js), le profil par le lecteur courant (anschluss/leserHook.js), UNE lecture dans l'effet (RPC existante,
//  lecture seule). Porte vide, erreur ou lecture en cours → « nicht gelesen ». Monté par dazu.js seulement (clé AN).
// ============================================================
import { useEffect, useState } from "react";
import { appSupabase } from "../../kern/appTor.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { MS_JE_MINUTE } from "../../kern/zeit.js";
import { wissenLesen, NOCH_NICHT, STANDARD_TAGE } from "./wissenAm.js";
import { WissenAm } from "./WissenAm.jsx";

export function WissenAmHost() {
  const L = useLeser();
  const profil = (L && L.profil) || "";
  const [r, setR] = useState(NOCH_NICHT);
  const [tage, setTage] = useState(STANDARD_TAGE);
  const [jetzt, setJetzt] = useState(null);
  useEffect(() => {
    let lebt = true;
    wissenLesen({ client: appSupabase(), profil }).then((x) => { if (lebt) { setR(x); setJetzt(Math.floor(Date.now() / MS_JE_MINUTE)); } });
    return () => { lebt = false; };
  }, [profil]);
  return <WissenAm r={r} jetzt={jetzt == null ? 0 : jetzt} tage={tage} onTage={setTage} />;
}
