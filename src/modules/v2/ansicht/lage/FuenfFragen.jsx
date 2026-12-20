// ============================================================
//  V2 · LAGE · FuenfFragen.jsx (C3 ordre n°70, L1) — le bloc « Fünf Fragen » en tête de la Lage complète (concept 1.1).
//  Clé concept:v2_fuenf_fragen_1220 : AUS → null (rien rendu, rien calculé, l'écran à l'octet). Classes existantes seulement
//  (v2e-karte, v2l-dl), aucun CSS neuf. Fiche : docs/schalter/concept-v2-fuenf-fragen-1220.md.
// ============================================================
import { tt } from "../../../../i18n.js";
import { fuenfFragenAn, lageFuenfFragen, erstesHindernis } from "./fuenfFragen1220.js";

/** @param o { kopf, liste, glieder, gelesen, entscheidung: (v) => volet } */
export function fuenfFragenDazu({ kopf, liste, glieder, gelesen, entscheidung }) {
  if (!fuenfFragenAn()) return null;
  const v = gelesen ? erstesHindernis(liste) : null;
  const fragen = lageFuenfFragen({ kopf, liste, glieder, gelesen, hindernis: v ? entscheidung(v) : null });
  return (
    <div className="v2e-karte" data-v2l-fragen="">
      <h3>{tt("Fünf Fragen")}</h3>
      <dl className="v2l-dl">{fragen.map((f) => [
        <dt key={`f${f.nr}`}>{f.nr} · {tt(f.frage)}</dt>,
        <dd key={`a${f.nr}`} data-frage={f.key} data-zustand={f.zustand}>{tt(f.antwort)}</dd>,
      ])}</dl>
    </div>
  );
}
