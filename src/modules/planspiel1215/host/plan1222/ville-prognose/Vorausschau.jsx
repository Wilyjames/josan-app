// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — L'INTÉRIEUR de la « Vorausschau » (pied du lieu org.voraus, au-dessus de l'intérieur d'hier qui reste).
//  La voie du temps, puis le bâtiment dessiné (Ansicht1222) : une pièce par station, pour l'horizon choisi. Le même horizon que la carte.
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import Ansicht1222 from "../../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { PROGNOSE } from "./speicher.js";
import { hausModell } from "./haus.js";
import { Strecke } from "./Strecke.jsx";
import { horizontSatz } from "./worte.js";
import { PROGNOSE_CSS } from "./stil.js";

export function Vorausschau({ app = null, profil = "", onZiel = null, speicher = PROGNOSE }) {
  const s = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  useEffect(() => { speicher.oeffnen(app); }, [app, speicher]);
  const T = s.tafel, h = T ? T.horizonte.find((x) => x.key === s.horizont) : null;
  const innen = useMemo(() => { if (!T) return null; let v; try { v = new Set(ansichtenVon(profil)); } catch { v = new Set(); } return { modell1222: hausModell(T, s.horizont, { darf: (x) => v.has(x) }) }; }, [T, s.horizont, profil]);
  return (
    <section className="vpg" aria-label="Vorausschau" data-anker="planspiel.ville-prognose-1222">
      <style>{PROGNOSE_CSS}</style>
      <h3>Was auf uns zukommt</h3>
      {!T ? <p role="status">{s.grund || "Die Vorschau wird gerechnet …"}</p> : <>
        <Strecke tafel={T} wahl={s.horizont} onWahl={speicher.waehlen} gross />
        <p className="vpg-legende"><i data-art="erwartet" aria-hidden="true" /> erwartet verloren <i data-art="offen" aria-hidden="true" /> heute schon offen</p>
        <p className="vpg-satz" aria-live="polite"><b>{h.name}, {h.text}.</b> {horizontSatz(h)}</p>
        <p className="vpg-leise">Eine Schätzung, kein Ergebnis. Gerechnet: {T.standText}.{s.veraltet ? " Seitdem gibt es neue Daten." : ""} <button type="button" className="vpg-text" data-geste="vorschau-neu" onClick={speicher.neu}>Neu rechnen</button></p>
        <Ansicht1222 key={s.horizont} innen={innen} leiste={false} onZiel={onZiel} thema="dunkel" />
      </>}
    </section>);
}
