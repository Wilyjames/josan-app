// ============================================================
//  DER ZWILLING LÖST · ZIELE (JUMEAU-2, 25.12.2026 ; Concept 1 n° 3). PUR ; die Türen : u-ziel-tueren.js.
//  Ding : ziel:<id> (zwillingRegler/leitstand/ziele.js), Ursache « durch ». Vorher stand dort nur « Durchführung eintragen » an die Einsatzleitung : ein Ziel ist keine Schicht.
//  Wer das Ziel gesetzt hat, urteilt ; die Abteilung, der es gehört, meldet. Das prüft koordination/repository.js selbst, `kann` fragt vorher.
// ============================================================
import { ids } from "./vertrag.js";

const passt = (d) => /^ziel:./u.test(d.id), basis = { ursache: "durch", recht: null, einzeln: true, passt, args: (dinge) => ({ dinge: ids(dinge) }) };
export const LOESUNGEN = Object.freeze([
  { ...basis, id: "ziel-erreicht", haupt: true, porte: "zielErreicht", kann: "zielUrteilKann", kurz: "Erreicht", danach: "erreicht", knopf: (n) => (n === 1 ? "Ziel ist erreicht" : `${n} Ziele sind erreicht`), wirkung: () => "Das Ziel gilt danach als erreicht, mit Datum und deinem Namen." },
  { ...basis, id: "ziel-melden", haupt: true, porte: "zielMelden", kann: "zielMeldenKann", kurz: "Melden", danach: "gemeldet", knopf: () => "Als erreicht melden", wirkung: () => "Wer das Ziel gesetzt hat, bekommt deine Meldung und prüft sie. Das lässt sich nicht zurücknehmen." },
  { ...basis, id: "ziel-erinnern", haupt: false, porte: "zielErinnern", kann: "zielErinnernKann", kurz: "Erinnern", danach: "erinnert", knopf: () => "Abteilung an das Ziel erinnern", wirkung: () => "Die Abteilung, der das Ziel gehört, bekommt eine Nachricht mit dem Ziel und seinem Tag." },
]);
