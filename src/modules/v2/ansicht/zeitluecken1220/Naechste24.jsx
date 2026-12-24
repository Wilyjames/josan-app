// ============================================================
//  V2 · ANSICHT · zeitluecken1220/Naechste24.jsx (compte 3, 20.12.2026) — la carte « Nächste 24 Std. » (concept §13.1 l. 932) :
//  par Schicht qui touche les 24 prochaines heures, son intervalle, le temps jusqu'au début (délai pour un secours), les postes
//  tenus au plan et le verdict ; la partie de la fenêtre qui n'est pas lue est nommée ; l'Abfahrt et le Vorlauf pour un secours
//  ne sont pas dans les données de l'app : « nicht gelesen » / « nicht festgelegt ». Rien n'est écrit, aucun bouton qui agit.
//  Monté dans l'écran Zeit par dazu.js (clé concept:v2_naechste_24_std_1220 ET concept:v2_echte_daten_1217). Aucun id, aucun nom.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { lauf } from "../../anschluss/echt.js"; import { useLaufRuhig } from "../../anschluss/laufRuhig1223.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { naechste24Modell, NICHT_GELESEN } from "./naechste24.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

/** Pure pour les tests : le modèle arrive par props (null = rien lu). */
export function Naechste24Ansicht({ m }) {
  const titel = "Nächste 24 Std.";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-naechste24="" data-abdeckung={m ? m.abdeckung : "nicht_gelesen"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" data-v2-naechste24-text="">{tt(m ? m.text : `${titel}: ${NICHT_GELESEN}`)}</p>
        {m && m.zeilen.length ? (
          <ul className="v2z-liste" data-v2-naechste24-zeilen="">
            {m.zeilen.map((z, i) => <li key={i} data-zustand={z.zustand || "nicht-gelesen"}><b>{tt(z.zeit)}</b> · {tt(z.text)}</li>)}
          </ul>
        ) : null}
        {m ? m.luecken.map((x, i) => <p key={i} className="v2e-leise" data-v2-naechste24-luecke="">{tt(x)}</p>) : null}
        <p className="v2e-leise" data-v2-naechste24-fehlt="">{tt(m ? m.abfahrt : `Abfahrt: ${NICHT_GELESEN}`)} · {tt(m ? m.vorlauf : "Vorlauf für Ersatz: nicht festgelegt")}</p>
      </div>
    </section>
  );
}

export function Naechste24Host() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt, setJetzt] = useState(minuteJetzt);
  useEffect(() => { const t = setInterval(() => setJetzt(minuteJetzt()), 60000); return () => clearInterval(t); }, []);
  const heute = tagVon(jetzt); const ruhig = useLaufRuhig(stand, heute);   // perf:app_tempo_1223 (AUS : stand)
  const l = useMemo(() => { try { return stand && L && L.darf && L.darf.plan ? lauf(ruhig, { heute }) : null; } catch { return null; } }, [stand, ruhig, L, heute]);
  return <Naechste24Ansicht m={naechste24Modell({ stand: ruhig, L, l, jetzt })} />;
}
