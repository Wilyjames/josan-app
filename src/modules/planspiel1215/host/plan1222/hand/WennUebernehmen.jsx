// PLAN 1222 · HAND — « Übernehmen » unter einer Möglichkeit von « Wenn? » (WennEins1222.jsx / WennEinsOptionen1222.jsx). Clé planspiel:plan_konzept_1222.
import { useEffect, useMemo, useRef, useState } from "react";
import { Knopf, Gesten } from "../design/Bauteile.jsx";
import HandUebernehmen from "./HandUebernehmen.jsx";
import { wennAktionen } from "./ausWenn.js";
import { handFenster } from "./fenster.js";
import { handStilSetzen } from "./stil.js";

/** Le vrai nom de la Stammdatei (la case du plan le porte), pas l'affichage abrégé de la Probe. */
const nameAus = (f) => (id) => (String(id).startsWith("name:") ? "" : ((((f || {}).stammdaten || {}).mitarbeiter || []).find((m) => m && String(m.id) === String(id)) || {}).name || "");
/** `r` : le résultat choisi ; `titel` : ce que la personne a joué (journal). */
export default function WennUebernehmen({ r, titel = "Probe", fenster = handFenster, porten = null, onNeuRechnen = null }) {
  const [auf, setAuf] = useState(null), karte = useRef(null), f = fenster();
  useEffect(() => { handStilSetzen(); }, []);
  const jetzt = useMemo(() => wennAktionen({ r, wochen: f && f.weeks, antraege: f && f.antraege, namen: nameAus(f) }), [r]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (auf && karte.current) karte.current.scrollIntoView({ block: "nearest" }); }, [auf]);
  const { aktionen, handarbeit } = auf || jetzt;   // ouverte, la liste ne change plus sous la main (le plan bouge pendant l'exécution)
  if (!aktionen.length && !handarbeit.length) return null;
  return (
    <section className="hd-wenn" data-hand-wenn={auf ? "auf" : "zu"} aria-label="Übernehmen" ref={karte}>
      {!f ? <p className="hd-grund">Der Wochenplan ist hier noch nicht geladen. Zum Übernehmen bitte kurz warten.</p>
        : auf ? <HandUebernehmen titel={titel} aktionen={aktionen} simuliertAm={auf.am} {...(porten ? { porten } : null)} onNeuRechnen={onNeuRechnen} onZu={() => setAuf(null)} />
          : aktionen.length ? <><Gesten><Knopf art="haupt" data-hand-wenn-auf="" onClick={() => setAuf({ ...jetzt, am: new Date().toISOString() })}>Übernehmen</Knopf></Gesten>
            <p className="hd-neben">Du siehst erst die Liste. Geändert wird nur nach deinem Ja. Das Ereignis selbst, zum Beispiel eine Krankmeldung, wird dabei nicht eingetragen.</p></> : null}
      {handarbeit.length ? <div><p className="hd-neben"><strong>{aktionen.length ? "Das bleibt von Hand" : "Hier geht es nur von Hand"}</strong></p><ul className="hd-hand">{handarbeit.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
    </section>
  );
}
