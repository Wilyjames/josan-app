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
import { readFromKarte } from "../../data/backendFlag.js";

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
  const wert = urlaubTage == null || urlaubTage === "" ? "" : +urlaubTage;
  return verwaltungRepository.urlaubSpeichern(maId, {
    anspruch: wert, genommen: +k.genommen || 0, uebertrag: +k.uebertrag || 0,
    jahr: +k.jahr || new Date().getFullYear(),
    basis: { anspruch: k.anspruch ?? "", genommen: +k.genommen || 0, uebertrag: +k.uebertrag || 0 },
  }, akteur);
}
