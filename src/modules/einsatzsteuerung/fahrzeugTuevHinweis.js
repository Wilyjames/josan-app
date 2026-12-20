// ============================================================
//  VAGUE 3 · F2 point 3 (30.11.2026) · C36 — le véhicule du Fahrer au TÜV échu, dans le Wochenplan.
//
//  Constat (code de train53) : la Zuordnung du Fuhrpark refuse déjà un véhicule au TÜV échu
//  (fuhrpark/repository.js, REP.1 : `fahrzeugNutzungssperre`) et la carte le dit (⛔). Mais un véhicule
//  attribué AVANT l'échéance reste chez son conducteur, et le plan met ce conducteur au volant (case
//  « auto ») sans un mot : seul l'écran Fuhrpark-Bedarf (`planBedarf.js#fahrzeugBedarf`, motif « tuev »)
//  le voyait.
//
//  Ici, la même lecture que `planBedarf.js#fahrzeugDesMa` (la période historisée d'abord, sinon le
//  conducteur courant d'un véhicule sans période ce jour-là) et la même échéance que
//  `fuhrpark/logic.js#fahrzeugNutzungssperre` (le TÜV vaut jusqu'à `tuevBis` inclus, jour de Berlin).
//  Recopiée et non importée : `fuhrpark/logic.js` → `kraftstoff/logic.js` → `verbrauchSchaetzung.js`
//  → `einsatzsteuerung/logic.js` ferait un cycle d'imports. Le banc v3-f2-plan-flotte vérifie que les
//  deux disent la même chose (parité sur une grille de cas). PUR : ni réseau, ni React.
// ============================================================
import { berlinTag } from "../../lib/dates.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Le jour (Berlin) d'une valeur : une date nue reste elle-même ; un instant devient son jour de Berlin. */
const dtag = (x) => (x ? (ISO.test(String(x)) ? String(x) : (berlinTag(x) || String(x).slice(0, 10))) : null);

function periodeAm(zuordnungen, passt, d) {
  const cands = (zuordnungen || []).filter((z) => z && passt(z) && dtag(z.von) && dtag(z.von) <= d && (!z.bis || d <= dtag(z.bis)));
  if (!cands.length) return null;
  cands.sort((a, b) => String(b.von || "").localeCompare(String(a.von || "")));
  return cands[0];
}

/** Le véhicule d'un MA un jour donné (miroir de planBedarf.js#fahrzeugDesMa). */
export function fahrzeugDesFahrersAm({ zuordnungen = [], fahrzeuge = [], maId = "", datum = "" } = {}) {
  const d = dtag(datum);
  if (!maId || !d) return null;
  const p = periodeAm(zuordnungen, (z) => z.mitarbeiterId === maId, d);
  if (p && p.fahrzeugId) return (fahrzeuge || []).find((f) => f && f.id === p.fahrzeugId) || { id: p.fahrzeugId };
  return (fahrzeuge || []).find((f) => f && f.mitarbeiterId === maId
    && !periodeAm(zuordnungen, (z) => z.fahrzeugId === f.id, d)) || null;
}

/** Le jour `tuevBis` si le TÜV est échu au jour `iso` (il vaut jusqu'à ce jour inclus), sinon null. */
export function tuevAbgelaufenAm(fahrzeug, iso) {
  const bis = dtag(fahrzeug && fahrzeug.tuevBis);
  if (!bis || !ISO.test(bis) || !ISO.test(String(iso || ""))) return null;
  return bis < iso ? bis : null;
}
