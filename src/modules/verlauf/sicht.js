// ============================================================
//  11.11.2026 · mod-verlauf — CE QUE L'ÉCRAN CALCULE, HORS DE L'ÉCRAN.
//
//  Même raison que `csv.js`, `wer.js` et `zaehler.js` : la vue ne montre ses
//  lignes qu'après deux effets asynchrones, et une règle enfermée dans un
//  composant n'a pour preuve possible que « code lu ». Quatre règles sortent
//  ici, chacune avec la faute qu'elle ferme (banc :
//  src/__tests__/mod-verlauf-1111/).
// ============================================================
import { berlinTag, berlinTagPlus, berlinInstant } from "../../lib/dates.js"; import { KORREKTUR_AKTION } from "./lohnMaske.js";   // ⑤ VW-03 : la Richtigstellung hérite le silence de la ligne qu'elle dément

const jour = /^\d{4}-\d{2}-\d{2}$/;

/** ① LA TUILE « heute ».
 *
 *  Elle comptait `new Date(e.ts).toDateString()` — le jour du POSTE, alors
 *  que chaque ligne et chaque intertitre du même écran sont en heure de
 *  Berlin : une entrée de 23 h 40 comptait pour un jour et s'affichait sous
 *  un autre dès que le poste n'était pas à l'heure allemande.
 *
 *  Et depuis que la lecture se borne à la période montrée (OPT-01), la liste
 *  ne contient plus aujourd'hui quand on regarde un autre jour : la tuile
 *  disait « 0 heute » devant un journal qui en portait trente. Hors de la
 *  période, elle ne SAIT pas — elle rend `null`, et l'écran écrit « — ».
 */
export function heuteZahl(alle, jetzt, spanne = null) {
  if (!jetzt) return 0;
  const heute = berlinTag(new Date(jetzt));
  if (!heute) return 0;
  const von = spanne && jour.test(String(spanne.von || "")) ? spanne.von : "";
  const bis = spanne && jour.test(String(spanne.bis || "")) ? spanne.bis : "";
  if ((von && heute < von) || (bis && heute > bis)) return null;
  let n = 0;
  for (const e of Array.isArray(alle) ? alle : []) if (e && berlinTag(e.ts) === heute) n += 1;
  return n;
}

/** ② LE FILTRE « Bereich » GARDE SON CHOIX VISIBLE.
 *
 *  Les domaines offerts viennent des DONNÉES. Quand la période change et que
 *  le domaine choisi n'y a plus d'entrée, il sortait de la liste : le menu
 *  retombait sur « — wählen — » pendant que le filtre, lui, filtrait
 *  toujours — un journal vide sans rien à l'écran pour dire pourquoi, ni
 *  rien à cliquer pour le défaire. Le domaine choisi reste donc offert.
 */
export function bereichsWahl(domaenen, gewaehlt) {
  const liste = (Array.isArray(domaenen) ? domaenen : []).filter(Boolean);
  const g = String(gewaehlt == null ? "" : gewaehlt);
  return g && !liste.includes(g) ? [...liste, g].sort() : liste;
}

/** ③ UNE ENTRÉE NE S'AFFICHE QU'UNE FOIS.
 *
 *  Fenêtre vive et archive se lisent en deux requêtes : un paquet qui passe
 *  de l'une à l'autre entre les deux se retrouvait dans les DEUX listes, donc
 *  deux fois à l'écran, deux fois dans le CSV, et deux lignes React de même
 *  clé. La première rencontre gagne (la fenêtre vive vient d'abord) ; l'ordre
 *  ne bouge pas ; une entrée sans identifiant n'est jamais écartée.
 */
export function ohneDoppelte(liste) {
  const gesehen = new Set();
  const aus = [];
  for (const e of Array.isArray(liste) ? liste : []) {
    if (!e) continue;
    const id = e.id == null ? "" : String(e.id);
    if (id) { if (gesehen.has(id)) continue; gesehen.add(id); }
    aus.push(e);
  }
  return aus;
}

/** ④ LA CLÉ D'UNE LIGNE — l'identifiant, ou à défaut sa place. */
export function zeilenSchluessel(e, i, j) {
  const id = e && e.id != null ? String(e.id) : "";
  return id || `ohne-id-${i}-${j}`;
}

