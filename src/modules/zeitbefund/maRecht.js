// ============================================================
//  EXT-20 · Hotfix 3.5.2 (28.10.2026) — CE QUE LE MITARBEITER ÉCRIT DANS LA
//  ZEITERFASSUNG. ORDRE DE LE PROPRIÉTAIRE, deux phrases, mot pour mot :
//
//   « le mitarbeiter a le droit d'écrire son Zeiterfassung mais ce serait
//     geprüft par le Lohn-Manager qui peut le modifier à sa guise »
//   « non, le Sakra est le chef de la Baustelle, il doit écrire les entrées
//     des Mitarbeiter qui étaient au chantier avec lui »
//
//  LE REFUS MESURÉ (Ereignis zeitbefund.zugriff_verweigert, Behzad, 28.10) :
//  l'écran demandait la matrice (`rechteDienst.fehler("zeitbefund",
//  "mitarbeiter")`) — un mot qui n'y figure dans aucun domaine, donc « nein »
//  à chaque rendu, et une ligne de Verlauf par rendu. La matrice reste
//  INTACTE (roles.js, `zeitbefund`) : elle dit qui écrit TOUTE la
//  Zeiterfassung. Le Mitarbeiter n'en reçoit qu'une case, et cette règle-ci
//  dit laquelle.
//
//  LA RÈGLE, UNE SEULE, LUE PAR LA PORTE (`zeitbefundRepository.istSetzen`)
//  ET PAR L'ÉCRAN ; son miroir serveur est
//  20261030260000_ext20_zeiterfassung_sakra_schreibt.sql (« schicht_sakra »,
//  trg_15z) — le banc ext20-sakra-schreibt-fuer-seine-schicht les rejoue
//  côte à côte :
//   · sa propre case (la cellule du plan à son nom) ;
//   · les cases de SA Schicht — même bloc, même jour — quand il y tient une
//     fonction Sakra (150/175, `isSakraEinsatz` : la source de « ⭐ Sakra »
//     et de `sakraOf`, rien de neuf) ;
//   · jamais une case GEPRÜFT : le Lohn-Manager l'a tranchée, elle est en
//     lecture pour le Mitarbeiter, et le Lohn-Manager la change à sa guise.
//
//  « GEPRÜFT » A UN NOM : `geprueft: { von, rolle, am }` sur la case de
//  `state:ist`, posé par la porte quand l'écrivain décompte la paie
//  (`abrechnungRolleFehler` → `sonder.zeit_abrechnen`, role_permissions —
//  le même nom que le serveur lit par `hat_recht`). Un autre profil qui
//  réécrit l'heure le retire : l'heure n'est plus celle qui a été vue.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { isSakraEinsatz } from "../../lib/lohn.js";
import { abrechnungRolleFehler } from "./abrechnung.js";

export const MA_ROLLE = "mitarbeiter";

export const ZEIT_MA_FREMD =
  "Der Mitarbeiter schreibt nur seine eigene Zeiterfassung — die seines Teams nur als Sakra dieser Schicht (gleiche Baustelle, gleicher Tag)";
export const ZEIT_MA_GEPRUEFT =
  "Vom Lohn-Manager geprüft — dieser Eintrag ist für den Mitarbeiter nur lesend";
export const ZEIT_MA_NUR_IST =
  "Der Mitarbeiter trägt hier nur Ist-Zeiten ein (der Sakra für seine Schicht) — alles andere prüft der Lohn-Manager";

/** La session est-elle celle d'un Mitarbeiter (Sakra compris) ? */
export const istMaRolle = (rolle) => clean(rolle).toLowerCase() === MA_ROLLE;

/** La case porte-t-elle la Prüfung du Lohn-Manager ? (case brute ou branche `ist`) */
export function istGeprueft(ist) {
  return !!(ist && typeof ist === "object" && ist.geprueft && typeof ist.geprueft === "object");
}

const istEr = (e, wer) => !!e && !!wer
  && ((clean(wer.maId) && clean(e.maId) === clean(wer.maId)) || (clean(wer.name) && gleicherName(e.name, wer.name)));

/** Les Einsätze d'une Schicht (bloc `bi`, jour `d`) de la semaine. */
const schichtEinsaetze = (week, bi, d) => weekEinsaetze(week).filter((e) => e.block === bi && e.tag === d);

/** `wer` ({ name, maId }) tient-il une fonction Sakra dans cette Schicht ? */
export function sakraDerSchicht(week, bi, d, wer) {
  return schichtEinsaetze(week, bi, d).some((e) => istEr(e, wer) && isSakraEinsatz(e));
}

/** La case `ort` ({ bi, d, pi }) est-elle celle de `wer` ? */
export function eigeneZelle(week, ort, wer) {
  if (!ort) return false;
  return schichtEinsaetze(week, ort.bi, ort.d).some((e) => e.pi === ort.pi && istEr(e, wer));
}

/** Le refus pour un Mitarbeiter qui écrit la case `ort` — "" quand il le peut.
 *  `vorher` : la case telle qu'elle est (brute ou branche `ist`). */
export function maZeitFehler({ week = null, ort = null, wer = null, vorher = null } = {}) {
  if (istGeprueft(vorher)) return ZEIT_MA_GEPRUEFT;
  if (!week || !ort) return ZEIT_MA_FREMD;
  if (eigeneZelle(week, ort, wer) || sakraDerSchicht(week, ort.bi, ort.d, wer)) return "";
  return ZEIT_MA_FREMD;
}

/** Le tampon de Prüfung que pose un écrivain qui décompte la paie — `null`
 *  pour tout autre profil (et toujours pour le Mitarbeiter). */
export function pruefStempel({ rolle = "", akteur = "", am = "" } = {}) {
  const r = clean(rolle).toLowerCase();
  if (!r || istMaRolle(r) || abrechnungRolleFehler(r)) return null;
  return { von: clean(akteur) || null, rolle: r, am: clean(am) || null };
}
