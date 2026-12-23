// ============================================================
//  SMART CH9 · 12.11.2026 — LA CHAÎNE DE REMPLACEMENT SIMULÉE AVANT SON OUI.
//  (docs/PLAN-SMART-1112.md, CH9 : « une chaîne de remplacement montre
//  "simulé : n conflits" avant le oui ».)
//
//  Monté par ErsatzKetteHost SEULEMENT quand read_from["smart.zwilling_woche"]
//  = "an", qu'un remplaçant est choisi et que l'étape du plan attend encore son
//  oui. Il lit le dossier personnel (useVerwaltung) et pose le remplaçant sur
//  le Zwilling (`ersatzSimulieren`). Rien ne s'écrit.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { AUSNAHME_TEXT } from "../../../lib/zwilling/machbarkeit.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { ersatzSimulieren, simulationsKontext, WOCHE_PRUEFEN_TEXT } from "../../einsatzsteuerung/wochePruefen.js";   import { simulierenQ6, simKopie } from "../../zwillingRegler/leitstand/simulator.js"; import { q6An } from "../../zwillingRegler/q6/schalter.js";   // Z1 Q6 l.136 : le simulateur commun

const GRUND_WORT = Object.freeze({ ...AUSNAHME_TEXT, [WOCHE_PRUEFEN_TEXT.PERSON_UNBEKANNT]: "nicht in den Stammdaten" });

/** Le verdict, rendu. Exporté pour le banc. */
export function ErsatzSimulationErgebnis({ sim }) {
  if (!sim) return null;
  if (!sim.gelesen) {
    return <div className="kf-item" data-anker="kette.simulation.nicht-gelesen"><div className="kf-item-g">{tt(WOCHE_PRUEFEN_TEXT.SIMULIERT)}: {tt("nicht beurteilbar")}</div></div>;
  }
  return (
    <div className={"kf-item " + (sim.anzahl ? "orange" : "gruen")} data-anker="kette.simulation" data-konflikte={sim.anzahl}>
      <div className="kf-item-h">
        <b className="kf-item-t">{tt(WOCHE_PRUEFEN_TEXT.SIMULIERT)}: <span data-anker="kette.simulation.zahl">{sim.anzahl}</span> {tt(sim.anzahl === 1 ? "Konflikt" : WOCHE_PRUEFEN_TEXT.KONFLIKTE)}</b>
      </div>
      {sim.anzahl
        ? <div className="kf-item-g">{sim.konflikte.map((x) => tt(GRUND_WORT[x.grund] || x.grund)).join(" · ")}</div>
        : <div className="kf-item-g">{tt(WOCHE_PRUEFEN_TEXT.OHNE_KONFLIKT)}</div>}
      {sim.unsicher.length ? <div className="kf-item-g">{tt("zu bestätigen")}: {sim.unsicher.map((g) => tt(GRUND_WORT[g] || g)).join(" · ")}</div> : null}
      {sim.vorbehalt.length ? <div className="kf-item-g">{tt("nicht gelesen")}: {sim.vorbehalt.map((q) => tt(q)).join(", ")}</div> : null}
      <div className="kf-item-g">{tt("Eine Simulation: der Wochenplan ändert sich erst mit dem Ja.")}</div>
    </div>
  );
}

export default function ErsatzSimulation({ kontext, woche, zwilling }) {
  const vw = useVerwaltung();
  const z = zwilling || {};
  const sim = useMemo(() => (q6An() ? (q) => simulierenQ6("ersatz", q.kontext, simKopie(q)).roh : ersatzSimulieren)({
    weeks: z.weeks, sd: z.sd, verf: z.verf, antraege: z.antraege,
    dokumente: {
      maDokumente: vw.laedt ? null : vw.maDokumente, dokumentTypen: vw.laedt ? null : vw.dokumentTypen,
      schulungen: vw.laedt ? null : vw.schulungen, qualis: Array.isArray(z.qualis) ? z.qualis : null, maFunktionen: vw.laedt ? null : vw.maFunktionen,
    },
    kontext: simulationsKontext(kontext, woche),
  }), [kontext, woche, z.weeks, z.sd, z.verf, z.antraege, z.qualis, vw]);
  return <ErsatzSimulationErgebnis sim={sim} />;
}
