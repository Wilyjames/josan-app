// ============================================================
//  V10 · UN CHEMIN POSIX NE SE REND PAS NATIF PAR LA MAGIE D'UN "/"
//  (14.10.2026 au soir — lot ENV, le premier geste du LAUF 4 à viser
//  l'établi lui-même plutôt que l'app)
//
//  MESURÉ ce soir, à la main, avec `path.win32` sur ce poste Linux (aucune
//  machine Windows requise pour le constater) :
//    scripts/v10/lauf4/leser-anker.mjs:102
//      resolve("/" + dateien.get(von).dir, spec).slice(1)
//    rend sous POSIX   "src/modules/antraege/index.js"
//    rend sous WIN32    "src\modules\antraege\index.js"
//  `dir` vient de `leseBaum()`, dont les clés (`kurz`) sont TOUJOURS
//  POSIX (normalisées au `/` exprès, l.77). Le `resolve()` natif, lui,
//  rend NATIF — `\` sous Windows — dès qu'on l'appelle avec une racine
//  fabriquée par un `"/" + …`. La carte `dateien` reste indexée en POSIX :
//  sous le banc Windows de la coordinatrice, `aufl()` ne retrouve plus
//  JAMAIS un seul import relatif. C'est la même famille que les 6 faux
//  rouges déjà corrigés cette nuit (chemins coupés sur `/` après un
//  `join()`) : encore un chemin qui change de forme entre deux systèmes de
//  fichiers, encore un rouge qui n'aurait rien à voir avec le lot qui le
//  récolte.
//
//  CE QUE CE BANC REFUSE, ET POURQUOI UNE RECHERCHE SUR UN NOM DE FICHIER
//  N'AURAIT PAS SUFFI : `resolve("/" + x, …)` est TOUJOURS le même geste,
//  quel que soit le fichier qui l'écrit demain — fabriquer une racine
//  absolue à partir d'un chemin POSIX puis la passer au `resolve()` natif,
//  qui rend natif. La garde mord sur CE GESTE, lu dans le texte source de
//  `scripts/v10/` et `src/`, jamais sur `leser-anker.mjs` par son nom : le
//  jour où le même geste reparaît ailleurs, il rougit pareil.
//
//  CE QU'ELLE NE PROUVE PAS : elle ne rejoue pas `aufl()` lui-même (ce
//  serait un essai de comportement, pas une garde de motif) et elle ne
//  détecte pas toute la famille des chemins non portables — seulement ce
//  geste précis, le seul que le balayage du lot ENV ait mesuré VIVANT dans
//  tout `scripts/v10/` et `src/__tests__/` ce soir (RAPPORTS/ENV.md, TÂCHE
//  3 : les autres occurrences de `.split("/")` trouvées par le même
//  balayage opèrent toutes sur des chemins bâtis à la main avec un `"/"`
//  littéral, ou sur des URLs — jamais sur la sortie d'un `join()`/
//  `resolve()` natif — et sont donc déjà portables aujourd'hui).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CE_FICHIER = fileURLToPath(import.meta.url);
const DOSSIERS = ["scripts/v10", "src"];
const UEBERSPRINGEN = new Set(["node_modules", "dist", ".git", "__pycache__"]);
// (?<!posix\.) : `posix.resolve("/" + …)` est le correctif, pas la faute —
// seul le `resolve()` NATIF (importé seul, sans `posix.`) rend un chemin
// natif sur une racine POSIX fabriquée à la main.
const MUSTER = /(?<!posix\.)resolve\(\s*["']\/["']\s*\+/;

function dateienUnter(abs) {
  const aus = [];
  for (const e of readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) aus.push(...dateienUnter(join(abs, e.name))); continue; }
    if (/\.(mjs|jsx?|tsx?)$/.test(e.name)) aus.push(join(abs, e.name));
  }
  return aus;
}

describe("V10 · chemins portables — resolve(\"/\" + …) ne se réécrit nulle part", () => {
  it("aucun fichier de scripts/v10/ ou src/ ne fabrique une racine absolue POSIX pour un resolve() natif", () => {
    const fautes = [];
    for (const dossier of DOSSIERS) {
      for (const fichier of dateienUnter(join(RACINE, dossier))) {
        if (fichier === CE_FICHIER) continue; // ce banc cite son propre motif en commentaire et dans sa règle
        const zeilen = readFileSync(fichier, "utf8").split("\n");
        for (let i = 0; i < zeilen.length; i++) {
          if (MUSTER.test(zeilen[i])) fautes.push(`${fichier.slice(RACINE.length + 1)}:${i + 1}`);
        }
      }
    }
    expect(fautes, `resolve("/" + …) rend natif (\\ sous Windows) sur une clé toujours POSIX — remplacer par posix.resolve : ${fautes.join(", ")}`).toEqual([]);
  });
});
