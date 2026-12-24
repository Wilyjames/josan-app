// ============================================================
//  V2 · ANSICHT · zeitluecken1220/Horizont90.jsx (compte 3, 20.12.2026) — la carte « 90 Tage · Spannen und Annahmen » (concept §13.1
//  l. 935) : une fourchette calculée sur les semaines réellement lues, sa méthode, l'hypothèse nommée ; jamais une valeur par Schicht.
//  Monté dans l'écran Zeit par dazu.js (clé concept:v2_horizont_90_1220 ET concept:v2_echte_daten_1217). Rien n'est écrit ; aucun id.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { horizont90Modell, NICHT_GELESEN } from "./horizont90.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

/** Pure pour les tests : le modèle arrive par props (null = rien lu). */
export function Horizont90Ansicht({ m }) {
  const titel = "90 Tage · Spannen und Annahmen";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-horizont90="" data-art={m ? m.art : "nicht_gelesen"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" data-v2-horizont90-text="">{tt(m ? m.text : `90 Tage: ${NICHT_GELESEN}`)}</p>
        {m && m.methode ? <p className="v2e-leise" data-v2-horizont90-methode="">{tt(m.methode)}</p> : null}
        {m && m.annahme ? <p className="v2e-leise" data-v2-horizont90-annahme="">{tt(m.annahme)}</p> : null}
        {m ? m.hinweis.map((x, i) => <p key={i} className="v2e-leise" data-v2-horizont90-hinweis="">{tt(x)}</p>) : null}
      </div>
    </section>
  );
}

export function Horizont90Host() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt, setJetzt] = useState(minuteJetzt);
  useEffect(() => { const t = setInterval(() => setJetzt(minuteJetzt()), 60000); return () => clearInterval(t); }, []);
  const heute = tagVon(jetzt);
  const m = useMemo(() => { try { return horizont90Modell({ stand, L, heute }); } catch { return null; } }, [stand, L, heute]);
  return <Horizont90Ansicht m={m} />;
}
