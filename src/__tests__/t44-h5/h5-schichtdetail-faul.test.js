// ============================================================
//  T44 · H5 — `SchichtDetail` NE PART PLUS DANS LE BUNDLE D'ENTRÉE.
//
//  Fiche : travail/M3/fiches/44/41-H5.md
//  Source cueillie : a/u-app1-f-1111 @3634482de5 (« L-PERF-C2 ② »), elle-même
//  sous le merge 806a725da7 que la fiche nomme.
//
//  Constat au gel 8b2c35a640 : `src/legacy/App.jsx:348` importait
//  `SchichtDetail` EN DIRECT, donc le détail d'une Schicht — un écran qu'on
//  n'ouvre qu'en cliquant une cellule — était téléchargé par tout le monde,
//  au premier écran, avant le premier clic.
//
//  Le geste est un pur CHARGEMENT DIFFÉRÉ : aucun interrupteur, aucun
//  comportement visible ne change. `faul()` (components/FaulerBildschirm.jsx)
//  apporte sa propre barrière d'erreur ET son propre <Suspense> — il n'y a
//  donc rien à envelopper au point d'usage, et c'est pour cela que ce lot
//  tient en UNE ligne.
//
//  ⚠ LA LEÇON DU LOT P78, qui a coûté une passe entière : une ligne d'App.jsx
//  peut finir DANS un commentaire `//` sans que 876 bancs s'en aperçoivent.
//  Toutes les clauses ci-dessous lisent le fichier PRIVÉ DE SES COMMENTAIRES.
//
//  ⚠ Ce banc prouve le GRAPHE DE MODULES (ce qu'App.jsx demande au
//  constructeur), pas la taille du fichier livré. La mesure du bundle est une
//  mesure de build, elle est au RENDU du lot et pas ici : un banc qui lirait
//  `dist/` passerait au VERT sur un dist périmé, c'est-à-dire exactement quand
//  il devrait crier.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CHEMIN = "src/legacy/App.jsx";
const MODULE = "../modules/einsatzsteuerung/components/SchichtDetail.jsx";

/** Le fichier sans ses commentaires — ni `/* … *​/` ni `//` jusqu'au bout de ligne. */
const ohneKommentare = (t) =>
  t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

const BRUT = readFileSync(CHEMIN, "utf8");
const CODE = ohneKommentare(BRUT);

describe("T44 · H5 — SchichtDetail passe par faul()", () => {
  it("① plus aucun import STATIQUE de SchichtDetail dans App.jsx", () => {
    //  Rouge au gel : `import SchichtDetail from "…/SchichtDetail.jsx";` l.348.
    expect(CODE).not.toMatch(/import\s+SchichtDetail\s+from/);
    expect(CODE).not.toMatch(/import\s*\{[^}]*\bSchichtDetail\b[^}]*\}\s*from/);
  });

  it("② il est déclaré par faul(), avec un import() dynamique du bon module", () => {
    expect(CODE).toMatch(
      /const\s+SchichtDetail\s*=\s*faul\(\s*\(\s*\)\s*=>\s*import\(\s*["']\.\.\/modules\/einsatzsteuerung\/components\/SchichtDetail\.jsx["']\s*\)\s*\)/,
    );
  });

  it("③ le module n'est plus nommé que par cet import() dynamique", () => {
    //  S'il restait un autre `from "…/SchichtDetail.jsx"` quelque part dans
    //  App.jsx, le constructeur le remettrait dans le morceau d'entrée et tout
    //  le lot serait sans effet, le banc ① vert compris.
    const statiques = CODE.match(new RegExp(`from\\s*["']${MODULE.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}["']`, "g")) || [];
    expect(statiques, "aucun `from \"…/SchichtDetail.jsx\"` ne doit subsister").toEqual([]);
    const dynamiques = CODE.match(/import\(\s*["']\.\.\/modules\/einsatzsteuerung\/components\/SchichtDetail\.jsx["']\s*\)/g) || [];
    expect(dynamiques, "un seul import() dynamique").toHaveLength(1);
  });

  it("④ la déclaration est du CODE, pas un commentaire (leçon P78)", () => {
    const ligne = BRUT.split("\n").find((l) => l.includes("faul(()=>import(\"../modules/einsatzsteuerung/components/SchichtDetail.jsx\"))"));
    expect(ligne, "la ligne existe").toBeTruthy();
    const c = ligne.search(/(^|[^:"'`\\])\/\//);
    const avantCommentaire = c >= 0 ? ligne.slice(0, c) : ligne;
    expect(avantCommentaire).toContain("const SchichtDetail=faul(");
  });

  it("⑤ `faul` est bien importé, et AVANT la déclaration qui l'appelle", () => {
    //  `const … = faul(…)` s'exécute à l'évaluation du module : si l'import
    //  disparaissait, App.jsx exploserait au chargement, pas au premier clic.
    const iFaul = CODE.search(/import\s*\{[^}]*\bfaul\b[^}]*\}\s*from\s*["']\.\.\/components\/FaulerBildschirm\.jsx["']/);
    expect(iFaul, "import de faul").toBeGreaterThan(-1);
    const iDecl = CODE.search(/const\s+SchichtDetail\s*=\s*faul\(/);
    expect(iDecl).toBeGreaterThan(iFaul);
  });

  it("⑥ le point d'usage n'a PAS été enveloppé : faul() porte déjà sa barrière et son Suspense", () => {
    const faulSrc = ohneKommentare(readFileSync("src/components/FaulerBildschirm.jsx", "utf8"));
    expect(faulSrc).toContain("<Grenze warte={warte && ((stand) => warte({ ...props, ...stand }))}>");
    expect(faulSrc).toContain("<React.Suspense");
    //  L'usage reste une balise nue : aucun <Suspense> ajouté autour d'elle.
    const usage = CODE.split("\n").find((l) => l.includes("<SchichtDetail "));
    expect(usage, "le point d'usage existe toujours").toBeTruthy();
    expect(usage).not.toContain("Suspense");
  });
});
