// ============================================================
//  11.11.2026 · FIX CONGÉS (m2/fix-conges-1111, train 34) — LE DROIT EST LE
//  NOMBRE SAISI. Interrupteur client `verwaltung:urlaub_saisie_fest`
//  (`app_config.read_from`, valeur « ein »), AUS par défaut. Fiche :
//  docs/schalter/verwaltung-urlaub-saisie-fest.md. Banc :
//  verwaltung/__tests__/banc-conges-1111-anspruch-und-rest.test.js (28 cas)
//  et fix-conges-1111-saisie-fest.test.js.
//
//  Règle du propriétaire : le droit est le nombre SAISI ; le reste baisse avec
//  les jours accordés et avec les corrections. Sous EIN, trois corrections :
//   ① une saisie égale au défaut du contrat s'enregistre comme NOMBRE, plus
//     jamais comme "" (urlaubAnspruch.js#anspruchZumSpeichern ; le formulaire
//     ne pré-remplit plus le défaut, il le montre en gris) ;
//   ② la demi-journée « Urlaub ½ » du Büro-Kalender compte 0,5 au compte, par
//     `urlaubVerbuchen` (halb), et son annulation (la ligne mise à la
//     corbeille) rend 0,5 par `urlaubStornieren` ;
//   ③ deux champs pour un même droit (`urlaubKonto.anspruch` et
//     `ma.urlaubTage`) : la saisie « Urlaub/J. » de la fiche du Lohnmanager
//     s'écrit AUSSI au compte, par la porte du formulaire (`urlaubSpeichern`).
//     Le compte porte donc toujours la dernière saisie, d'où qu'elle vienne ;
//     elle est datée (`anspruchAm`).
//  AUS : rien de tout cela — le comportement de la prod, au caractère près.
//  Les "" déjà au magasin restent tels quels : aucune migration, rien d'inventé.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js"; import { luAn, LU_SCHALTER } from "../abwesenheit/luSchalter.js"; import { urlaubOpJeton } from "./urlaubOp.js"; import { prorataFicheAn, ficheLaesstAnteil } from "./urlaubProrataFiche1224.js";   // P1 P43 v2

export const URLAUB_SAISIE_FEST_SCHALTER = "verwaltung:urlaub_saisie_fest";

/** L'interrupteur. Une carte illisible = AUS. */
export function urlaubSaisieFestAn() {
  try { return readFromKarte()[URLAUB_SAISIE_FEST_SCHALTER] === "ein"; } catch { return false; }
}

export { halbtagAntragId, halbeUrlaubstage } from "./urlaubHalbtag.js";

/** ③ La date de saisie du droit : posée quand la valeur écrite au compte change. */
export function anspruchStempel(bisherAnspruch, neuAnspruch, jetzt = new Date().toISOString()) {
  const norm = (v) => (v == null || String(v).trim() === "" ? "" : String(+v));
  return norm(bisherAnspruch) === norm(neuAnspruch) ? {} : { anspruchAm: jetzt };
}

/** ③ La saisie « Urlaub/J. » de la fiche (Lohnmanager, Büro-Personal) passe au
 *  compte, par la porte du formulaire Urlaub. La base envoyée est le compte
 *  FRAIS : genommen et Übertrag ne bougent pas (différence nulle), seul le
 *  droit prend la valeur saisie. Rend `null` sous AUS (rien n'est fait). */
