#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · LA PROVENANCE D'UNE GARDE LENTE, POSÉE POUR QU'UNE
//  GARDE RAPIDE PUISSE LA VÉRIFIER
//
//  LES DEUX MAUVAISES RÉPONSES QUE J'AVAIS, ET C'EST K12 QUI LES A CHIFFRÉES.
//   ① METTRE MES GARDES LENTES DANS LA SUITE PARTAGÉE. Son `gate-sweep.test.js`
//      tenait 11 386 ms sous un plafond de 20 000 — 8,6 s de marge — parce que
//      son coût suivait LE NOMBRE DE VERTS et non les fichiers : 2,18 Go relus,
//      un fichier de preuve relu 413 fois. Il allait tomber de lui-même, et un
//      timeout n'est pas un vert. Mes deux gardes ont la même forme : leur coût
//      suit l'HISTORIQUE, qui ne fait que grandir.
//   ② « UNE COMMANDE AVEC SON CODE DE SORTIE DANS `TABLEAU/M4.md` ». K1 l'a
//      mesuré (`d731f6c1c`) : un `console.log` dans un essai VERT est MUET sous
//      le lecteur de la maison — 0 occurrence avant, 1 après. Une commande que
//      personne ne lance, dont personne ne lit le code de sortie, est une garde
//      PAR SON NOM SEUL. J'avais donc deux mauvaises réponses, pas une.
//
//  LA TROISIÈME VOIE, QUI EST D'ELLE : la garde lente POSE son résultat avec sa
//  provenance ; une garde RAPIDE vérifie que la provenance vaut encore. Quand
//  elle rougit, son motif NOMME LA COMMANDE À RELANCER, pas un compte.
//
//  ET LE PIÈGE QU'ELLE M'A DONNÉ AVEC, parce qu'elle l'a dans son fichier :
//  **ne jamais empreindre sur la TÊTE git.** Une garde qui rougit à chaque
//  commit, y compris ceux qui ne peuvent rien changer, finit désarmée par celui
//  qu'elle fatigue. Ici le piège est évité PAR CONSTRUCTION et non par
//  discipline : une entrée est un triplet `{ rev, chemin, blob }`, et la
//  vérification compare LE BLOB. `rev` peut être une branche — `origin/l4c-d2`
//  en est une, et c'est elle qui m'a déjà mordu — mais un commit de plus sur
//  cette branche ne change rien tant que LE FICHIER LU n'a pas changé.
//
//  CE QUE LA GARDE RAPIDE VÉRIFIE, ET CE QU'ELLE NE REFAIT PAS. Elle compare
//  les blobs et leurs tailles (`git rev-parse`, `git cat-file -s` : aucun
//  contenu lu). Elle ne recompte PAS les lignes : recompter imposerait à la
//  suite partagée la relecture des 28 fichiers de preuve, c'est-à-dire le
//  défaut même qu'on corrige. **Et elle n'en a pas besoin : l'égalité des blobs
//  est strictement plus forte que l'égalité des lignes.** `gelesen.zeilen` est
//  donc un chiffre POUR LE LECTEUR, pas un déclencheur, et je le dis plutôt que
//  de laisser croire qu'il garde quelque chose.
// ============================================================
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 }).trim(); } catch { return null; } };

/** Une entrée prise SUR LE DISQUE, pour un fichier de l'arbre de travail.
 *
 *  LE DÉFAUT QUE CETTE FONCTION RÉPARE, ET IL ÉTAIT DANS CETTE GARDE-CI, DEUX
 *  HEURES APRÈS SA NAISSANCE. La première version empreignait `HEAD:<chemin>`
 *  même pour MES PROPRES OUTILS. Or une pose est produite par l'arbre de
 *  TRAVAIL : au moment de poser, `HEAD` portait encore la version d'AVANT, et
 *  le commit suivant — celui qui livrait la pose — faisait rougir la garde.
 *  **Elle rougissait sur son propre dépôt, pour une raison qui ne changeait
 *  rien à la mesure.** C'est le piège de la tête git que K12 m'a nommé, revenu
 *  déguisé : non plus « empreindre la tête », mais « empreindre un fichier
 *  SELON la tête ». Le remède est `git hash-object` : l'empreinte du CONTENU
 *  qui a produit la pose, indépendante de l'état du dépôt — et qui rougira
 *  quand même si j'édite l'outil, ce qui est ce qu'on veut.
 */
export function entreeDisque(chemin) {
  const blob = git("hash-object", chemin);
  if (!blob) return { rev: "disque", chemin, blob: null, bytes: null, manquant: true };
  const t = git("cat-file", "-s", blob);
  return { rev: "disque", chemin, blob, bytes: t ? Number(t) : null };
}

/** Une entrée : le fichier LU, nommé par sa révision et empreint par son blob. */
export function entree(rev, chemin) {
  const blob = git("rev-parse", `${rev}:${chemin}`);
  if (!blob) return { rev, chemin, blob: null, bytes: null, manquant: true };
  const t = git("cat-file", "-s", blob);
  return { rev, chemin, blob, bytes: t ? Number(t) : null };
}

/** Le bloc de provenance d'une pose. `zeilen` est optionnel et décoratif. */
export function herkunft({ fenster = null, entrees = [], zeilen = null }) {
  const ok = entrees.filter((e) => e.blob);
  return {
    fenster,
    gelesen: { dateien: ok.length, zeilen, bytes: ok.reduce((s, e) => s + (e.bytes || 0), 0) },
    entrees,
    note: "empreinte sur LES FICHIERS LUS, jamais sur la tete git (piege nomme par K12)",
  };
}

/** LA VÉRIFICATION RAPIDE. Rend la liste des dérives, vide si tout tient.
 *  Chaque dérive NOMME ce qui a bougé ; l'appelant y ajoute la commande. */
export function derives(bloc) {
  const out = [];
  if (!bloc || !Array.isArray(bloc.entrees)) return [{ quoi: "bloc de provenance absent ou malforme" }];
  for (const e of bloc.entrees) {
    const vu = e.rev === "disque" ? git("hash-object", e.chemin) : git("rev-parse", `${e.rev}:${e.chemin}`);
    if (!vu) { out.push({ quoi: `${e.rev}:${e.chemin} introuvable`, attendu: e.blob, vu: null }); continue; }
    if (vu !== e.blob) { out.push({ quoi: `${e.rev}:${e.chemin} a change`, attendu: e.blob, vu }); continue; }
    if (e.bytes != null) {
      const t = git("cat-file", "-s", vu);
      if (t && Number(t) !== e.bytes) out.push({ quoi: `${e.rev}:${e.chemin} taille`, attendu: e.bytes, vu: Number(t) });
    }
  }
  const ok = bloc.entrees.filter((e) => e.blob);
  if (bloc.gelesen && bloc.gelesen.dateien !== ok.length)
    out.push({ quoi: "gelesen.dateien ne correspond plus aux entrees", attendu: bloc.gelesen.dateien, vu: ok.length });
  return out;
}

/** POSER : écrit le résultat d'une garde lente avec sa provenance. */
export function poser(chemin, { outil, commande, pose, fenster = null, entrees = [], zeilen = null }) {
  const bloc = { outil, commande, pose, herkunft: herkunft({ fenster, entrees, zeilen }) };
  writeFileSync(chemin, JSON.stringify(bloc, null, 1) + "\n");
  return bloc;
}
