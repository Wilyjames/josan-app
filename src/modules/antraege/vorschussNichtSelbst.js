// ============================================================
//  M2 · zéro S2, part CLIENT (audit komm 11.11.2026) — PERSONNE NE DÉCIDE
//  SON PROPRE VORSCHUSS.
//
//  Faute : un compte Lohn (ou GF, Admin) lié à une fiche Mitarbeiter
//  accordait SA PROPRE avance. Le serveur la refuse sous l'interrupteur
//  `read_from["antraege.vorschuss_nicht_selbst"] = "ein"` (migration
//  20261111429100, 42501). L'écran fait le même refus, sous LE MÊME
//  interrupteur :
//    · `antragBearbeiten` (repository.js) refuse genehmigt / abgelehnt ;
//    · `SonstigeAntraegeBereich.jsx` cache les boutons de décision.
//  AUS (défaut, valeur absente ou autre que "ein") : rien ne change.
//
//  « Sien » : l'Antrag porte la fiche du compte qui agit (`maId` de la
//  session, avec ou sans « ma: ») ; à défaut d'une des deux fiches, le nom
//  de la personne connectée (jamais un nom de rôle).
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";
import { clean, gleicherName } from "../../lib/format.js";

export const VORSCHUSS_NICHT_SELBST_SCHALTER = "antraege.vorschuss_nicht_selbst";
export const EIGENER_VORSCHUSS_TEXT = "Ein eigener Vorschuss wird von einer anderen Person entschieden";

/** L'interrupteur. Une carte illisible = AUS (jamais un blocage par accident). */
export function vorschussNichtSelbstAn() {
  try { return readFromKarte()[VORSCHUSS_NICHT_SELBST_SCHALTER] === "ein"; } catch { return false; }
}

const ohneMa = (x) => clean(x).replace(/^ma:/, "");

/** L'Antrag `a` est-il le Vorschuss du compte `akteur` (par défaut : la session) ? */
export function istEigenerVorschuss(a, akteur = verlaufAkteur()) {
  if (!a || a.typ !== "vorschuss" || !akteur) return false;
  const eigeneFiche = ohneMa(akteur.maId);
  const antragFiche = ohneMa(a.mitarbeiterId);
  if (eigeneFiche && antragFiche) return eigeneFiche === antragFiche;
  const name = akteurPerson(akteur.name);
  return !!name && !!clean(a.name) && gleicherName(a.name, name);
}

/** Sous EIN : le refus pour une décision (genehmigt / abgelehnt) sur son
 *  propre Vorschuss, sinon null. Sous AUS : toujours null. */
export function eigenerVorschussFehler(a, status, akteur = verlaufAkteur()) {
  if (status !== "genehmigt" && status !== "abgelehnt") return null;
  if (!vorschussNichtSelbstAn()) return null;
  return istEigenerVorschuss(a, akteur) ? EIGENER_VORSCHUSS_TEXT : null;
}

/** Sous EIN : les gestes de décision sont cachés sur son propre Vorschuss. */
export function vorschussSelbstGesperrt(a, akteur = verlaufAkteur()) {
  return vorschussNichtSelbstAn() && istEigenerVorschuss(a, akteur);
}
