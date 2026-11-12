// ============================================================
//  08.11 · MA-DESIGN-2b (jetons A 12:58Z et 13:27Z) — la coque src/styles/ma-app.js est GÉNÉRÉE
//  (scripts/maquette/palette-zu-modul.cjs) : les deux corrections 2b vivent dans le générateur (bloc ZWEI_B, après la
//  passe des tailles de police), pas seulement dans la sortie :
//   · « Diese Woche » de Heute en cellules ≥ --mx-ziel (L141-142, 9nzm ①) ;
//   · les croix « Schließen » des feuilles en zone invisible --mx-ziel (M20) : .mx-x (34 px, L184 : Plan/Stunden) et
//     .mx-ib0 (38 px, L531 : la feuille de Heute et le menu de MaKopfTor, celles de 1b) — sonde au doigt à part
//     (scripts/css-mobil/ma-blatt-kreuz-44.mjs, 320/390/1440, mutant rouge).
//   ① régénérer depuis la palette (coord/uebergabe:maquettes/palette/files) rend EXACTEMENT la coque commise (cmp) ;
//   ② la palette change une de ces règles → le générateur s'arrête en erreur (pas de remplacement à vide) ;
//   ③ mutant : le générateur sans le bloc → la sortie diffère, L141 revient à gap:6px, la croix perd sa zone ; et la
//     sonde des jours servie avec cette sortie voit ROUGE (scripts/css-mobil/ma-heute-woche-tage-generator-mutant.json) ;
//   ④ sans la référence git de la palette, la coque porte au moins chaque remplacement une fois et aucun ancien texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const WURZEL = fileURLToPath(new URL("../../../../", import.meta.url));
const GEN = join(WURZEL, "scripts/maquette/palette-zu-modul.cjs");
const COQUE = readFileSync(join(WURZEL, "src/styles/ma-app.js"), "utf8");
const GEN_SRC = readFileSync(GEN, "utf8");
const DATEIEN = ["ma-app-komponenten.css", "ma-app-komponenten-druck.css", "ma-app-komponenten-optional.css", "ma-app-tokens.js", "ma-app-tokens.json", "INTEGRATION.md"];
const json = (f) => JSON.parse(readFileSync(join(WURZEL, "scripts/css-mobil", f), "utf8"));

/** La palette depuis git (origin/coord/uebergabe, sinon coord/uebergabe) dans un dossier temporaire ; null si absente. */
const quelle = (() => {
  for (const ref of ["origin/coord/uebergabe", "coord/uebergabe"]) {
    try {
      const d = mkdtempSync(join(tmpdir(), "mq2-palette-"));
      for (const f of DATEIEN) writeFileSync(join(d, f), execFileSync("git", ["show", `${ref}:maquettes/palette/files/${f}`], { cwd: WURZEL, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }));
      return d;
    } catch { /* référence suivante */ }
  }
  return null;
})();

