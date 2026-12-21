// ============================================================
//  Z1 · N3 (13.12.2026) — reste de la ligne 339, part (2) : UNE SEULE CLÉ PAR OBJET (clé n3:q2_reste_1213).
//  t7 (q5t7/gesteObjekt.js) relie une entrée du Verlauf à l'objet du Zwilling par kurzHash d'une chaîne canonique :
//    · Schicht   « schicht:<semaine>|<bloc>|<jour> »
//    · véhicule  « fahrzeug-id:<id du véhicule> »
//    · projet    « projekt:<id du projet> »
//  Hier, les assistants hachaient chacun SA chaîne (« semaine|jour|b0:t3 », la clé du Besetzungsabgleich nue, l'id brut
//  du véhicule, « projekt|id ») : le même objet portait plusieurs références, aucun lien n'était possible.
//  Ici, les chaînes canoniques, écrites UNE fois. Ce module ne hache pas (l'appelant tient déjà kurzHash : pas de cycle
//  d'import avec assistenten.js) ; il rend "" quand la forme n'est pas sûre — l'appelant garde alors sa clé d'hier.
//  AUS : objektSchluesselAn() = false, chaque assistant hache sa chaîne d'hier, à l'octet.
//  Jamais une personne, une absence, un Zeitbefund, la paie, un accident ou une maladie : seulement Schicht, véhicule, projet.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";

export const OS_SCHALTER = "n3:q2_reste_1213";
export const objektSchluesselAn = () => { try { return readFromKarte()[OS_SCHALTER] === "an"; } catch { return false; } };

const str = (x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : "");
const ok = (s) => s !== "" && s.length <= 200;

/** « schicht:<semaine>|<bloc>|<jour> » — la même chaîne que gesteObjekt (planung / durchfuehrung) ; "" si douteux. */
export function schichtKette(woche, bi, d) {
  const w = str(woche), b = str(bi), t = str(d);
  return ok(w) && /^\d+$/.test(b) && /^\d+$/.test(t) && Number(t) <= 6 ? `schicht:${w}|${b}|${t}` : "";
}

/** Depuis la clé historique « semaine|bloc|jour » (lib/schichtId.js, Besetzungsabgleich) — découpée par la DROITE. */
export function schichtKetteAusSchluessel(schluessel) {
  const m = /^(.+)\|(\d+)\|(\d+)$/.exec(str(schluessel));
  return m ? schichtKette(m[1], m[2], m[3]) : "";
}

/** Depuis une réconciliation d'absences : la semaine + `schichtKey` « b<bloc>:t<jour>(:p<poste>) » (le poste tombe :
 *  deux absences sur la même Schicht restent UN fait). */
export function schichtKetteAusAbgleich(weekTag, schichtKey, day) {
  const m = /^b(\d+):t(\d+)(?::p\d+)?$/.exec(str(schichtKey));
  if (!m) return "";
  if (day != null && str(day) !== "" && Number(day) !== Number(m[2])) return "";
  return schichtKette(weekTag, m[1], m[2]);
}

/** « fahrzeug-id:<id> » — la même chaîne que gesteObjekt (fuhrpark). */
export function fahrzeugKette(id) {
  const s = str(id);
  return ok(s) && !s.includes(":") ? `fahrzeug-id:${s}` : "";
}

/** « projekt:<id> » — la même chaîne que gesteObjekt (projekte). */
export function projektKette(id) {
  const s = str(id);
  return ok(s) ? `projekt:${s}` : "";
}

/** L'id du véhicule d'un fait TÜV du Kompass : son identifiant est « fahrzeug_tuev_laeuft_ab:<id> » (objektSchluessel de
 *  lib/entscheidungen.js : sid, sinon id, sinon nom). Rendu seulement si le fait le porte. */
export function fahrzeugIdAusFakt(e) {
  if (!e || e.regel !== "fahrzeug_tuev_laeuft_ab") return "";
  const id = str(e.id);
  const p = "fahrzeug_tuev_laeuft_ab:";
  return id.startsWith(p) ? str(id.slice(p.length)) : "";
}
