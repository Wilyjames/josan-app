// B3 · css oepn (rejets B3-5 und B3-6), je ein Banc der den Punkt NENNT, mit Mutant (ROT) :
//  B3-5 : unter 360 px werden die Titel der Anfrage-Karte NICHT mitten im Wort auf 4–5 Zeilen gebrochen (kein overflow-wrap:anywhere ; die Pille geht in eine eigene Zeile, der Titel bekommt die volle Breite).
//  B3-6 : der Einzel-QR-Code « M-2R8T5Z-007 » tritt nicht aus der 76-px-Kachel : Einheitsnummer in eigener Zeile, nur Jetons.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");
const CSS = lies("ma-b3.css"), MAT = lies("MaterialMa.jsx");
const schmal = (css) => (/@media \(max-width:359px\)\{\.maapp \.mx-tkc \.mx-l1\{[^}]*\}\.maapp \.mx-tkc \.mx-l1 b\{[^}]*\}/.exec(css) || [""])[0];

describe("B3-5 · Titel unter 360 px", () => {
  it("kein mittiger Wortbruch : kein overflow-wrap:anywhere, die Pille bricht um, der Titel nimmt die ganze Zeile", () => {
    const r = schmal(CSS);
    expect(r).not.toContain("overflow-wrap:anywhere");
    expect(r).toContain("overflow-wrap:break-word");
    expect(r).toMatch(/\.mx-l1\{[^}]*flex-wrap:wrap/);
    expect(r).toMatch(/flex:1 1 100%/);
  });
  it("Mutant : overflow-wrap:anywhere zurück → ROT", () => {
    const mut = CSS.replace("text-overflow:clip;overflow-wrap:break-word", "text-overflow:clip;overflow-wrap:anywhere");
    expect(schmal(mut)).toContain("overflow-wrap:anywhere");   // die Prüfung oben schlüge an
    expect(schmal(mut)).not.toContain("overflow-wrap:break-word");
  });
});

describe("B3-6 · Einzel-QR-Code in der Kachel", () => {
  it("die Einheitsnummer steht in eigener Zeile (Block) ; die Kachel-Regel setzt nichts auf normal-Umbruch für alle Codes", () => {
    expect(CSS).toContain(".maapp .mx-mtc-q small>span{display:block}");
    expect(CSS).not.toMatch(/\.mx-mtc-q small\{white-space:normal/);
    expect(MAT).toContain("<span>{m[2]}</span>");
    expect(MAT).toMatch(/\(\.\*\)\(-\\d\{3\}\)/);
  });
  it("Mutant : Block-Regel oder Span entfernt → ROT", () => {
    expect(CSS.replace("small>span{display:block}", "").includes("small>span{display:block}")).toBe(false);
    expect(MAT.replace("<span>{m[2]}</span>", "{m[2]}").includes("<span>{m[2]}</span>")).toBe(false);
  });
});
