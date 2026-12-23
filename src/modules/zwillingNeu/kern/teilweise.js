// ZWILLING NEU — LA FILE DU SERVEUR, SANS CE QUI Y EST DIT DEUX FOIS NI À MOITIÉ (COORD4, C4-ABNAHME-3 et A2, 23.12.2026).
// « Rechnung fehlt » : la règle part du Leistungsnachweis angenommen (C2-UEBUNG M4). Un profil sans l'écran des LN ne peut pas la mesurer : ses « 6 » de la semaine ouverte
// n'étaient ni le vrai nombre, ni un minimum. Il ne mesure plus et ne publie plus ; il lit le nombre complet qu'un autre a mesuré, sans « mindestens ». Personne n'a
// mesuré : « nicht gelesen », jamais un 0 ni un chargement sans fin. Aucun droit n'est élargi : le serveur choisit les faits qu'il donne. PUR.
import { ansichtenVon } from "../../../lib/roles.js";

const OHNE_LN = (p) => { const a = ansichtenVon(p); return !(a.includes("ln") && a.includes("plan")); };   // la même porte que useC2Quellen (toutes les semaines)
/** Les règles que ce profil ne mesure pas lui-même. `alleWochen` : la clé « toutes les semaines » ; sans elle, chacun mesure la même semaine. */
export const fremdGemessen = (profil, alleWochen) => (alleWochen && OHNE_LN(profil) ? ["rechnung_fehlt"] : []);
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
 * @param roh      la file du serveur, brute (zwillingZustand)
 * @param messung  { gemessen: [regel], fakten: [{ id, regel }] } de ce navigateur ; null : rien encore
 * @returns { fakten, ungelesen: [regel] } — `ungelesen` : ni ce profil ne la mesure, ni un autre ne l'a fait savoir
 */
export function eigeneSicht(profil, roh, messung, { alleWochen = false } = {}) {
  const fakten = ohneErsatzzahl(roh, messung);
  return { fakten, ungelesen: fremdGemessen(profil, alleWochen).filter((r) => !fakten.some((f) => f && f.regel === r)) };
}
