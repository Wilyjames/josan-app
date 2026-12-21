// ============================================================
//  H7 · K3 04-16 — UN TAP SUR UN ONGLET NE VIDE PLUS L'ÉCRAN.
//  PERF, train 42 (14.11.2026). Part MaSchlank.jsx de H7 (le reste de H7 est
//  hors du couloir PERF : lignes ouvertes au moment voulu).
//
//  LE DÉFAUT : `waehlen` posait `setVoll(true)` au tap. La coque disparaissait
//  aussitôt et rendait <App/>, dont le chunk n'est pas forcément arrivé : l'écran
//  restait vide jusqu'à ce qu'il le soit. LA CORRECTION : on retient l'onglet
//  choisi, la coque RESTE, l'onglet se marque, sa ligne d'état dit qu'il s'ouvre,
//  et l'effet passe à l'App dès que `ladeApp()` a rendu — pas plus tard qu'avant.
//
//  Pourquoi ce banc lit le TEXTE du module : la coque n'importe que le chunk de
//  départ et il n'y a aucun jsdom dans ce dépôt (les autres bancs de la coque font
//  de même : r355-ma-schlank-einstieg ①, k4-ma-schlank-kein-remount, qui évalue
//  l'expression tirée d'AuthGate.jsx). L'écran lui-même est contrôlé par nav37 à
//  390 px : onglet tapé avant que l'App soit là, la coque reste, l'onglet se marque.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SCHLANK = fs.readFileSync(path.join(process.cwd(), "src/ma/MaSchlank.jsx"), "utf8");
/** Le code sans ses commentaires : un commentaire a le droit de raconter l'histoire. */
const CODE = SCHLANK.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
/** Le corps de `waehlen`. */
const WAEHLEN = (() => {
  const i = CODE.indexOf("const waehlen =");
  return i < 0 ? "" : CODE.slice(i, CODE.indexOf("\n  };", i));
})();

describe("H7 · le tap sur un onglet", () => {
  it("① `waehlen` ne bascule PLUS sur l'App : il retient seulement l'onglet choisi", () => {
    expect(WAEHLEN, "waehlen existe").not.toBe("");
    expect(WAEHLEN, "c'est le défaut 04-16 : plus de bascule au tap").not.toMatch(/setVoll\s*\(/);
    expect(WAEHLEN, "l'onglet choisi est retenu").toMatch(/setGewaehlt\s*\(\s*id\s*\)/);
  });

  it("② l'adresse est toujours posée avant, et son échec reste muet", () => {
    expect(WAEHLEN).toMatch(/history\.pushState\(null, "", "\/ma\/" \+ id\)/);
    expect(WAEHLEN, "une adresse verrouillée ne casse pas le tap").toMatch(/try \{[\s\S]*\} catch/);
  });

  it("③ l'onglet marqué est celui qu'on vient de taper, avant l'adresse", () => {
    expect(CODE).toMatch(/const jetzt = gewaehlt \|\|/);
  });

  it("④ UNE SEULE région aria-live est rendue, et son mot change", () => {
    // Les deux formes sont écrites en entier (et non par une variable) pour que le
    // banc de 01-B12 retrouve son texte littéral : voir le commentaire du module.
    expect(CODE, "un ternaire : l'une OU l'autre, jamais les deux").toMatch(
      /\{gewaehlt\s*\?\s*<p role="status" aria-live="polite"[^>]*>\{tt\("Wird geöffnet …"\)\}<\/p>\s*:\s*<p role="status" aria-live="polite"[^>]*>\{tt\("Wird geladen …"\)\}<\/p>\}/,
    );
    const vivantes = (CODE.match(/aria-live=/g) || []).length;
    expect(vivantes, "deux formes dans le texte, mais une seule rendue").toBe(2);
    expect(CODE, "et rien d'autre ne parle en aria-live dans la coque").not.toMatch(/aria-live="assertive"/);
  });

  it("④bis le fait de 01-B12 est intact : son texte littéral est toujours là", () => {
    // src/__tests__/k3/ma-start-rest.test.js ③ cite cette forme exacte. Je n'ai
    // touché à aucune de ses assertions : c'est mon code qui s'y plie.
    const nav = CODE.indexOf("</nav>");
    expect(nav).toBeGreaterThan(0);
    expect(CODE.slice(nav)).toMatch(/role="status"[^>]*>\{tt\("Wird geladen …"\)\}/);
  });

  it("⑤ l'App arrive toujours : l'effet qui passe la main est intact", () => {
    expect(CODE, "ladeApp pose voll, en succès comme en échec").toMatch(
      /ladeApp\(\)\.then\(\(\) => \{ if \(!aus\) setVoll\(true\); \}, \(\) => \{ if \(!aus\) setVoll\(true\); \}\)/,
    );
    expect(CODE, "et la coque rend l'App dès que voll").toMatch(/if \(voll\) return <App \{\.\.\.props\} \/>;/);
  });

  it("⑥ les deux mots sont allemands et passent par tt()", () => {
    expect(CODE).toMatch(/\{tt\("Wird geöffnet …"\)\}/);
    expect(CODE).toMatch(/\{tt\("Wird geladen …"\)\}/);
    expect(CODE, "aucun texte nu dans la ligne d'état").not.toMatch(/>Wird (geladen|geöffnet)/);
  });

  it("⑦ témoin : `setVoll(true)` ne subsiste QUE dans l'effet, nulle part ailleurs", () => {
    const stellen = (CODE.match(/setVoll\(true\)/g) || []).length;
    expect(stellen, "les deux appels de l'effet (succès, échec), et rien d'autre").toBe(2);
    const effet = CODE.slice(CODE.indexOf("useEffect(() => {"), CODE.indexOf("}, [schale]);"));
    expect((effet.match(/setVoll\(true\)/g) || []).length, "les deux sont dans l'effet").toBe(2);
  });
});
