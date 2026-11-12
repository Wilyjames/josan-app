// ============================================================
//  LA RACINE DU DÉPÔT, TROUVÉE — JAMAIS ÉCRITE EN DUR (24.09.2026).
//
//  POURQUOI CE FICHIER EXISTE. Sept outils de la campagne portaient la même
//  ligne : `const REPO = "C:/Users/wilfr/josan-app"`. Tant que la campagne
//  ne se jouait que sur le poste de le propriétaire, cette ligne disait vrai. Le
//  jour où le bloc BE s'est joué depuis une autre machine, elle a fait
//  mourir `be-lauf` avant le premier geste, sur un ENOENT qui nommait un
//  chemin Windows que la machine n'avait jamais eu — un outil qui ne peut
//  pas se déplacer n'est pas un outil, c'est une habitude.
//
//  CE QU'ELLE REMPLACE, ET CE QU'ELLE NE CHANGE PAS. La racine se trouve en
//  REMONTANT depuis ce fichier jusqu'au dossier qui porte `package.json` :
//  c'est le même dépôt, quel que soit le poste, quel que soit le dossier
//  d'où l'outil est lancé (`process.cwd()` n'entre pas en jeu — un outil
//  lancé depuis `docs/` doit lire les mêmes fichiers que depuis la racine).
//  Sur le poste de le propriétaire, la valeur rendue est exactement celle qui était
//  écrite en dur.
//
//  LA VARIABLE JOSAN_V10_REPO prime, pour le cas où un outil doit lire un
//  AUTRE exemplaire du dépôt que celui qui l'exécute (une copie de travail,
//  une archive dépliée). Elle est refusée si elle ne porte pas de
//  `package.json` : une racine qui n'en est pas une ferait des ENOENT plus
//  loin, et loin de leur cause.
// ============================================================
import { existsSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";

function hinauf(von) {
  let d = von;
  for (;;) {
    if (existsSync(join(d, "package.json"))) return d;
    const eltern = dirname(d);
    if (eltern === d || d === parse(d).root) return null;
    d = eltern;
  }
}

/** La racine du dépôt, en chemin absolu, sans barre oblique finale. */
export function repoWurzel() {
  const genannt = String(process.env.JOSAN_V10_REPO || "").trim();
  if (genannt) {
    if (!existsSync(join(genannt, "package.json")))
      throw new Error(`JOSAN_V10_REPO ne nomme pas une racine de dépôt (pas de package.json) : ${genannt}`);
    return genannt.replace(/[/\\]+$/, "");
  }
  const gefunden = hinauf(dirname(fileURLToPath(import.meta.url)));
  if (!gefunden) throw new Error("racine du dépôt introuvable en remontant depuis scripts/v10/ (aucun package.json)");
  return gefunden.replace(/[/\\]+$/, "");
}

/** La même valeur, lue une fois : les outils l'écrivaient en constante. */
export const REPO_WURZEL = repoWurzel();
