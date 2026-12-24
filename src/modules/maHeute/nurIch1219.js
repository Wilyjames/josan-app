// ============================================================
//  I156 (compte 2, 19.12.2026) — « UN MITARBEITER NE VOIT QUE LUI-MÊME », AUSSI QUAND UN COLLÈGUE PORTE SON NOM.
//  Clé `ma:sicht_nur_ich_1219`, AUS par défaut. Fiche : docs/schalter/ma-sicht-nur-ich-1219.md.
//
//  Constat (banc scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs, monde piégé) : un HOMONYME (même nom,
//  autre fiche) prête au compte sa Schicht, ses Schichten à confirmer, son Unterkunft et sa Fahrgemeinschaft, parce que ces
//  écrans cherchent la personne PAR LE NOM :
//   · la bande et le tiroir Zwilling du MA (raccord7/MaZwilling.jsx, « Nächste Schicht ») ;
//   · zwillingMa/quellen.js (« Schicht bestätigen » : les listes de la porte de confirmation reprises telles quelles) ;
//   · « Dein Stand » (maHeute/components/DeinStand.jsx : Schicht, Unterkunft en repli par le nom, Fahrgemeinschaft) ;
//   · Tank : la liste des Schichten de la demande (kraftstoff/hooks.js#useMeineSchichten, par le nom seul) et le trajet planifié
//     (kraftstoff/verbrauchSchaetzung.js#planFahrten, id OU nom) — KraftstoffPlanHinweis chiffrait le trajet de l'homonyme.
//  Règle (décision C1 19.12 05:18Z/05:24Z, AN) : une ligne n'est au compte que si elle porte un id ET que c'est le sien.
//  Une ligne SANS id n'est jamais lue par le nom : elle est exclue de la vue MA ; un compte sans id ne se voit rien attribuer.
//  I157c : le périmètre d'I157 (assistant, maHeute/logic, homonymRestMaId, MaPlan) passe par `meineId` / `eigeneEinsaetze`.
//  AUS : chaque fonction rend son entrée telle quelle (même référence) — l'écran d'avant à l'octet.
//  Pur, sans lecture ; aucune paie.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js"; import { ohneStille } from "../unterkunft/stilleBetten.js";

export const NUR_ICH_SCHALTER = "ma:sicht_nur_ich_1219";
export function nurIchAn() {
  try { return schalterAn(NUR_ICH_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());

/** La ligne est-elle au compte ? Seulement quand la ligne ET le compte portent un id, et qu'ils sont égaux. */
export function meineId(zeileId, meId) {
  const a = txt(zeileId), b = txt(meId);
  return !!a && !!b && a === b;
}

/** La ligne n'est-elle PAS au compte ? (sans id d'un côté : pas au compte — jamais le nom) */
export function fremdeId(zeileId, meId) {
  return !meineId(zeileId, meId);
}

/** Un Einsatz qui n'est pas au compte ? (AN seulement ; case ou compte sans id : pas au compte) */
export function fremderEinsatz(e, meId, an = nurIchAn()) {
  return !!an && !!e && fremdeId(e.maId, meId);
}

/** La fiche d'un Einsatz dans une liste de Mitarbeiter : AN et case avec id → l'id seul ; sinon la règle d'avant (id ou nom). */
export function ficheDesEinsatzes(mitarbeiter, e, an = nurIchAn()) {
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  if (an && e && txt(e.maId)) return liste.find((x) => x && txt(x.id) === txt(e.maId)) || null;
  return liste.find((x) => x && ((e.maId && x.id === e.maId) || gleicherName(x.name, e.name))) || null;
}

/** Des Einsätze (nextShifts, listes de confirmation, Anträge…) : seulement ceux au compte (`maIdVon` lit l'id de la ligne).
 *  AUS : la liste telle quelle. AN, compte sans id : aucune. Rien n'est retiré → même référence. */
export function eigeneEinsaetze(liste, meId, an = nurIchAn(), maIdVon = (e) => e && e.maId) {
  if (!an || !Array.isArray(liste)) return liste;
  const r = liste.filter((e) => !!e && meineId(maIdVon(e), meId));
  return r.length === liste.length ? liste : r;
}

/** Les Unterkünfte, sans les Belegungen d'une autre fiche (maUnterkunftAm cherche aussi par le nom). */
export function eigeneUnterkuenfte(unterkuenfte, meId, an = nurIchAn()) {
  if (!an || !Array.isArray(unterkuenfte)) return ohneStille(unterkuenfte);   // T4 24.12 : un lit pas encore annoncé ne se lit pas ici
  return ohneStille(unterkuenfte).map((u) => (u && Array.isArray(u.belegungen) && u.belegungen.some((b) => !b || fremdeId(b.maId, meId))
    ? { ...u, belegungen: u.belegungen.filter((b) => !!b && meineId(b.maId, meId)) } : u));
}

/** Les Fahrgemeinschaften où le compte est vraiment, par l'id seul (une place sans id n'est à personne ; `name` n'est plus lu). */
export function eigeneFahrgemeinschaften(fgListe, meId, name, an = nurIchAn()) {
  if (!an || !Array.isArray(fgListe)) return fgListe;
  const ich = (p) => !!p && meineId(p.maId, meId);
  const r = fgListe.filter((f) => f && (ich(f.fahrer) || (Array.isArray(f.mitfahrer) && f.mitfahrer.some(ich))));
  return r.length === fgListe.length ? fgListe : r;
}

/** I157c — `meinFahrzeug` (fuhrpark/logic.js) : AN, seulement le véhicule attribué à l'id du compte (« zugeordnet ») ou repris par
 *  un protocole qui porte cet id ; un protocole sans id n'est plus reconnu au nom. AUS : le résultat tel quel. */
export function eigenesFahrzeug(treffer, meId, an = nurIchAn()) {
  if (!an || !treffer) return treffer;
  if (!txt(meId)) return null;
  if (treffer.grund === "zugeordnet") return treffer;
  return meineId(treffer.protokoll && treffer.protokoll.maId, meId) ? treffer : null;
}
