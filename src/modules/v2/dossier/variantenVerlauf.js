// ============================================================
//  V2 · DOSSIER · variantenVerlauf.js (compte 2, C2-AUDIT-14-15, 19.12.2026) — RECALCULER UNE VARIANTE SANS RÉÉCRIRE
//  SON RÉSULTAT HISTORIQUE (concept 14.2 : « Une variante conservée peut être recalculée sans réécrire son résultat
//  historique »). Écart trouvé à l'audit (docs/plan-1217/audit/AUDIT-14-15.md, E-14.2) : entscheidung.js
//  `varianteHinzufuegen` garde l'ancienne version SEULEMENT si l'appelant passe un `parent` nouveau ; un second recalcul
//  depuis le même parent (ou sans parent) rend le même id et REMPLACE le résultat précédent.
//  Ici : AJOUT SEULEMENT (moteur dossier aktiviert, entscheidung.js inchangé). `varianteNeuRechnen` chaîne toujours
//  sur la DERNIÈRE version de la variante nommée : chaque recalcul est une nouvelle version, l'histoire reste.
//  Clé concept:v2_audit_14_15_1219 (AUS) → rend le dossier tel quel, `{ ok: false }` : rien ne change.
//  PUR : importe seulement ./entscheidung.js.
// ============================================================
import { varianteHinzufuegen } from "./entscheidung.js";

export const AUDIT_14_15_SCHALTER = "concept:v2_audit_14_15_1219";
/** La clé, lue sur la carte déjà lue par l'appelant. Absente, illisible ou ≠ « an » → false. */
export function audit1415An(karte) {
  try { return !!karte && typeof karte === "object" && karte[AUDIT_14_15_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les versions d'une variante nommée, de la plus ancienne à la plus récente (suivant la chaîne `parent`). */
export function variantenVersionen(d, name) {
  const alle = (d && Array.isArray(d.varianten) ? d.varianten : []).filter((v) => v && txt(v.name) === txt(name));
  const kinder = new Map(alle.map((v) => [v.parent || null, v]));
  const ids = new Set(alle.map((v) => v.id));
  let v = alle.find((x) => !x.parent || !ids.has(x.parent)) || null;
  const kette = [];
  const gesehen = new Set();
  while (v && !gesehen.has(v.id)) { kette.push(v); gesehen.add(v.id); v = kinder.get(v.id) || null; }
  return kette;
}

/**
 * Recalcule une variante : nouvelle version rattachée à la dernière, l'ancienne reste intacte.
 * @returns { ok, dossier, version (n° 1…), vorher: variante|null, fehler }
 */
export function varianteNeuRechnen(d, { name, hypothesen = [], ergebnis = {}, abgelehnt = [], kosten = null } = {}, karte = null) {
  if (!audit1415An(karte)) return { ok: false, dossier: d, version: null, vorher: null, fehler: "Schlüssel aus" };
  if (!d || !txt(name)) return { ok: false, dossier: d, version: null, vorher: null, fehler: "Variante: Name nötig" };
  const kette = variantenVersionen(d, name);
  const vorher = kette.length ? kette[kette.length - 1] : null;
  const neu = varianteHinzufuegen(d, { name, parent: vorher ? vorher.id : null, hypothesen, ergebnis, abgelehnt, kosten });
  return { ok: true, dossier: neu, version: kette.length + 1, vorher, fehler: null };
}
