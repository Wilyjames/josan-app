// ============================================================
//  Z1-HF4 (13.12.2026) — contre-audit l. 203 / concept ch. 7 raccordement 6 « Une seule mémoire : les leçons d'Erfahrung
//  sont lues par la Machbarkeit, les Ketten ET le Planungsassistent ». Hier : Machbarkeit et Ketten seulement.
//  Clé NEUVE zwilling:planung_lehren_1213 (AUS : null, aucun nœud, aucune lecture) — en plus de zwilling:raccord_36_1213.
//  Une carte « Aus der Erfahrung » par chantier DISTINCT des propositions ouvertes (au plus 3), avec les fonctions que la
//  semaine y demande ; même lecture et même juge que la Machbarkeit (LehrenNebenan). Une leçon ne décide rien : le rang
//  du Planungsassistent ne change pas.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import LehrenNebenan from "./LehrenNebenan.jsx";
import { r36An } from "./schalter.js";

export const PLANUNG_LEHREN_SCHALTER = "zwilling:planung_lehren_1213";
export const planungLehrenAn = () => { try { return schalterAn(PLANUNG_LEHREN_SCHALTER) === true && r36An(); } catch { return false; } };
export const PLANUNG_LEHREN_MAX = 3;
const txt = (v) => (v == null ? "" : String(v).trim());

/** Les chantiers distincts (ordre d'apparition) et leurs fonctions, des lignes qui portent une proposition. */
export function planungOrte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !z.vorschlag || !txt(z.baustelle)) continue;
    const k = txt(z.baustelle);
    if (!m.has(k)) m.set(k, new Set());
    if (txt(z.funktion)) m.get(k).add(txt(z.funktion));
  }
  return [...m.entries()].slice(0, PLANUNG_LEHREN_MAX).map(([baustelle, f]) => ({ baustelle, funktion: [...f].sort() }));
}

export default function PlanungLehren({ zeilen = [], week = null, an = undefined, lehren = undefined } = {}) {
  const ein = an === undefined ? planungLehrenAn() : !!an;
  if (!ein) return null;
  const orte = planungOrte(zeilen);
  if (!orte.length) return null;
  return (
    <div data-anker="planung.lehren">
      {orte.map((o) => <LehrenNebenan key={o.baustelle} ort="planung" baustelle={o.baustelle} funktion={o.funktion} wochen={week ? [week] : null} an={true} lehren={lehren} />)}
    </div>
  );
}
