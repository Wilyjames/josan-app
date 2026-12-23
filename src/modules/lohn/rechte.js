// ============================================================
//  04.09.2026 — LES DOMAINES DE DROIT DE LA PAIE, LUS SANS SE CASSER.
//
//  PROPRIETAIRE TRANCHE (décision C5, sur recommandation de la session) : les
//  domaines `lohn_abzuege` et `lohn_export` entrent dans `SCHREIB_BEREICHE`
//  avec la liste standard [master, chefin, lohn] ; `LohnabzuegeTab` et les
//  quatre boutons d'export du Lohn-Monat les consultent.
//
//  POURQUOI CE FICHIER EXISTE. `src/lib/roles.js` n'appartient pas à ce
//  constructeur : le jour où ces domaines n'y sont pas encore posés,
//  `schreibRollen("lohn_export", …)` rend `[]` — donc `darfSchreiben` rend
//  `false` POUR TOUT LE MONDE, master compris. Un écran qui lirait la matrice
//  nue perdrait ses quatre boutons d'export chez tout le monde, sans qu'aucune
//  décision ait été prise : un domaine ABSENT n'est pas un domaine VIDE.
//
//  La règle est donc : la matrice d'abord, la liste de la maison en dernier
//  recours — exactement le procédé de `lnEntscheider` (ln/managementRepository
//  .js) avant que le domaine « ln » n'entre dans la table. Le jour où les
//  domaines y sont, ce fichier suit sans être retouché, surcharge comprise.
// ============================================================
import { schreibRollen, SCHREIB_BEREICHE, DROLE_LABEL } from "../../lib/roles.js";
import { tt } from "../../i18n.js";
import { paieGesperrt } from "../../lib/rechteSpeicher.js"; import { kontoProfile } from "../../lib/lohnKontoProfile.js";

/** La liste de la maison pour la paie — celle que la décision C5 nomme, et
 *  celle que `abschluss` / `buero` portent déjà dans la matrice. */
export const LOHN_STANDARD = ["master", "chefin", "lohn"];

/** Les profils qui écrivent dans un domaine de paie : la matrice si elle
 *  connaît le domaine (surcharge comprise), la liste de la maison sinon. */
export function lohnSchreibRollen(bereich, schreibRechte) {
  if (SCHREIB_BEREICHE[bereich]) return schreibRollen(bereich, schreibRechte).filter((r) => !paieGesperrt(bereich, [r]));   // C2-ROLLEN16 23.12. : sans `lohn.write`, le serveur refuse — ni offert, ni nommé comme « darf »
  const roh = schreibRechte && schreibRechte[bereich];
  if (Array.isArray(roh) && roh.length) {
    const g = roh.filter((r) => typeof r === "string" && r);
    if (g.length) return g.includes("master") ? [...new Set(g)] : ["master", ...new Set(g)];
  }
  return [...LOHN_STANDARD];
}

/** Ce profil peut-il écrire dans ce domaine de paie ? */
export const darfLohn = (bereich, drole, schreibRechte) =>
  kontoProfile(drole).some((d) => lohnSchreibRollen(bereich, schreibRechte).includes(d));   // l'union des profils du compte, comme le serveur

// ============================================================
//  05.09.2026 · S19 — LE REFUS NOMME LE DROIT, PAS LE MÉTIER.
//
//  Signature d'échec du scénario S19 : « un message générique qui ne nomme pas
//  le droit ». L'écran des Abzüge disait « Nur die Lohnbuchhaltung entscheidet
//  über einen Abzug » — vrai, mais illisible pour celui à qui on VIENT de
//  retirer `lohn_abzuege` : il EST la Lohnbuchhaltung, et la phrase lui dit
//  qu'il devrait l'être. Elle nomme donc désormais le domaine (son libellé
//  traduit ET sa clé technique, celle qu'on lit au tableau des SCHREIBRECHTE)
//  et qui le porte encore. Une seule phrase pour l'écran et pour la porte du
//  dépôt : deux formulations divergent au premier correctif.
// ============================================================
/** « Recht Lohnabzüge (lohn_abzuege) — … Nur … dürfen hier schreiben. » */
export function rechtEntzogenText(bereich, schreibRechte) {
  const label = tt((SCHREIB_BEREICHE[bereich] || {}).label || bereich);
  const wer = lohnSchreibRollen(bereich, schreibRechte)
    .map((r) => DROLE_LABEL[r] || r).join(", ");
  return `${tt("Recht")} „${label}“ (${bereich}) — ${tt("du darfst hier nicht schreiben.")}`
    + ` ${tt("Nur")}: ${wer}`;
}

/** Le refus EN TOUTES LETTRES : un « nicht erlaubt » nu oblige à deviner ce
 *  qu'il aurait fallu être. Rend `null` quand le geste est permis. */
export function lohnRolleFehler(bereich, drole, schreibRechte) {
  if (!drole) return tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt");
  if (darfLohn(bereich, drole, schreibRechte)) return null;
  return `${tt("Nur")} ${lohnSchreibRollen(bereich, schreibRechte)
    .map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen den Lohn freigeben")}`;
}

// ============================================================
//  01.10.2026 — LES PROFILS QUI NE VOIENT QUE LE SUIVI DE CE MODULE.
//
//  Ni Nachweis, ni Abzüge, ni Klärung, ni Konditionen, et pas le
//  Prüfassistent complet : ses destinations mènent à la Durchführung, aux
//  Bestätigungen et au carburant, et un profil qui ne les atteint pas verrait
//  des clics qui promettent sans rien faire (banc `pruefassistent.erreichbar`).
//
//  L'Einsatzleitung depuis le bloc 15. Le Qualitätsmanagement depuis le
//  Wortlaut 309, parce qu'il lit la paie pour SIGNALER ce qui manque et non pour
//  la traiter : le suivi est exactement là où un taux absent se voit.
//
//  ELLE VIT ICI ET PAS DANS L'ÉCRAN, pour deux raisons qui vont dans le même
//  sens : c'est une règle de droit et non un morceau d'affichage, et un
//  fichier de composant n'exporte que des composants. Le banc la lit à cette
//  source plutôt que de la recopier.
// ============================================================
export const NUR_SUIVI_ROLLEN = ["einsatzleiter", "qm"];