/** Fait tourner un générateur (source donnée) sur un dossier de palette ; rend { code, aus, err }. */
const lauf = (genSrc, dir) => {
  const t = mkdtempSync(join(tmpdir(), "mq2-gen-")); const g = join(t, "gen.cjs"); const aus = join(t, "ma-app.js");
  // le générateur lit tokens.js relativement à __dirname : chemin absolu dans la copie
  writeFileSync(g, genSrc.replace('path.join(__dirname, "../../src/styles/tokens.js")', JSON.stringify(join(WURZEL, "src/styles/tokens.js"))));
  const r = spawnSync(process.execPath, [g, dir, aus], { encoding: "utf8" });
  let out = null; try { out = readFileSync(aus, "utf8"); } catch { /* pas de sortie */ }
  return { code: r.status, aus: out, err: r.stderr };
};
const SCHLEIFE = /for \(const \[alt, neu\] of ZWEI_B\) \{[^\n]*\n/;
const OHNE_BLOCK = GEN_SRC.replace(SCHLEIFE, "");
const zeile = (css, n) => css.split("\n")[n - 1];

describe("MA-DESIGN-2b · la coque régénérée porte les corrections 2b (générateur)", () => {
  it("④ le bloc ZWEI_B est dans le générateur, chaque remplacement dans la coque, plus aucun ancien texte", () => {
    expect(GEN_SRC).toMatch(SCHLEIFE);
    expect(OHNE_BLOCK).not.toBe(GEN_SRC);
    const paare = new Function(`return ${/const ZWEI_B = (\[[\s\S]*?\]\]);/.exec(GEN_SRC)[1]}`)();
    expect(paare).toHaveLength(5);
    for (const [, neu] of paare) expect(COQUE.split(neu).length).toBeGreaterThanOrEqual(2);
    for (const [alt] of paare) expect(COQUE).not.toContain(alt);
    expect(zeile(COQUE, 141)).toContain("--mxw-e:max(");
    expect(zeile(COQUE, 184)).toContain(".maapp .mx-sh-h .mx-x::after{content:\"\";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel))");
    expect(zeile(COQUE, 531)).toContain(".maapp .mx-ib0::after{content:\"\";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel))");
    expect(zeile(COQUE, 146)).toBe(".maapp .mx-day.today{background-color:var(--mx-nacht);color:var(--nacht-dunst)}");
  });
  it("⑤ W3-ma : le bloc W3_MA est dans le générateur, son remplacement est dans la coque, l'ancien voile n'y est plus", () => {
    expect(GEN_SRC).toMatch(/for \(const \[alt, neu\] of W3_MA\) \{[^\n]*\n/);
    const paare = new Function(`return ${/const W3_MA = (\[[\s\S]*?\]\]);/.exec(GEN_SRC)[1]}`)();
    expect(paare).toHaveLength(1);
    for (const [, neu] of paare) expect(COQUE.split(neu).length).toBeGreaterThanOrEqual(2);
    for (const [alt] of paare) expect(COQUE).not.toContain(alt);
    expect(COQUE).not.toMatch(/\.mx-mt-scan small\{[^}]*opacity/);
  });
  it.skipIf(!quelle)("① régénérée depuis la palette, la sortie est la coque commise, octet pour octet", () => {
    const r = lauf(GEN_SRC, quelle);
    expect(r.code, r.err).toBe(0);
    expect(r.aus === COQUE).toBe(true);
  });
  it.skipIf(!quelle)("② la palette change la règle de la semaine ou de la croix → arrêt en erreur", () => {
    for (const [alt, neu] of [["gap:6px;padding:4px 14px 16px", "gap:8px;padding:4px 14px 16px"], ["width:34px;height:34px;border-radius:50%", "width:36px;height:36px;border-radius:50%"], [".mx-ib0{width:38px;height:38px", ".mx-ib0{width:40px;height:40px"]]) {
      const d = mkdtempSync(join(tmpdir(), "mq2-palette-m-"));
      for (const f of DATEIEN) writeFileSync(join(d, f), readFileSync(join(quelle, f)));
      const css = readFileSync(join(d, "ma-app-komponenten.css"), "utf8");
      expect(css).toContain(alt);
      writeFileSync(join(d, "ma-app-komponenten.css"), css.replace(alt, neu));
      const r = lauf(GEN_SRC, d);
      expect(r.code).not.toBe(0);
      expect(r.err).toContain("2b · règle de la palette changée");
    }
  });
  it.skipIf(!quelle)("③ mutant : le générateur sans le bloc → sortie différente, semaine à gap:6px, croix sans zone", () => {
    const r = lauf(OHNE_BLOCK, quelle);
    expect(r.code, r.err).toBe(0);
    expect(r.aus).not.toBe(COQUE);
    expect(zeile(r.aus, 141)).toContain("gap:6px");
    // le bloc 2b n'ajoute aucune ligne : sans lui, la coque a exactement autant de lignes (quoi que 1b y ajoute)
    expect(r.aus.split("\n").length).toBe(COQUE.split("\n").length);
    expect(r.aus).not.toContain(".mx-sh-h .mx-x::after");
    expect(r.aus).not.toContain(".mx-ib0::after");
    // la sortie mutante sert à la sonde des jours (--modul) : on la garde pour la rejouer à la main
    mkdirSync(join(tmpdir(), "mq2-gen-mutant"), { recursive: true });
    writeFileSync(join(tmpdir(), "mq2-gen-mutant", "ma-app.js"), r.aus);
  });
  it("③ sonde au doigt des croix des feuilles de 1b (Heute, menu) : verte à 320/390/1440, mutant rouge", () => {
    const g = json("ma-blatt-kreuz-44.json"); const m = json("ma-blatt-kreuz-44-mutant.json");
    expect(Object.keys(g.tailles)).toEqual(["320x568", "390x844", "1440x900"]);
    expect(g.tailles["320x568"].blaetter).toEqual(["heute", "menu"]); expect(g.tailles["390x844"].blaetter).toEqual(["heute", "menu"]);
    expect(g.tailles["1440x900"].blaetter).toEqual(["heute"]);   // ≥ 1024 : la coque cache le bouton Menü
    expect(g.tailles["1440x900"].befund.menu.desktop).toMatch(/kein Menü/);
    expect(g.rot).toBe(0);
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0);
  });
  it("③ sonde des jours servie avec la sortie du générateur mutant : rouge ; avec la coque : verte", () => {
    const m = json("ma-heute-woche-tage-generator-mutant.json"); const g = json("ma-heute-woche-tage.json");
    expect(m.mutant).toBe(true); expect(m.modul).toBe("générateur sans le bloc 2b"); expect(m.rot).toBeGreaterThan(0);
    expect(g.rot).toBe(0);
  });
});
