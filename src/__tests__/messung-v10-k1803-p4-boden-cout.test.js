// ============================================================
//  K-1803 · LE SOL DE P4 — LE BANC EST DEVENU UNE PREUVE DE CLOTURE.
//
//  CE QU'IL ETAIT (03.09, mesureurs sonnet puis instrument-4) : un banc
//  qui CLOUAIT le defaut en place. Il exigeait que porte.mjs contienne
//  `async function bodenNehmen()` et `solNehmen({ port: P4_PORT ...})` —
//  c'est-a-dire que la Porte continue de monter son propre `vite preview`
//  sur 4173. Reparer le defaut aurait donc fait rougir le banc qui le
//  decrit, dans P2 (qui EST `npx vitest run`), et la maison aurait relu ce
//  rouge comme une regression. Meme piege que K-1880/K-1881 sur le banc de
//  K-1857. On ne desarme rien : on RETOURNE, et on affirme dans les deux
//  sens.
//
//  LE FAIT REPARE (04.09, correcteur d'instrument) : la Porte ne prend
//  PLUS de sol pour P4. La premisse du geste — « l'Œil le trouve debout,
//  LE REUTILISE » — est morte le 03.09 a 18 h 39 avec K-1741 : depuis,
//  `prendreLeSol` (oeil.mjs) rend `eigen:false` des qu'un serveur repond
//  et passe au port SUIVANT. La Porte payait donc un spawn, jusqu'a 10 s
//  d'attente HTTP et un taskkill /T /F pour un serveur servi a PERSONNE —
//  et elle chassait l'Œil de son port habituel. Signature au rapport du
//  03.09 a 18:54:59Z, deux lignes du MEME lauf : `p4_boden {eigen:true,
//  port:4173, pid:12896}` d'un cote, « OEIL: sol PROPRE — vite preview
//  20148 sur http://localhost:4316 (le port habituel 4173 etait pris) »
//  de l'autre. Deux `vite preview` pour une marche.
//
//  CE BANC NE LANCE NI SERVEUR NI NAVIGATEUR, et ne compare AUCUN
//  horodatage a l'octet — les deux fautes d'instrument qui ont fait
//  rougir ses deux versions precedentes (K-1874/K-1877). Il lit deux
//  SOURCES (pures) et, pour la troisieme partie, l'artefact vivant de la
//  Porte en affirmant dans CHAQUE branche.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const porteSource = readFileSync(join(repo, "scripts", "v10", "porte", "porte.mjs"), "utf8");
const oeilSource = readFileSync(join(repo, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");

/** Le corps de la marche P4, decoupe a la source : de sa garde `uiBeruehrt`
 *  jusqu'a la marche suivante (P5). On ne juge pas tout le fichier — un
 *  commentaire d'histoire a le droit de raconter l'ancien geste. */
const marcheP4 = (() => {
  const debut = porteSource.indexOf("P4 l'Œil");
  const ancre = porteSource.lastIndexOf("async () => {", debut);
  const fin = porteSource.indexOf("P5 SCHIRM (ticket local)", debut);
  return porteSource.slice(ancre, fin);
})();

describe("K-1803 — P4 ne paie plus un vite preview que l'Œil ne reprend plus (mesure SANS serveur)", () => {
  it("porte.mjs ne monte plus AUCUN serveur : ni bodenNehmen, ni solNehmen, ni spawn de vite dans tout le fichier", () => {
    // Le geste entier est parti — la fonction, son abatteur, et jusqu'a
    // l'importation des trois faits de baumbewegung.mjs dont la Porte
    // n'avait plus d'usage. Une importation gardee ferait croire au geste.
    expect(porteSource).not.toMatch(/async function bodenNehmen\(\)/);
    expect(porteSource).not.toMatch(/function bodenLoslassen\(/);
    // Aucun appel : les seules occurrences restantes du mot sont des
    // commentaires d'histoire, jamais un `solNehmen(` ouvrant.
    expect(porteSource).not.toMatch(/solNehmen\s*\(/);
    expect(porteSource).not.toMatch(/["']preview["']/);
    // `spawn` (le lanceur de longue duree) n'est plus importe ; `spawnSync`
    // reste — il sert git, eslint et le couloir de profil de P5.
    expect(porteSource).toMatch(/import \{ spawnSync \} from "node:child_process";/);
    expect(porteSource).not.toMatch(/import \{[^}]*\bspawn\b[^}]*\} from "node:child_process";/);
  });

  it("la marche P4 se contente de lancer l'Œil, et le rapport DIT qu'aucun sol n'a ete pris", () => {
    // La marche est redevenue une ligne : lancer l'Œil. Aucun sol pris,
    // aucun `finally` d'abattage, aucun filet `process.on("exit")` — il n'y
    // a plus rien a nettoyer, donc plus rien qui puisse fuir.
    expect(marcheP4).toMatch(/etape\("P4 l'Œil[^"]*", "node", \["scripts\/v10\/oeil\/oeil\.mjs", "--serveur"\]\)/);
    expect(marcheP4).not.toMatch(/bodenNehmen|bodenLoslassen|taskkill/);
    // Le champ ne disparait pas du rapport : un trou serait pire que le
    // fait. Il porte desormais un motif, et ce motif nomme sa clef.
    expect(marcheP4).toMatch(/rapport\.p4_boden = \{ eigen: false, grund: P4_BODEN_GRUND \}/);
    expect(porteSource).toMatch(/const P4_BODEN_GRUND = /);
    const grund = porteSource.slice(porteSource.indexOf("const P4_BODEN_GRUND ="),
      porteSource.indexOf("const P5_COULOIR"));
    expect(grund).toMatch(/K-1803/);
    expect(grund).toMatch(/K-1741/);
    // Et l'initialisation hors P4 (K-1874/K-1877) reste : une Porte morte
    // en P2 doit toujours ecrire un rapport qui porte la clef.
    expect(porteSource).toMatch(/p4_boden:\s*\{\s*eigen:\s*false/);
  });

  it("l'Œil (source) prend TOUJOURS son propre sol et ne reutilise plus celui d'autrui — c'est pour cela que celui de la Porte etait servi a personne", () => {
    // La justification de la suppression n'est pas une opinion : elle est
    // dans oeil.mjs. `--serveur` monte le sien ; un port qui repond deja
    // est refuse (`eigen:false`) et la boucle passe au candidat suivant.
    expect(oeilSource).toMatch(/PORT_HABITUEL\s*=\s*4173/);
    expect(oeilSource).toMatch(/const PORTS_CANDIDATS = \[PORT_HABITUEL,/);
    expect(oeilSource).toMatch(/if \(await bodenBesetzt\(url, 1500\)\)\s*\n\s*return \{ eigen: false/);
    // Le mot « reutilise » ne survit que dans le RECIT de n436, jamais
    // dans un chemin de code qui reutiliserait encore.
    const ligneImperativeReutilise = /\breutilise\b(?!.*n436)/i.test(oeilSource)
      && /const\s+\w+\s*=\s*.*reutil/i.test(oeilSource);
    expect(ligneImperativeReutilise).toBe(false);
    // Et l'Œil abat ce qu'il a lance : la Porte n'a rien a nettoyer pour lui.
    expect(oeilSource).toMatch(/function tuerLeServeur\(proc\)/);
  });

  it("le dernier rapport reel de la Porte est lu TEL QU'IL EST, et chaque etat possible est affirme — aucune valeur figee, aucun horodatage a l'octet", () => {
    const chemin = join(repo, "docs", "AUTOPILOT", "V10", "PORTE-LETZTER-LAUF.json");
    expect(existsSync(chemin)).toBe(true);
    const r = JSON.parse(readFileSync(chemin, "utf8"));
    const etapes = Array.isArray(r.etapes) ? r.etapes : [];

    if (!Object.prototype.hasOwnProperty.call(r, "p4_boden")) {
      // Rapport ecrit par un porte.mjs D'AVANT K-1874. Il ne refute rien et
      // doit le PROUVER : un lauf sans la clef s'est arrete avant P4.
      expect(etapes.some((e) => e && e.ok === false)).toBe(true);
      expect(etapes.some((e) => /\bP4\b/.test(String(e && e.nom)))).toBe(false);
      return;
    }
    // Le champ existe. Deux etats seulement sont possibles desormais, et
    // les deux s'affirment.
    expect(r.p4_boden.eigen).toBe(false);
    expect(typeof r.p4_boden.grund).toBe("string");
    expect(r.p4_boden.grund.length).toBeGreaterThan(0);
    // Si `eigen:true` revenait un jour, ce banc rougirait — et ce serait un
    // fait NEUF (la Porte se serait remise a monter un serveur), pas un
    // retour de K-1803. On n'a pas besoin d'un `it.fails` pour le dire :
    // l'assertion ci-dessus le dit deja, dans le bon sens.
    expect(r.p4_boden.port).toBeUndefined();
    expect(r.p4_boden.pid).toBeUndefined();
  });
});
