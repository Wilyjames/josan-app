// ============================================================
//  V2 · ANSICHT · zeitluecken1220/GesamtFrisch.jsx (compte 3, 20.12.2026) — la ligne « Gesamtstand » (concept §13.1 l. 931) : un
//  indicateur global qui ne dit « aktuell » que si chaque dépendance critique est lue ET dans sa durée de validité. Monté dans l'écran
//  Zeit par dazu.js (clé concept:v2_gesamt_frisch_1220 ET concept:v2_echte_daten_1217). Lecture seule, rien n'est écrit ; aucun id.
//  Les sources : l'état déposé par le relais du Wochenplan (anschluss/appStand.js) lu par anschluss/echt.js `echtLesen`, comme le bandeau
//  des sources. Sans Wochenplan déposé ou sans droit : « Gesamtstand: nicht gelesen » (jamais un vert). L'heure avance d'une minute à la fois.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand, appStandZeiten } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { echtLesen } from "../../anschluss/echt.js"; import { useLaufRuhig } from "../../anschluss/laufRuhig1223.js";
import { maxAlterFuer } from "../../anschluss/maxAlter.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { gesamtFrischModell, NICHT_GELESEN } from "./gesamtFrisch.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

/** Pure pour les tests : le modèle arrive par props (null = rien lu). */
export function GesamtFrischAnsicht({ m }) {
  const titel = "Gesamtstand der Quellen";
  const art = m ? m.art : "nicht_gelesen";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-gesamt-frisch="" data-art={art} data-frisch={m && m.frisch ? "ja" : "nein"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" role="status" data-v2-gesamt-frisch-text="">{tt(m ? m.text : `Gesamtstand: ${NICHT_GELESEN}`)}</p>
      </div>
    </section>
  );
}

export function GesamtFrischHost() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt, setJetzt] = useState(minuteJetzt);
  useEffect(() => { const t = setInterval(() => setJetzt(minuteJetzt()), 60000); return () => clearInterval(t); }, []);
  const heute = tagVon(jetzt); const ruhig = useLaufRuhig(stand, heute); const zeitenRuhig = useMemo(() => (ruhig ? appStandZeiten() : {}), [ruhig]);   // perf:app_tempo_1223 (AUS : stand)
  const q = useMemo(() => { try { return stand && L && L.darf && L.darf.plan ? echtLesen(ruhig, { heute }) : null; } catch { return null; } }, [stand, ruhig, L, heute]);
  return <GesamtFrischAnsicht m={gesamtFrischModell({ q, stand: ruhig, L, zeiten: ruhig === stand ? appStandZeiten() : zeitenRuhig, jetzt, maxAlter: maxAlterFuer() })} />;
}
