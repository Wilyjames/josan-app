// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — LES MIGRATIONS DU MONTAGE N'ÉCRIVENT QU'APRÈS UNE LECTURE SÛRE.
//  Fichier NEUF : verwaltung/repository.js est cité par numéro de ligne et
//  sa longueur est épinglée (sim5-schulung ⑪ ⑫) ; rien n'y est ajouté.
//  `standardTypenSicherstellen`, `dokumentTypenDublettenZusammenfuehren` et
//  `personalakteTrennen` tournent au montage de VerwaltungBereich, sans geste.
//  `sGet` ne jette jamais : une lecture tombée rendait le repli (`null`, puis
//  `norm(null)` = un registre VIDE, ou la copie ancienne de l'onglet), et ces
//  migrations réécrivaient state:verwaltung en entier, ou la Personalakte
//  avec les seules pièces du déménagement (les dossiers des autres et le
//  journal des accès médicaux perdus). Elles n'écrivent plus qu'après une
//  lecture que le serveur a confirmée, présente ou absente (`frischGelesen`),
//  jamais après une lecture tombée (`leseFehlerFuer`). Même motif que H1.3
//  du hotfix des cascades. Et Dubletten n'écrit plus rien sans fusion.
//  PORTÉE : le mode équipe (la prod). Hors équipe et en démo, la mémoire
//  locale fait foi : `frischGelesen` rend vrai, et un `localStorage.getItem`
//  qui jette (fenêtre privée) rend le repli sans aucun signal — il n'y a
//  alors pas de serveur à écraser, mais la garde ne le voit pas.
// ============================================================
import { sGet, frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";

const PERSONALAKTE_SCHLUESSEL = "state:personalakte";   // = PERSONALAKTE_KEY (./repository.js), sans cycle d'import

/** Vrai quand la dernière lecture de `key` a abouti au serveur (présente ou absente). */
export function h3SicherGelesen(key) { return frischGelesen(key) && !leseFehlerFuer(key); }

/** La Personalakte pour le déménagement : `null` si sa lecture n'est pas sûre
 *  (rien ne doit alors être écrit), une Akte VIDE seulement si le serveur dit
 *  qu'elle n'existe pas. */
export async function h3AkteZumTrennen() {
  let roh;
  try { roh = await sGet(PERSONALAKTE_SCHLUESSEL, null); } catch { return null; }
  if (!h3SicherGelesen(PERSONALAKTE_SCHLUESSEL)) return null;
  if (!roh || typeof roh !== "object") return { dokumente: {}, medizinischZugriffe: [] };
  return { dokumente: roh.dokumente && typeof roh.dokumente === "object" ? roh.dokumente : {},
    medizinischZugriffe: Array.isArray(roh.medizinischZugriffe) ? roh.medizinischZugriffe : [] };
}

/** Tour 2 de la relecture H3 — LES GESTES AUSSI. `dokumentSpeichern`,
 *  `dokumentEndgueltigLoeschen`, `pruefungSetzen` et `medizinischOeffnen`
 *  prenaient `(await akteLesen()) || LEERE_AKTE()` : une Personalakte lue en
 *  échec devenait une Akte VIDE, et leur `sSet(PERSONALAKTE_KEY, { ...A, … })`
 *  effaçait les dossiers de tous les autres et le journal des accès médicaux
 *  (l'audit les nomme : l.826, 982, 1287, 1768). La personne avait demandé
 *  une pièce, ou seulement OUVERT un document médical. Le geste est donc
 *  REFUSÉ, avec un message allemand qui dit pourquoi ; rien n'est écrit. Une
 *  Akte que le serveur dit absente reste une Akte vide, comme avant. */
export const PERSONALAKTE_UNLESBAR = "Die Personalakte konnte nicht sicher gelesen werden — es wurde nichts geändert. Bitte erneut versuchen.";
export async function h3AkteFuerGeste() {
  const A = await h3AkteZumTrennen();
  if (!A) { const e = new Error(PERSONALAKTE_UNLESBAR); e.verweigert = true; e.personalakteUnlesbar = true; throw e; }
  return A;
}

/** Tour 3 de la relecture H3 — LE REGISTRE AUSSI. Chaque geste de ce module
 *  lit `state:verwaltung` ENTIER, le modifie, et le réécrit ENTIER (sans
 *  version attendue, et le serveur ne refuse pas un registre qui rétrécit).
 *  Une lecture tombée rendait `norm(null)` — un registre vide — ou la copie
 *  ancienne de l'onglet : un seul enregistrement de pièce effaçait alors
 *  catalogue, pièces, comptes de congés, fonctions, EPI et corbeilles (le
 *  défaut 1 de l'audit, par le chemin d'un geste). Même décision (a) que pour
 *  la Personalakte : le geste est REFUSÉ, avec un message allemand, rien
 *  n'est écrit ; l'écran garde la saisie. Hors mode équipe, rien ne change. */
const VERWALTUNG_SCHLUESSEL = "state:verwaltung";   // = VERWALTUNG_KEY (./repository.js), sans cycle d'import
export const VERWALTUNG_UNLESBAR = "Die Verwaltungsdaten konnten nicht sicher gelesen werden — es wurde nichts geändert. Bitte erneut versuchen.";
/** Appelée juste APRÈS `sGet(VERWALTUNG_KEY, …)` du geste (la lecture reste
 *  visible là où elle est : le Gate Sweep y lit la garde du second clic). */
export function h3RegisterGeprueft() {
  if (!h3SicherGelesen(VERWALTUNG_SCHLUESSEL)) { const e = new Error(VERWALTUNG_UNLESBAR); e.verweigert = true; e.verwaltungUnlesbar = true; throw e; }
}

/** r29c-05 (11.11.2026) — ET LA STATISTIK, QUAND UNE LIGNE DE COÛT VOYAGE.
 *  `kostenLoeschen` et `kostenWiederherstellen` (./repository.js) lisent
 *  `state:statistik` pour emporter / rendre la Zuordnung du Statistiker, puis
 *  le réécrivent ENTIER. Une lecture tombée rendait `null` : le retour d'une
 *  ligne écrivait `{ zuordnungen: { <id> } }` — Kostenmodell et eigene Kosten
 *  effacés ; la suppression, elle, laissait partir la ligne sans sa Zuordnung.
 *  Même décision (a) que pour le registre : le geste est REFUSÉ avant toute
 *  écriture, avec un message allemand. Hors mode équipe, rien ne change. */
const STATISTIK_SCHLUESSEL = "state:statistik";   // = le magasin du Statistiker, sans import de son module
export const STATISTIK_UNLESBAR = "Die Statistikdaten konnten nicht sicher gelesen werden — es wurde nichts geändert. Bitte erneut versuchen.";
/** Vrai quand la dernière lecture de `state:statistik` est sûre. */
export const h3StatistikSicher = () => h3SicherGelesen(STATISTIK_SCHLUESSEL);
/** Appelée juste APRÈS `sGet("state:statistik", …)`, AVANT la première écriture du geste. */
export function h3StatistikGeprueft() {
  if (!h3StatistikSicher()) { const e = new Error(STATISTIK_UNLESBAR); e.verweigert = true; e.statistikUnlesbar = true; throw e; }
}
