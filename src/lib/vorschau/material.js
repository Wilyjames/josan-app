// ============================================================
//  SMART v2 · LOT J, PARTIE 1 · 07.10.2026 — LA VORSCHAU DU MATERIAL.
//  (Concept V2 §3, ligne Vorschau : « matériel dû » ; §13 J ; clause 385.)
//
//  Une SOURCE de la file unique : le matériel dont le retour est DÛ et
//  dépassé. La règle du radar du module (`offeneRueckgaben`, Wortlaut 160 et
//  S77 : Einsatz terminé, trop longtemps dehors, chantier supprimé) est LUE,
//  jamais recopiée. Ce qui est déjà en Prüfung (retour photographié, en
//  attente de Freigabe) ne se réclame plus.
//
//  `null` quand l'inventaire ou les mouvements n'ont pas été lus.
// ============================================================
import { offeneRueckgaben } from "../../modules/material/logic.js";
import { berlinTag } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** l-revue-b (11.11.2026) — LA FRIST SUIT LE MOTIF RETENU. Avant : `entfallenFrist
 *  || ende`, quel que soit le motif — un article « trop longtemps dehors » sur
 *  une Baustelle encore au plan portait la FIN DU PLAN, donc une échéance à
 *  venir sur une ligne « überfällig ». « alter » n'a pas de date limite propre
 *  ici (le radar la calcule sur `seit`) : vide, comme l'épingle le banc SMART J. */
const fristZumGrund = (r) => {
  const g = txt(r.grund);
  // …et elle se lit au JOUR DE BERLIN : `toISOString().slice(0, 10)` rendait la
  // veille pour une Frist tombée entre 00:00 et 01:00/02:00 (heure de Berlin).
  if (g === "entfallen") return berlinTag(r.entfallenFrist);
  if (g === "einsatz" || g === "beides") return berlinTag(r.ende);
  return "";
};

/** @returns {Array|null} un objet par (article × Baustelle) en retard. */
export function materialRueckgabeQuelle({
  inventar = null, bewegungen = null, weeks = null, rueckgaben = [], jetzt = null,
  _radar = offeneRueckgaben,   // pour les bancs : la règle du radar, injectable
} = {}) {
  if (!Array.isArray(inventar) || !Array.isArray(bewegungen)) return null;
  const now = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  return _radar(inventar, bewegungen, Array.isArray(weeks) ? weeks : [], now,
    Array.isArray(rueckgaben) ? rueckgaben : [])
    .filter((r) => r && r.ueberfaellig && (+r.menge || 0) > (+r.inPruefung || 0))
    .map((r) => ({
      id: `${txt(r.artikelId)}|${txt(r.baustelle)}`,
      name: txt(r.name),
      baustelle: txt(r.baustelle) === "—" ? "" : txt(r.baustelle),
      stand: txt(r.grund),
      frist: fristZumGrund(r),
    }));
}
