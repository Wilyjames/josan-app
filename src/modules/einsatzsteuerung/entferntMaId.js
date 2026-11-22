// ============================================================
//  22.11.2026 — plan/schicht_entfernt PORTE LE maId.
//
//  Vider une case du Wochenplan écrivait au journal le NOM seul
//  (App.jsx : setP, delP → plan/schicht_entfernt ; meldeEntfernt →
//  planung/aus_schicht_entfernt). Avec deux homonymes, la ligne ne disait pas
//  lequel. La référence : StammdatenSchirm.jsx pose déjà `details.maId`.
//
//  Sous read_from["plan:schicht_entfernt_maid_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/plan-schicht-entfernt-maid-1122.md) : `details.maId` est
//  AJOUTÉ. L'identifiant est celui que la CASE porte (`zellenKennung`) ; sans lui, un nom ne vaut que
//  s'il ne désigne qu'une personne — sinon `null` (jamais un homonyme deviné).
//  Le nom reste, rien n'est retiré. ÉTEINT : l'objet rendu est celui reçu.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { maSuchen } from "./logic.js";

export const SCHICHT_ENTFERNT_MAID_SCHALTER = "plan:schicht_entfernt_maid_1122";
export function schichtEntferntMaIdAn() { try { return schalterAn(SCHICHT_ENTFERNT_MAID_SCHALTER) === true; } catch { return false; } }

const sauber = (v) => (v == null ? "" : String(v).trim());

/**
 *  REVUE M8 (22.11) — L'IDENTIFIANT QUE LA CASE PORTE, pour la colonne écrite.
 *  `zellenEntscheidung` rend `entferntId` = `personDerZelle(…).maId`, qui pour une
 *  case SANS identifiant rend le premier des homonymes (logic.js : `eindeutig:false`,
 *  mais l'id quand même). Le journal ne prend donc jamais cet identifiant-là :
 *  il lit la case. « gemeldet » → `maId` ; « abgerechnet » → `abMaId`, ou `maId`
 *  quand la colonne est vide (« wie gemeldet »). Rien dans la case → "" (et
 *  `entferntMitMaId` ne résout alors le nom que s'il est unique).
 */
export function zellenKennung(zelle, feld) {
  const z = zelle && typeof zelle === "object" ? zelle : {};
  if (feld === "abgerechnet") return sauber(z.abgerechnet) ? sauber(z.abMaId) : sauber(z.maId);
  return sauber(z.maId);
}

/** Les `details` de la ligne de journal, avec `maId` sous la clé. Ne lève jamais. */
export function entferntMitMaId(details, wer = {}) {
  if (!schichtEntferntMaIdAn()) return details;
  let id = "";
  try {
    id = sauber(wer && wer.maId);
    if (!id && wer && sauber(wer.name)) {
      const treffer = maSuchen(wer.stammdaten, sauber(wer.name));
      if (treffer.length === 1) id = sauber(treffer[0].id);
    }
  } catch { id = ""; }
  return { ...(details || {}), maId: id || null };
}
