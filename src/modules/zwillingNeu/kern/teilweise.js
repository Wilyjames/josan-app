// ZWILLING NEU — CE QU'UN PROFIL NE MESURE QU'EN PARTIE (COORD4 et C4-ABNAHME-3, 23.12.2026).
// Le serveur garde ce que n'importe quel poste a mesuré. Un profil sans l'écran des Leistungsnachweise ne compte que la semaine ouverte : il lisait « Fehlende
// Rechnungen: 6 », et 79 dès qu'un autre profil avait ouvert l'app avant lui. Son nombre ne dépend plus que de lui : sa propre mesure, et la carte dit « mindestens ».
// Aucun droit n'est élargi ; rien de plus n'est lu. PUR.
// « Pflichten vor dem Einsatz » n'en est pas : 2 au lieu de 56 venait d'une base neuve sans les Dokumenttypen de base, que la direction complète à sa première ouverture.
import { ansichtenVon } from "../../../lib/roles.js";

const OHNE_LN = (p) => { const a = ansichtenVon(p); return !(a.includes("ln") && a.includes("plan")); };   // la même porte que useC2Quellen (toutes les semaines)
const GRENZE = Object.freeze({ rechnung_fehlt: OHNE_LN });
const klein = (id) => String(id || "").toLowerCase().replace(/^kompass:/, "");

/**
 * Le repli à côté de la liste précise. Un profil sans le radar des Leistungsnachweise publie UN total (« ln_fehlt:gesamt », 6) ; un autre, les Schichten nommées (3) :
 * la file gardait les deux, et l'écran disait 9. Même fait, une seule forme (lib/entscheidungen.js, Wortlaut 266) : la précise. Elle est là si la file nomme des
 * Schichten, ou si CE navigateur a lu le radar lui-même (alors même un vrai 0 vaut plus que le total d'un autre).
 */
const GESAMT = "ln_fehlt:gesamt";
export function ohneErsatzzahl(fakten, messung) {
  const mein = messung && (messung.gemessen || []).includes("ln_fehlt") && !(messung.fakten || []).some((f) => klein(f.id) === GESAMT);
  return mein || fakten.some((f) => f && f.regel === "ln_fehlt" && klein(f.id) !== GESAMT) ? fakten.filter((f) => !f || klein(f.id) !== GESAMT) : fakten;
}

/**
 * @param roh      la file du serveur, brute (zwillingZustand) ; un préavis (daten.quelle_regel) suit la chose qu'il annonce
 * @param messung  { gemessen: [regel], fakten: [{ id, regel }] } de ce navigateur ; null : rien encore
 * @returns { fakten, teilweise: [regel], offen: [regel], ohne: [regel] } — `offen` : le serveur en connaît, et ce navigateur n'a encore rien mesuré ; `ohne` : il a mesuré, mais pas
 *   cette règle (sans le droit LN un profil n'en mesure rien, C2-UEBUNG M4) : elle ne viendra pas, l'attendre laissait « wird geladen » à l'écran pour toujours
 */
export function eigeneSicht(profil, roh, messung) {
  const fakten = ohneErsatzzahl(roh, messung);
  const regeln = Object.keys(GRENZE).filter((r) => GRENZE[r](profil)); if (!regeln.length) return { fakten, teilweise: [], offen: [], ohne: [] };
  const da = new Set(((messung && messung.fakten) || []).filter((f) => regeln.includes(f.regel)).map((f) => klein(f.id)));
  const von = (f) => (!f ? null : regeln.includes(f.regel) ? [f.regel, f.id] : f.daten && regeln.includes(f.daten.quelle_regel) ? [f.daten.quelle_regel, f.daten.quelle_fakt] : null);
  const bleibt = fakten.filter((f) => { const x = von(f); return !x || da.has(klein(x[1])); }), kennt = new Set((messung && messung.gemessen) || []);
  const fehlt = regeln.filter((r) => !kennt.has(r) && fakten.some((f) => f && f.regel === r));
  return { fakten: bleibt, teilweise: regeln.filter((r) => bleibt.some((f) => f && f.regel === r)), offen: messung ? [] : fehlt, ohne: messung ? fehlt : [] };
}
