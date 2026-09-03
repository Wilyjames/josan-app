// ============================================================
//  K-1883 · LES PREUVES D'ECRAN NE TOMBENT PLUS A LA RACINE DU DEPOT.
//
//  LE FAIT MESURE LE 03.09 A 22 h 26 : 750 fichiers .jpeg (83 Mo) a la
//  racine de C:/Users/wilfr/josan-app, dont des dizaines REECRITS a chaque
//  ronde — autant de « M » binaires dans `git status`, qui noient les
//  vrais fichiers touches. LA CAUSE N'ETAIT PAS L'INDISCIPLINE D'UNE
//  SONDE, c'etait le PILOTE : `bild()` (scripts/v10/fahrer.mjs) prenait le
//  chemin TEL QUEL, et une trentaine de sondes lui passent un nom NU
//  (« v10-r01-a13-trace.jpeg ») ; un nom nu se resout sur le repertoire
//  courant, donc la racine.
//
//  CE BANC NE LANCE NI NAVIGATEUR NI ECRAN : `bildPfad` a ete extraite du
//  geste precisement pour etre PURE et donc atteignable a froid. C'est la
//  lecon que la ronde 4 a payee trois fois — un changement d'instrument
//  qu'on ne peut pas rejouer n'est pas prouve.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { bildPfad } from "../../scripts/v10/fahrer.mjs";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const SOUS_BILDER = join("docs", "AUTOPILOT", "V10", "BILDER");

describe("K-1883 — le pilote range les captures sous docs/AUTOPILOT/V10/BILDER/<AAAA-MM-JJ>/", () => {
  it("un nom NU — le cas des trente sondes qui faisaient le degat — est range sous BILDER/<jour>, en absolu", () => {
    const p = bildPfad("v10-r01-a13-trace.jpeg", "2026-09-04");
    expect(isAbsolute(p)).toBe(true);
    expect(p).toContain(SOUS_BILDER);
    expect(p.endsWith(join("2026-09-04", "v10-r01-a13-trace.jpeg"))).toBe(true);
    // Et surtout : il n'atterrit PLUS a la racine du depot.
    expect(p).not.toBe(join(repo, "v10-r01-a13-trace.jpeg"));
    expect(p.slice(0, -"v10-r01-a13-trace.jpeg".length).replace(/[\\/]+$/, ""))
      .not.toBe(repo.replace(/[\\/]+$/, ""));
  });

  it("un chemin DEJA construit par l'appelant n'est pas deplace — ni l'absolu, ni le relatif a separateur", () => {
    // Les sondes qui ecrivaient deja sous PREUVES/<date>/ le faisaient a la
    // main : on ne casse pas ce qui etait range. Toute la reparation porte
    // sur le nom nu, et sur lui seul.
    const abs = join(repo, "docs", "AUTOPILOT", "V10", "PREUVES", "2026-09-03", "x.jpeg");
    expect(bildPfad(abs, "2026-09-04")).toBe(abs);
    const rel = ["docs", "AUTOPILOT", "V10", "PREUVES", "2026-09-03", "x.jpeg"].join("/");
    expect(bildPfad(rel, "2026-09-04")).toBe(rel);
    expect(bildPfad(`sous${sep}x.jpeg`, "2026-09-04")).toBe(`sous${sep}x.jpeg`);
    // Un nom vide reste vide : on n'invente pas un chemin la ou l'appelant
    // n'a rien donne — le screenshot dira lui-meme ce qui manque.
    expect(bildPfad("")).toBe("");
  });

  it("le jour se calcule en heure LOCALE, jamais en UTC (la faute que K-1884 vient de payer)", () => {
    // `toISOString().slice(0,10)` rangerait les preuves d'une ronde de
    // nuit sous la VEILLE entre 00 h et 02 h en CEST — dans un dossier
    // different du reste de la meme ronde.
    const f = readFileSync(join(repo, "scripts", "v10", "fahrer.mjs"), "utf8");
    const heute = f.slice(f.indexOf("const heuteOrdner ="), f.indexOf("export function bildPfad"));
    expect(heute).toMatch(/getFullYear\(\)/);
    expect(heute).toMatch(/getMonth\(\) \+ 1/);
    expect(heute).toMatch(/getDate\(\)/);
    expect(heute).not.toMatch(/toISOString/);
    // Et la racine du depot se calcule depuis le FICHIER, jamais depuis le
    // cwd : c'est le cwd qui a fabrique le defaut.
    expect(f).toMatch(/const REPO = join\(dirname\(fileURLToPath\(import\.meta\.url\)\), "\.\.", "\.\."\);/);
    // Le dossier se cree a la volee, sinon puppeteer jetterait ENOENT et
    // une sonde saine rougirait pour un dossier absent.
    expect(f).toMatch(/mkdirSync\(dirname\(ziel\), \{ recursive: true \}\)/);
  });

  it("le SECOND producteur de captures — les 24 sondes SCHIRM qui appellent page.screenshot en direct — est rattrape par le CADRE, sans qu'aucune sonde soit touchee", () => {
    // Le konstat nommait `bild()` comme cause ; c'en etait UNE. L'autre est
    // le `page.screenshot({ path: "v10-…jpeg" })` ecrit en direct dans les
    // sondes — mesure ce matin sur un lauf P5 complet (45 sondes) : une
    // trentaine de .jpeg REECRITS a la racine. On ne reecrit pas 24 sondes
    // a 01 h ; le cadre, qui fabrique la page, pose la resolution une fois.
    const s = readFileSync(join(repo, "scripts", "v10", "schirm", "schirm.mjs"), "utf8");
    // La regle est IMPORTEE du pilote, jamais recopiee : une regle ecrite
    // deux fois finit par diverger, et c'est le meme fait pour les deux
    // producteurs.
    expect(s).toMatch(/import \{ bildPfad \} from "\.\.\/fahrer\.mjs";/);
    expect(s).toMatch(/const schuss = page\.screenshot\.bind\(page\);/);
    expect(s).toMatch(/bildPfad\(opts\.path\)/);
    // Un appel SANS `path` (la capture rendue en tampon, dont plusieurs
    // sondes se servent pour composer un contraste) passe intact.
    expect(s).toMatch(/: schuss\(opts, \.\.\.rest\);/);
    // Et les sondes, elles, n'ont pas ete touchees : le nom nu y vit encore.
    const uneSonde = readFileSync(join(repo, "scripts", "v10", "schirm", "proben",
      "lohn-a12-bord-annee-cloture-retroactive.schirm.mjs"), "utf8");
    expect(uneSonde).toMatch(/page\.screenshot\(\{ path: "v10-r01-a12-bord-mois-annee\.jpeg"/);
  });

  it("le depot n'accueille ni les images de la racine ni le dossier neuf (.gitignore)", () => {
    const ig = readFileSync(join(repo, ".gitignore"), "utf8").split(/\r?\n/).map((l) => l.trim());
    expect(ig).toContain("/*.jpeg");
    expect(ig).toContain("/*.png");
    expect(ig).toContain("docs/AUTOPILOT/V10/BILDER/");
  });
});
