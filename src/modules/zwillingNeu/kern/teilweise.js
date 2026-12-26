// ZWILLING NEU — LA FILE DU SERVEUR, SANS CE QUI Y EST DIT DEUX FOIS NI À MOITIÉ (COORD4, C4-ABNAHME-3 et A2, 23.12.2026).
// « Rechnung fehlt » : la règle part du Leistungsnachweis angenommen (C2-UEBUNG M4). Un profil sans l'écran des LN ne peut pas la mesurer : ses « 6 » de la semaine ouverte
// n'étaient ni le vrai nombre, ni un minimum. Il ne mesure plus et ne publie plus ; il lit le nombre complet qu'un autre a mesuré, sans « mindestens ». Personne n'a
// mesuré : « nicht gelesen », jamais un 0 ni un chargement sans fin. Aucun droit n'est élargi : le serveur choisit les faits qu'il donne. PUR.
import { ansichtenVon } from "../../../lib/roles.js";
import { fuerAlle } from "./nachweisName.js"; import { LOHN_ABSCHLUSS_AB_TAG } from "../../../lib/vorschau/abschlussTag.js"; import { berlinJetzt } from "./zeit.js"; import { regelFuer } from "../../zwillingZustand/werKann1224.js";

/** Wie zwillingZustand/zustand.js#GESCHUETZT : solche Fakten gibt der Katalog nie weiter (der Test vergleicht). */
export const SCHUTZ = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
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
 * @returns { fakten, ungelesen: [regel] } — `ungelesen` : ni ce profil ne la mesure, ni un autre ne l'a fait savoir ; une règle qui n'est pas pour lui n'y est pas
 */
export function eigeneSicht(profil, roh, messung, { alleWochen = false, jetzt = new Date() } = {}) {
  const fakten = ohneErsatzzahl(roh, messung);
  return { fakten, ungelesen: [...fremdGemessen(profil, alleWochen).filter((r) => regelFuer(profil, r)), ...monatUngeprueft(profil, messung, jetzt)].filter((r) => !fakten.some((f) => f && f.regel === r)) };
}
/** A6 26.12 : la clôture du mois n'est contrôlée que par l'écran « Lohn (automatisch) ». Tant qu'il n'a pas été ouvert, la Lohnbuchhaltung lisait « 0 » dès le 25, comme si le mois pouvait se fermer.
 *  Avant le 25 la règle n'a rien à dire (lib/vorschau/lohn.js) ; rien de mesuré du tout : on lit encore. */
export const MONAT_REGEL = "monat_nicht_abschliessbar";
export const monatUngeprueft = (profil, messung, jetzt = new Date()) => (profil === "lohn" && messung && messung.gemessen.length && +berlinJetzt(+jetzt).tag.slice(8, 10) >= LOHN_ABSCHLUSS_AB_TAG && !messung.gemessen.includes(MONAT_REGEL) ? [MONAT_REGEL] : []);

/**
 * WAS DIESES GERÄT GEMESSEN HAT, STEHT SOFORT IN DER LISTE (23.12.2026). Es geht an den Server und kommt von dort zurück ; das waren zwei Wege nacheinander, in denen die
 * Zahl fehlte. Hier werden dieselben Fakten mit derselben Regel dazugelegt, mit der der Server sie ablegt (gleicher Name : der neue Text gilt ; Träger : wer in `inhaber` steht).
 * `gewiss` : der Server kann danach nichts anderes sagen. Zwei Dinge weiß dieses Gerät nicht, dann wartet die Zahl auf ihn : ein Fakt einer hier gemessenen Regel, den es
 * selbst nicht gefunden hat (von einem anderen Platz, oder erledigt), und ein eigener Fakt, den nur der Katalog diesem Profil gibt, solange er es noch nie
 * gesehen hat (katalogMerk.js). null : nichts zu mischen.
 */
export function mitEigenen(profil, stand, messung, { alleWochen = false, katalog = () => undefined, kannte = () => false } = {}) {
  if (!stand || !stand.ich.includes(profil) || !messung || !messung.gemessen.length) return null;
  const fremd = fremdGemessen(profil, alleWochen), gemessen = new Set(messung.gemessen.filter((r) => !fremd.includes(r))), da = new Map(stand.fakten.filter((f) => f && f.id).map((f) => [String(f.id).toLowerCase(), f])), mein = new Set(), neu = new Map();
  let gewiss = true; const erledigt = new Set();
  for (const roh of messung.fakten) {
    if (!gemessen.has(roh.regel)) continue;
    const id = `kompass:${roh.id}`, alt = da.get(id); mein.add(id);
    if (!alt && !(roh.inhaber || []).some((p) => stand.ich.includes(p))) {
      const kommt = roh.katalog_id && !SCHUTZ.includes(roh.regel) ? katalog(roh.regel) : false;
      if (kommt === undefined) gewiss = false; if (!kommt) continue;
    }
    const f = fuerAlle(roh); neu.set(id, { ...(alt || {}), ...f, id, quelle: "kompass", daten: f.daten, katalog_id: f.katalog_id || (alt && alt.katalog_id) || null });
  }
  // die Ersatzzahl fällt ohnehin weg (ohneErsatzzahl) : sie macht nichts ungewiss
  for (const f of ohneErsatzzahl(stand.fakten, messung)) if (f && f.quelle === "kompass" && gemessen.has(f.herkunft || f.regel) && !mein.has(String(f.id).toLowerCase())) { const id = String(f.id).toLowerCase(); if (kannte(id.replace(/^kompass:/, ""))) erledigt.add(id); else gewiss = false; }   // selbst gesehen und jetzt weg : erledigt, nicht ungewiss (RADAR 26.12)
  const fakten = stand.fakten.filter((f) => !f || !erledigt.has(String(f.id).toLowerCase())).map((f) => { const id = f && String(f.id).toLowerCase(), n = neu.get(id); if (n) neu.delete(id); return n || f; });
  return { stand: { ...stand, fakten: [...fakten, ...neu.values()] }, gewiss };
}