export async function urlaubAnspruchAusFiche(maId, urlaubTage, akteur = null) {
  if (!urlaubSaisieFestAn() || !maId) return null;
  const { verwaltungRepository } = await import("./repository.js");
  const k = ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[maId] || {};
  if (prorataFicheAn()) {   // urlaub:prorata_fiche_1224 : im Jahr des Ein- oder Austritts bleibt das Konto, wie es ist ; die Akte rechnet den Anteil
    const { sGetStand } = await import("../../lib/storage.js"); const sd = await sGetStand("app:stammdaten", null);
    const ma = sd.gefallen ? null : ((sd.wert && sd.wert.mitarbeiter) || []).find((m) => m && m.id === maId);
    if (!ma) throw new Error("Akte nicht gelesen. Das Urlaubskonto wurde nicht geändert.");
    if (ficheLaesstAnteil(ma, k)) return null;
  }
  const wert = urlaubTage == null || urlaubTage === "" ? "" : +urlaubTage;
  return verwaltungRepository.urlaubSpeichern(maId, {
    anspruch: wert, genommen: +k.genommen || 0, uebertrag: +k.uebertrag || 0,
    jahr: +k.jahr || new Date().getFullYear(),
    basis: { anspruch: k.anspruch ?? "", genommen: +k.genommen || 0, uebertrag: +k.uebertrag || 0, ...(luAn(LU_SCHALTER.OP_GEDAECHTNIS) ? { opsNr: +k.urlaubOpsNr || 0 } : {}) }, ...(luAn(LU_SCHALTER.OP_ID_EINMAL) ? { opId: urlaubOpJeton() } : {}),   // P1 P43 v2 (AN) : un jeton par saisie de la fiche
  }, akteur);
}

// ============================================================
//  12.11.2026 · DÉCISION DU PROPRIÉTAIRE — « NICHT ERFASST ». Sous EIN, quand
//  rien n'est saisi, le droit s'affiche « nicht erfasst » et le reste « — » :
//  plus de 24/12 tiré du contrat par défaut, et rien n'est compté. AUS = prod.
//  Saisi = le droit du compte (`urlaubKonto.anspruch`) ou « Urlaub/J. » de la
//  fiche (`ma.urlaubTage`). Le contrat n'est pas une saisie.
//  Banc : verwaltung/__tests__/banc-conges-1111-nicht-erfasst.test.js.
// ============================================================
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js"; import { maFuerUrlaubsjahr } from "./urlaubVertragAm.js"; import { ad4Anteil } from "./urlaubAnteilig.js"; import { urlaubRegelAn } from "../../lib/urlaubRegel.js";   /* P1 P54 (d1), point C de M5 : une règle écrite par le propriétaire n est pas une devinette */

/** Le mot affiché (Verwaltung, Büro, B5, App) — toujours par `tt(…)`. */
export const URLAUB_NICHT_ERFASST = "nicht erfasst";

/** Le « standard » que les écrans passent à urlaubAnspruchAnzeige /
 *  urlaubRestAnzeige / urlaubGenehmigungVorschau. AUS : `urlaubsAnspruchStandard`
 *  (Urlaub/J., sinon Vollzeit 24 · Teilzeit 12). EIN : la saisie « Urlaub/J. »
 *  seule — `null` sans saisie, jamais le contrat. */
export function urlaubAnspruchStandardFest(ma, jahr = null) {
  return ad4Anteil(festOhneAnteil(ma, jahr), ma, jahr);   // AD-4 (oubli 1221) : prorata Eintritt/Austritt sous verwaltung:ad4_urlaub_anteilig ; AUS = la valeur telle quelle
}
function festOhneAnteil(maHeute, jahr) {
  const ma = maFuerUrlaubsjahr(maHeute, jahr);   // urlaub:vertrag_am_1224 (AUS) : le contrat de CETTE année-là, pas celui qui commence plus tard
  if (!urlaubSaisieFestAn()) return urlaubsAnspruchStandard(ma, jahr);
  //  POINT C (M5, 8ozg). Sous `lohn:urlaub_regel` AN, le droit d'une personne
  //  sans saisie est le résultat de la RÈGLE. La garde du 12.11 — « le contrat
  //  ne devine pas » — visait un défaut câblé dans le code, que personne
  //  n'avait choisi. Une règle que le propriétaire a écrite et datée, lui, est
  //  une décision écrite : elle a le droit de parler.
  //  Elle ne devine toujours rien : quand elle n'a pas de quoi répondre (un
  //  Minijob sans la case « Minijob einbeziehen »), elle rend `null`, et la
  //  personne reste « nicht erfasst ».
  //  ÉTEINTE, la ligne d'hier mot pour mot.
  if (urlaubRegelAn()) return urlaubsAnspruchStandard(ma, jahr);
  return urlaubsAnspruchStandard({ urlaubTage: ma ? ma.urlaubTage : null }, jahr);
}
