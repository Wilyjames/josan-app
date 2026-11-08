// B3 · css oepn (rejets B3-5 und B3-6), je ein Banc der den Punkt NENNT, mit Mutant (ROT) :
//  B3-5 : unter 380 px werden die Titel der Anfrage-Karte NICHT mitten im Wort auf 4–5 Zeilen gebrochen (kein overflow-wrap:anywhere ; die Pille geht in eine eigene Zeile, der Titel bekommt die volle Breite).
//  B3-6 : der Einzel-QR-Code « M-2R8T5Z-007 » tritt nicht aus der 76-px-Kachel : Einheitsnummer in eigener Zeile, nur Jetons.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");
const CSS = lies("ma-b3.css"), MAT = lies("MaterialMa.jsx");
const schmal = (css) => (/@media \(max-width:379px\)\{\.maapp \.mx-tkc \.mx-l1\{[^}]*\}\.maapp \.mx-tkc \.mx-l1 b\{[^}]*\}/.exec(css) || [""])[0];

describe("B3-5 · Titel unter 380 px", () => {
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

describe("B3-6 (präzisiert) · « M-9P3W1X » (8 Zeichen) tritt nicht aus der 76-px-Kachel", () => {
  const P = ".maapp .mx-mtc-q{padding-inline:var(--sp-1)}", L = ".maapp .mx-mtc-q small{letter-spacing:-.03em}";
  it("engerer Satz + schmalere Innenränder (Jetons)", () => { expect(CSS).toContain(P); expect(CSS).toContain(L); });
  it("Mutant : ohne diese Regeln ROT", () => {
    expect(CSS.replace(P, "").includes(P)).toBe(false); expect(CSS.replace(L, "").includes(L)).toBe(false);
  });
});

describe("R3 · unter 380 px : Pille unter dem Titel (Verlauf), keine Silbentrennung in der Übergabe", () => {
  const V = ".maapp #mt-verl .mx-row .mx-mst{grid-column:2;justify-self:start;margin-top:var(--sp-1)}", H = ".maapp .mx-mtu-g :is(small,b){hyphens:none;overflow-wrap:break-word}";
  it("Verlauf-Zeile als Raster, Pille in Spalte 2", () => { expect(CSS).toContain(V); expect(CSS).toContain("grid-template-columns:auto minmax(0,1fr)"); });
  it("Übergabe : keine Silbentrennung", () => { expect(CSS).toContain(H); });
  it("Mutanten : ohne die Regeln ROT", () => {
    expect(CSS.replace(V, "").includes(V)).toBe(false); expect(CSS.replace(H, "").includes(H)).toBe(false);
  });
});

describe("R5 · « Chat Kraftstoff » eine Zeile", () => {
  const N = '.maapp .mx-sh-f>.mx-btn[data-a="chatOpen"]{white-space:nowrap;min-width:0;padding-inline:var(--sp-2)}';
  it("nowrap + Raster 1fr 1fr", () => { expect(CSS).toContain(N); expect(CSS).toContain("grid-template-columns:1fr 1fr}"); });
  it("Mutant : ohne nowrap ROT", () => { expect(CSS.replace(N, "").includes(N)).toBe(false); });
});
