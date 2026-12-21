// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, B1) — UN ÉCRAN DU JUMEAU N'APPELLE PLUS UNE PORTE QUE LE PROFIL N'A PAS.
//  Clé `zwilling:freigabe_vorab_1216` (fiche docs/schalter/zwilling-freigabe-vorab-1216.md). AUS : chaque fonction rend
//  « ja » (appeler, comme hier) et rien n'est retenu.
//  Les règles sont CELLES DU SERVEUR, lues sur ce que le client sait déjà (aucune lecture de plus) :
//   · bureau du Zwilling (zwilling_zustand_garde, zwilling_buero_garde, zwilling_regler_garde : zwilling_konto_profile
//     non vide) = une session du bureau (sans maId) dont le profil principal ou un profil secondaire est un profil du
//     bureau (BUERO_PROFILE = zwilling_buero_profile) ;
//   · Tagesbericht (tagesbericht_konto : role = disposition) = une session du bureau (sans maId) ;
//   · mesure d'un profil (zwilling_messung_darf : profil ∈ zwilling_verteil_profile) = le profil est dans la liste que
//     le serveur a rendue à la dernière lecture de la file (zwilling_fakten_lesen → ich) ; liste pas encore lue : les
//     profils du compte (sur-ensemble : le serveur juge le reste).
//   Session inconnue (aucun acteur) : on appelle, le serveur juge — comme hier.
//  Filet : un refus 42501 d'une porte est retenu pour la session (même porte, mêmes arguments) : elle n'est plus rappelée.
//  Ce qui est rendu à la place d'un appel : { fehler: true, code: "FREIGABE", nichtFreigegeben: true } → « Nicht freigegeben ».
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // A61 (DOSSIER) : le lecteur PUR de la même carte read_from (backendFlag le pose), plus le magasin
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { BUERO_PROFILE } from "./stand.js";

export const FREIGABE_SCHALTER = "zwilling:freigabe_vorab_1216";
export function freigabeVorabAn() { try { return schalterAn(FREIGABE_SCHALTER) === true; } catch { return false; } }
export const NICHT_FREIGEGEBEN = "Nicht freigegeben.";
export const nichtFreigegeben = () => ({ fehler: true, code: "FREIGABE", nichtFreigegeben: true });

let LESER = () => verlaufAkteur();
/** Bancs : l'acteur et l'état de la file injectés. */
export function _freigabeLeserSetzen(f) { LESER = typeof f === "function" ? f : () => verlaufAkteur(); }
const REFUSIERT = new Set();
export function _freigabeZuruecksetzen() { REFUSIERT.clear(); }

const akteur = () => { try { return LESER() || null; } catch { return null; } };
// C2b 17.12 : la session Mitarbeiter se lit à son profil (App.jsx pose drole « mitarbeiter »), JAMAIS à maId :
// sous verlauf:akteur_ma_id, un compte de BUREAU qui a une fiche porte aussi maId (App.jsx, setVerlaufAkteur du bureau).
export const maSitzung = (a) => !!a && (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter");
const profileVon = (a) => [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].filter(Boolean).map(String);

/** Session du bureau (role disposition) ? true / false ; null = inconnu (on appelle). */
export function bueroSitzung() {
  const a = akteur();
  if (!a) return null;
  return !maSitzung(a);
}

/** Le compte a-t-il un profil du bureau du Zwilling ? true / false ; null = inconnu. */
export function zwillingBuero() {
  const a = akteur();
  if (!a) return null;
  if (maSitzung(a)) return false;
  return profileVon(a).some((p) => BUERO_PROFILE.includes(p));
}

/** La mesure de `profil` est-elle à moi ? `ich` : la liste rendue par le serveur (zwilling_fakten_lesen), ou null. */
export function messungDarf(profil, ich = null) {
  if (!profil) return null;
  if (Array.isArray(ich)) return ich.includes(profil);
  const a = akteur();
  if (!a) return null;
  if (maSitzung(a)) return false;
  return profileVon(a).filter((p) => BUERO_PROFILE.includes(p)).includes(profil);
}

const schluesselVon = (name, args) => `${name}|${JSON.stringify(args || {})}`;

/** Faut-il NE PAS appeler ? AUS : toujours false. `pruefen` : () => true | false | null (null : inconnu, on appelle). */
export function vorabGesperrt(name, args, pruefen) {
  if (!freigabeVorabAn()) return false;
  if (REFUSIERT.has(schluesselVon(name, args))) return true;
  try { return (typeof pruefen === "function" ? pruefen() : null) === false; } catch { return false; }
}

/** Retient un refus 42501 pour la session (AUS : rien). */
export function refusMerken(name, args, code) {
  if (freigabeVorabAn() && String(code || "") === "42501") REFUSIERT.add(schluesselVon(name, args));
}

/**
 * Passe l'appel `ruf()` par le pré-contrôle. AUS : ruf() tel quel.
 * `ruf` rend { …données } ou { fehler, code } (les portes du jumeau ne lèvent pas).
 */
export async function freigabeTor(name, args, pruefen, ruf) {
  if (!freigabeVorabAn()) return ruf();
  if (vorabGesperrt(name, args, pruefen)) return nichtFreigegeben();
  const r = await ruf();
  if (r && r.fehler) refusMerken(name, args, r.code);
  return r;
}
