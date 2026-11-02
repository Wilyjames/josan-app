// ============================================================
//  LAUF 4 · LE DÉTECTEUR DE COMPTEURS EN DUR NEUFS, POUR TOUT
//  src/__tests__/lauf4 (M7, 13.10.2026).
//
//  LA LOI : une famille déclarée close se rouvre si sa règle n'est pas
//  dans une GARDE — fermée deux fois (train 9, puis la clôture PLAN_TAG
//  « zéro conversion restante »), rouverte quand même par `ecran-probe` ③.
//
//  CE BANC N'INVENTE PAS UN SECOND ALGORITHME : il importe le détecteur
//  (scripts/v10/lauf4/compteurs-neufs.mjs), qui reprend, étendu, celui que
//  K9 a posé et auto-vérifié sur ses treize fichiers « ecran-* »
//  (ecran-befehle.test.js ⑮). Le premier essai ci-dessous rejoue le
//  GABARIT DE SYNTHÈSE DE K9, pinné au commit c9a0a2310 par `git show` —
//  un cas connu vrai épinglé à l'histoire ne se périme pas, et celui-ci
//  double-vérifie que MA réimplémentation s'accorde avec LA SIENNE sur la
//  même entrée, sans qu'on se soit parlé.
//
//  UNE GARDE QUI NE GARDE RIEN EST PIRE QU'AUCUNE GARDE (K9) : les essais
//  ①-③ mordent AVANT que le balayage réel ne soit cru.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { scan, balayerCompteurs, RACINE } from "../../../scripts/v10/lauf4/compteurs-neufs.mjs";

describe("LAUF 4 · le détecteur de compteurs en dur neufs", () => {
  // Le gabarit de synthèse de K9 (ecran-befehle.test.js ⑮-①), recopié mot
  // pour mot — et ANCRÉ ci-dessous au texte réel du commit qui le porte,
  // pour que cette copie ne dérive jamais en silence (même discipline que
  // les ancres de App.jsx cette nuit). Assemblé par lignes, jamais écrit
  // comme une ligne "...toBe(7281)..." directement dans CE fichier, sinon
  // le balayage réel de l'essai ④ se mordrait la queue sur sa propre copie.
  const GABARIT_K9 = [
    'it("x", () => {',
    `  const { gesten } = liesDrehbuch();`,
    `  expect(gesten.length).${"toBe"}(7281);`,
    "});",
    'it("y", () => {',
    "  const dir = mkdtempSync(x);",
    "  const r = pruefeFenster(dir);",
    `  expect(r.anzahl).${"toBe"}(2);`,
    `  expect(zahlLesen("1.234,56")).${"toBe"}(1234.56);`,
    "});",
    'it("z", () => {',
    "  const { gesten } = liesDrehbuch();",
    `  expect(gesten.filter((g) => g.faux)).${"toHaveLength"}(0);`,
    "});",
  ].join("\n");

  it("① ANCRE : le gabarit ci-dessus est bien celui du commit c9a0a2310 — pas une copie qui a dérivé", () => {
    const reel = execFileSync("git", ["show", "c9a0a2310:src/__tests__/lauf4/ecran-befehle.test.js"],
      { cwd: RACINE, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    // Les lignes SANS quote interne se vérifient telles quelles ; la ligne
    // "zahlLesen" porte des guillemets échappés dans le SOURCE de K9
    // (`\"1.234,56\"`) que la valeur logique ci-dessus n'a pas besoin de
    // porter (un gabarit entre apostrophes ne les échappe pas) — ancrée
    // donc séparément, sous la forme écrite dans le fichier réel.
    for (const ligne of GABARIT_K9.split("\n")) {
      if (ligne.includes("zahlLesen")) continue;
      expect(reel, `absente du commit réel : ${ligne}`).toContain(ligne.trim());
    }
    expect(reel).toContain(`zahlLesen(\\"1.234,56\\")`);
  });

  it("② CAS CONNU VRAI : sur ce gabarit, ma réimplémentation rend le MÊME verdict que celui que K9 a affirmé sur la sienne", () => {
    const trouve = scan("synthese.test.js", GABARIT_K9);
    // une seule faute, celle qui lit le VRAI Drehbuch sans argument —
    // exactement ce que ecran-befehle.test.js ⑮-① affirme sur ce texte.
    expect(trouve).toHaveLength(1);
    expect(trouve[0]).toMatch(/synthese\.test\.js:3 .*expect\(gesten\.length\)\.toBe\(7281\)/);
  });

  it("③ CAS CONNU FAUX, et ce qui ne mord jamais : plancher/plafond, et 0/1 qui sont des lois", () => {
    const lignes = (c) => c.map((x) => x).join("\n");
    const texte = lignes([
      'it("plancher", () => {',
      "  const { gesten } = liesDrehbuch();",
      "  expect(gesten.length).toBeGreaterThanOrEqual(7281);", // PLANCHER : jamais
      "});",
      'it("plafond", () => {',
      "  const { gesten } = liesDrehbuch();",
      "  expect(gesten.length).toBeLessThanOrEqual(9999);", // PLAFOND : jamais
      "});",
      'it("lois", () => {',
      "  const { gesten } = liesDrehbuch();",
      "  expect(gesten.filter((g) => g.faux)).toHaveLength(0);", // zéro : une loi
      "  expect(gesten.filter((g) => g.unique)).toHaveLength(1);", // un : une loi
      "});",
    ]);
    expect(scan("x.test.js", texte)).toEqual([]);
  });

  it("④ TÉMOIN DE L'EXTENSION (lecteurs ajoutés à la liste de K9, vérifiés dans ce lot cette nuit) : erzeugeKontrollen/invariantenLesen/balayer sans argument mordent", () => {
    const ligne = (fn, nom, n) => [
      `it("x", () => {`,
      `  const { ${nom} } = ${fn}();`,
      `  expect(${nom}.length).${"toBe"}(${n});`,
      `});`,
    ].join("\n");
    expect(scan("a.test.js", ligne("erzeugeKontrollen", "tage", 20))).toHaveLength(1);
    expect(scan("b.test.js", ligne("invariantenLesen", "invarianten", 20))).toHaveLength(1);
    expect(scan("c.test.js", ligne("balayer", "casses", 15))).toHaveLength(1);
    // et appelés avec un argument (dossier/options de synthèse), ils ne comptent pas.
    const avecArgument = [
      'it("y", () => {',
      '  const r = erzeugeKontrollen({ sweep, fakten });',
      "  expect(r.tage.length).toBe(3);",
      "});",
    ].join("\n");
    expect(scan("d.test.js", avecArgument)).toEqual([]);
  });

  it("⑤ le balayage réel de src/__tests__/lauf4 (famille entière, K9 comprise) ne porte aucun compteur neuf aujourd'hui", () => {
    const fautes = balayerCompteurs();
    expect(fautes, `un corpus lu dehors et chiffré en littéral :\n${fautes.join("\n")}`).toEqual([]);
  });
});
