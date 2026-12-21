// ============================================================
//  V10 · L'ECLUSE DU NAVIGATEUR — le garde qui empeche la regression.
//
//  Decision de Proprietaire du 29.08 : les six mesureurs restent, mais un seul
//  Chrome vit a la fois. La machine a 7,2 Go ; quand le pool est plein il
//  en reste 0,17 de libres, et le worker qui manque de memoire renonce a
//  l'ecran pour lire le code. NEUF rubriques de R08 ont ainsi ete rendues
//  « vertes » sans avoir jamais ete jouees.
//
//  POURQUOI UN BANC ET PAS UNE PHRASE. L'interdit de commiter les fichiers
//  de Proprietaire n'a vecu que dans un texte pendant des semaines, et n'a donc
//  jamais rien empeche. Une regle qui vise le comportement d'un agent doit
//  etre EXECUTEE quelque part, sinon c'est un souhait. Ici, le banc.
//
//  LA LISTE EST GELEE, ELLE NE DOIT QUE RETRECIR. Soixante-dix sondes de
//  ticks passes lancent Chrome sans l'ecluse ; plus rien ne les appelle, et
//  les migrer toutes serait un chantier sans mesure en face. Elles sont donc
//  inscrites une fois, telles quelles. Ce que le banc interdit, c'est le
//  fichier NEUF : celui-la passe par l'ecluse, ou il ne passe pas.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const GEL = join(repo, "scripts", "v10", "schirm", "LANCEURS-SANS-ECLUSE.json");

/** Tout fichier de scripts/v10 qui ouvre un navigateur, sauf les jetables. */
function lanceurs() {
  const trouve = [];
  (function walk(d) {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) { if (e !== "tmp") walk(p); continue; }
      if (!e.endsWith(".mjs")) continue;
      // 11.09.2026 — LE POOL N'EST PAS UN LANCEUR : chrome-pool.mjs garde un Chrome par
      // profil et le PRÊTE ; c'est le lanceur qui prend l'écluse CHROME-<profil> avant de
      // s'y connecter (schirm.mjs#poolVerbinden). Le seul `puppeteer.launch` du daemon
      // ouvre un navigateur que personne d'autre n'ouvre : l'exclusivité tient au profil.
      if (e === "chrome-pool.mjs") continue;
      const t = readFileSync(p, "utf8");
      if (!/puppeteer\.launch\(/.test(t)) continue;
      trouve.push({
        chemin: p.split("\\").join("/").replace(/^.*\/scripts\//, "scripts/"),
        // 11.09.2026 (campagne VT2609) — l'écluse peut être « CHROME » pour
        // tous, ou « CHROME-<profil> » quand chaque voie tient SON profil
        // Chrome (JOSAN_V10_KAMPAGNE=1). La ressource physiquement exclusive
        // est le dossier de profil, jamais Chrome en soi : cinq voies, cinq
        // profils, cinq navigateurs, et jamais deux sur le même dossier. Le
        // banc accepte donc la forme nommée `SCHLEUSE_ART`, et rien d'autre :
        // un lanceur qui n'appelle pas nimmWennFrei reste fautif.
        // `mitSchleuse(art, …)` prend ET rend le jeton dans un `finally` : il
        // vaut la paire nimmWennFrei/gib, et vaut mieux qu'elle (rien ne fuit
        // si le corps lève).
        ecluse: /nimmWennFrei\(\s*(?:"CHROME"|SCHLEUSE_ART|art\b)/.test(t) || /mitSchleuse\(/.test(t),
        rend: /gib\(\s*(?:"CHROME"|SCHLEUSE_ART)/.test(t) || /mitSchleuse\(/.test(t),
      });
    }
  })(join(repo, "scripts", "v10"));
  return trouve;
}

describe("v10 · l'ecluse du navigateur — un seul Chrome a la fois", () => {
  it("① aucun lanceur NEUF n'ouvre Chrome hors de l'ecluse", () => {
    const gel = new Set(JSON.parse(readFileSync(GEL, "utf8")).dateien);
    const fautifs = lanceurs().filter((l) => !l.ecluse && !gel.has(l.chemin)).map((l) => l.chemin);
    expect(fautifs, "un lanceur neuf doit prendre l'ecluse : "
      + "const j = await nimmWennFrei(\"CHROME\", MOI, { maxWartenMs: 20 * 60000 }) — "
      + "sinon six mesureurs ouvrent six navigateurs et la mesure se degrade en lecture de code")
      .toEqual([]);
  });

  it("② la liste gelee ne grandit jamais — elle ne peut que retrecir", () => {
    const gel = JSON.parse(readFileSync(GEL, "utf8")).dateien;
    expect(gel.length, "70 lanceurs anterieurs a l'ecluse etaient recenses le 29.08 ; "
      + "en ajouter serait avouer une regression").toBeLessThanOrEqual(70);
  });

  it("③ qui prend l'ecluse la rend, et sous un nom unique par processus", () => {
    const manque = lanceurs().filter((l) => l.ecluse && !l.rend).map((l) => l.chemin);
    expect(manque, "un jeton garde apres la fermeture affame les cinq autres mesureurs "
      + "pendant tout le plafond de 25 minutes").toEqual([]);
    // Le nom unique : deux porteurs du meme nom se rendraient le verrou l'un
    // de l'autre — c'est le vol de verrou deja paye une fois par la Porte.
    for (const l of lanceurs().filter((x) => x.ecluse)) {
      const t = readFileSync(join(repo, l.chemin), "utf8");
      expect(t, `${l.chemin} doit nommer son porteur par son PID`).toMatch(/\$\{process\.pid\}/);
    }
  });

  it("④ le plafond de detention reste court : un tick n'affame pas les autres", async () => {
    const { SCHLEUSE_CHROME_MAX_MIN } = await import("../../scripts/v10/moteur/logik.mjs");
    expect(SCHLEUSE_CHROME_MAX_MIN).toBeGreaterThan(10);   // le temps d'une vraie mesure
    expect(SCHLEUSE_CHROME_MAX_MIN).toBeLessThan(40);      // jamais celui d'un tick entier
  });

  it("⑤ l'ecluse CHROME existe vraiment a cote de D et MESS", async () => {
    const { pruefe } = await import("../../scripts/v10/moteur/schleuse.mjs");
    expect(() => pruefe("CHROME")).not.toThrow();
    expect(pruefe("CHROME")).toHaveProperty("frei");
  });
});
