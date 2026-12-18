// C2-LANGUE (lot interne I10, compte 2) · banc de scripts/c2-langue/pruefen.mjs — l'interface est en ALLEMAND.
// ① `pruefen.mjs --check` est vert : 0 faute de langue dans les fichiers ajoutés ou modifiés par les branches c2
//    (liste figée scripts/c2-langue/dateien.txt, générée par `--liste`).
// ② chaque règle trouve bien sa faute (FR, EN, CODE, ZITAT, DATUM, STD, TERM) dans une chaîne AFFICHÉE ;
// ③ rien n'est signalé hors de l'écran (commentaires, imports, comparaisons, clés internes, CSS, provenance).
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pruefeQuelle, c2Dateien, istTestdatei } from "../pruefen.mjs";

const WURZEL = resolve(__dirname, "../../..");
const SKRIPT = resolve(__dirname, "../pruefen.mjs");
const regeln = (code, datei = "x.jsx") => pruefeQuelle(code, datei).map((f) => f.regel);

describe("C2-LANGUE · pruefen.mjs --check sur les fichiers c2", () => {
  it("la liste figée existe, sans fichier de test, et ses fichiers sont présents", () => {
    const d = c2Dateien();
    expect(d.length).toBeGreaterThan(50);
    expect(d.filter(istTestdatei)).toEqual([]);
    expect(d.filter((p) => !existsSync(resolve(WURZEL, p)))).toEqual([]);
    expect(readFileSync(resolve(__dirname, "../dateien.txt"), "utf8")).toMatch(/généré par node scripts\/c2-langue\/pruefen\.mjs --liste/);
  });

  it("--check : 0 faute, code de sortie 0", () => {
    const r = spawnSync(process.execPath, [SKRIPT, "--check"], { cwd: WURZEL, encoding: "utf8" });
    expect(r.stdout).toMatch(/c2-langue : \d+ fichiers, 0 faute\(s\)/);
    expect(r.status).toBe(0);
  });
});

describe("C2-LANGUE · chaque règle trouve sa faute dans une chaîne affichée", () => {
  it("FR : mot ou accent français dans le texte JSX", () => {
    expect(regeln("const A = () => <p>Voir le chantier</p>;")).toContain("FR");
    expect(regeln("const A = () => <p>{tt(\"Équipe prête\")}</p>;")).toContain("FR");
  });
  it("EN : mot anglais dans un attribut title / aria-label / placeholder", () => {
    expect(regeln("const A = () => <button title=\"Save the plan\" />;")).toContain("EN");
    expect(regeln("const A = () => <input placeholder={\"Loading...\"} />;")).toContain("EN");
    expect(regeln("const A = () => <nav aria-label=\"none\" />;")).toContain("EN");
  });
  it("CODE : code brut à l'écran (nicht_moeglich)", () => {
    expect(regeln("const A = () => <p>Zustand: nicht_moeglich</p>;")).toContain("CODE");
  });
  it("ZITAT : « » ou “ ” au lieu de „ “", () => {
    expect(regeln("const A = () => <p>{tt(\"Stornos in « Schichten prüfen »\")}</p>;")).toContain("ZITAT");
    expect(regeln("const A = () => <p>Status “offen” bleibt</p>;")).toContain("ZITAT");
    expect(regeln("const A = () => <p>{tt(\"Stornos in „Schichten prüfen“\")}</p>;")).toEqual([]);
  });
  it("DATUM : AAAA-MM-JJ au lieu de TT.MM.JJJJ", () => {
    expect(regeln("const A = () => <p>Stand 2026-12-19</p>;")).toContain("DATUM");
    expect(regeln("const A = () => <p>Stand 19.12.2026</p>;")).toEqual([]);
  });
  it("STD : « h » au lieu de « Std. », littéral ou après une valeur", () => {
    expect(regeln("const A = () => <p>Ruhezeit unter 11 h</p>;")).toContain("STD");
    expect(regeln("const A = (n) => <p>{`${n} h offen`}</p>;")).toContain("STD");
    expect(regeln("const A = (n) => <p>{`${n} Std. offen`}</p>;")).toEqual([]);
  });
  it("TERM : personal / fahrzeug / betten au lieu de Personal / Fahrzeug / Unterkunft", () => {
    expect(regeln("const A = () => <p>Es fehlen betten und fahrzeug</p>;")).toContain("TERM");
    expect(regeln("const A = () => <p>Es fehlen Unterkunft und Fahrzeug</p>;")).toEqual([]);
  });
  it("*Welt.js et anzeige()/texte()/satz() : les phrases rendues sont lues", () => {
    expect(regeln("export const W = [\"Der Plan ist ready\"];", "src/x/demoWelt.js")).toEqual([]); // « ready » n'est pas dans la liste
    expect(regeln("export const W = [\"Das Team is bereit\"];", "src/x/demoWelt.js")).toContain("EN");
    expect(regeln("function satz(x) { return `Ab 2026-12-19 offen`; }", "src/x/m.js")).toContain("DATUM");
    expect(regeln("const t = { label: \"Stand: le jour\" };", "src/x/m.js")).toContain("FR");
  });
});

describe("C2-LANGUE · rien n'est signalé hors de l'écran", () => {
  it("commentaires, imports, comparaisons, clés internes d'un mot, CSS, provenance, console", () => {
    const code = [
      "// « commentaire en français » avec la date 2026-12-19 et 24 h",
      "import { x } from \"../personal/motor.js\";",
      "const a = z.zustand === \"nicht_moeglich\";",
      "const b = { grund: \"ohne_geste\", typ: \"fahrzeug\", quelle: \"concept 15.2 « date de révision »\" };",
      "const CSS = \".v2e{display:none;color:var(--x)}\";",
      "console.warn(\"the error is here\");",
      "const A = () => <><style>{CSS}</style><p>{tt(\"Fahrzeug fehlt\")}</p></>;",
    ].join("\n");
    expect(pruefeQuelle(code, "src/x/y.jsx")).toEqual([]);
  });
  it("« sprache-ok » sur la ligne ou au-dessus : exception ponctuelle", () => {
    expect(regeln("const A = () => <p>Stand 2026-12-19</p>; // sprache-ok : exemple")).toEqual([]);
  });
});