/** ⑤ P020-F12 (parcours 020) — LA TUILE « heute » CHANGE DE JOUR À MINUIT.
 *
 *  `jetzt` est posé à la lecture (le rendu reste pur) : un écran laissé
 *  ouvert pendant que minuit passe gardait le compte de la VEILLE. L'écran
 *  arme une minuterie jusqu'au prochain minuit de BERLIN (23 ou 25 heures
 *  les jours de changement d'heure : on part du calendrier, pas de 24 h) et
 *  y repose `jetzt`. Rend des millisecondes ≥ 1 000, ou `null` si l'instant
 *  est illisible (alors rien n'est armé). */
export function msBisBerlinMitternacht(jetzt) {
  const t = Number(jetzt);
  if (!Number.isFinite(t) || t <= 0) return null;
  const morgen = berlinTagPlus(berlinTag(new Date(t)), 1);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(morgen);
  if (!m) return null;
  const mitternacht = berlinInstant(+m[1], +m[2], +m[3]);
  const ms = mitternacht ? mitternacht.getTime() - t : NaN;
  return Number.isFinite(ms) ? Math.max(1000, ms + 50) : null;
}

// ============================================================
//  ⑤ VW-03 · 14.11.2026 — UNE VUE BORNÉE NE MONTRE PAS LE RETRAIT D'UN MA.
//
//  `EIGENE_VERLAUF_DOMAENEN` (App.jsx:3825-3827) donne à un profil SANS le
//  droit `verlauf` son propre journal, borné à ses domaines ; AV-18 y ajoute
//  `stammdaten`, pour que la Verwaltung voie enfin les gestes de fiche.
//
//  Mais l'entrée `stammdaten/mitarbeiter_entfernt` (StammdatenSchirm.jsx:488)
//  RECOPIE le `details.stundenlohn` de la personne qui s'en va, et ce taux
//  n'est masqué QUE derrière l'interrupteur n°26 `verlauf:lohnsatz_maske`
//  (lohnMaske.js#gehaltMaskieren, AUS par défaut) — alors que la Verwaltung
//  n'a pas `sonder.verdienst_je_person`. Une vue bornée est donnée à un
//  profil qui ne lit PAS le journal entier : elle se tait sur cette paire,
//  interrupteur ou pas (fail-closed, et rien à poser côté serveur).
//
//  C'est une PAIRE (domaine, action), jamais une action seule : le retrait
//  écrit AUSSI sa ligne de tête `verwaltung/mitarbeiter_entfernt`
//  (verwaltung/repository.js:1263 #spure), qui ne porte aucun taux et que la
//  Verwaltung lit déjà aujourd'hui — elle reste lisible, sinon l'élargissement
//  d'AV-18 retirerait au passage ce qui est montré depuis le train 4.
//
//  La Richtigstellung HÉRITE le silence de la ligne qu'elle dément (même
//  raison qu'au masque n°26 : `details.vorher` recopie ce que la ligne
//  affirmait, taux compris, et `korrigiertStundensatz` ne couvre pas cette
//  action-là). Banc : vw03-enge-sicht-ohne-ma-abgang.test.js.
// ============================================================
export const ENGE_SICHT_OHNE = Object.freeze([
  Object.freeze({ domaene: "stammdaten", aktion: "mitarbeiter_entfernt" }),
]);

/** Cette entrée se tait-elle dans une vue bornée à certains domaines ? */
export function inEngerSichtVerdeckt(e) {
  if (!e || typeof e !== "object") return false;
  const d = String(e.domaene || "");
  const paare = ENGE_SICHT_OHNE.filter((p) => p.domaene === d);
  if (!paare.length) return false;
  const a = String(e.aktion || "");
  if (paare.some((p) => p.aktion === a)) return true;
  if (a !== KORREKTUR_AKTION || !e.details || typeof e.details !== "object") return false;
  const vor = e.details.vorher && typeof e.details.vorher === "object" ? String(e.details.vorher.aktion || "") : "";
  const korr = String(e.details.korrigierteAktion || "");
  return paare.some((p) => p.aktion === vor || p.aktion === korr);
}

/** La liste telle qu'une vue bornée la montre. `null` / absent → `[]`. */
export function ohneVerdeckteInEngerSicht(liste) {
  return (liste || []).filter((e) => !inEngerSichtVerdeckt(e));
}
