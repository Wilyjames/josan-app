// ============================================================
//  r35 B3 (27.10.2026, Écran-Tester) — GeduldigesFeld :
//   (a) Escape verwarf eine Eingabe STILL : der alte Wert kam zurück, ohne
//       ein Wort. Jetzt : der alte Wert kommt zurück UND der Champ sagt es.
//   (b) Ein Wert, der auf einmal gesetzt wird (Einfügen, Autofill des
//       Browsers, per Programm) zählte erst nach echtem Tippen + Verlassen ;
//       ohne Fokus (Autofill) nie. Jetzt : sofort beurteilt und geschrieben,
//       wie die Wahl aus der Liste — die Tür urteilt unverändert.
//  Gespielt wird DIESELBE Mechanik wie am Schirm (lib/geduldigesFeld.js),
//  und der Schirm ist geprüft, dass er sie anschließt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { feldStart, feldSchritt, istEinsetzen, ESCAPE_HINWEIS } from "../geduldigesFeld.js";

const porte = (t) => (/^[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+$/.test(t) ? "" : "Name unbekannt");
const opt = { pruefen: porte };
const FELD = readFileSync(new URL("../../components/GeduldigesFeld.jsx", import.meta.url), "utf8");

describe("r35 B3 · Escape verwirft sichtbar", () => {
  it("der alte Wert kommt zurück, und der Champ sagt es (einmal)", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.text).toBe("Alzey Nord");
    expect(z.schreibungen).toEqual([]);
    expect(z.urteile).toBe(0);
    expect(z.hinweis).toBe(ESCAPE_HINWEIS);
    expect(z.meldungen).toEqual([{ art: "verworfen", text: "Fatim" }]);
  });

  it("nichts zu verwerfen : nichts zu sagen ; neues Tippen löscht den Hinweis", () => {
    let z = feldSchritt(feldStart("Alzey Nord"), { art: "escape" }, opt);
    expect(z.hinweis).toBe("");
    expect(z.meldungen).toEqual([]);
    z = feldSchritt(feldSchritt(z, { art: "tippen", text: "X" }, opt), { art: "escape" }, opt);
    expect(z.hinweis).toBe(ESCAPE_HINWEIS);
    z = feldSchritt(z, { art: "tippen", text: "Y" }, opt);
    expect(z.hinweis).toBe("");
  });

  it("der Schirm zeigt den Hinweis (role=status), solange kein Refus spricht", () => {
    expect(FELD).toMatch(/zustand\.hinweis && <span className="gf-hinweis" role="status"/);
    expect(FELD).toMatch(/tt\(zustand\.hinweis\)/);
  });
});

describe("r35 B3 · ein auf einmal gesetzter Wert zählt", () => {
  it("Einfügen / Autofill : sofort beurteilt und geschrieben, ohne Verlassen", () => {
    const z = feldSchritt(feldStart(""), { art: "einsetzen", text: "Fabian Mustermann" }, opt);
    expect(z.urteile).toBe(1);
    expect(z.schreibungen).toEqual(["Fabian Mustermann"]);
    // Verlassen danach schreibt nicht ein zweites Mal.
    expect(feldSchritt(z, { art: "verlassen" }, opt).schreibungen).toEqual(["Fabian Mustermann"]);
  });

  it("die Tür urteilt unverändert : ein Refus schreibt nichts, der Text bleibt, der Motiv steht", () => {
    const z = feldSchritt(feldStart("Alt Wert"), { art: "einsetzen", text: "fabian" }, opt);
    expect(z.schreibungen).toEqual([]);
    expect(z.text).toBe("fabian");
    expect(z.refus).toBe("Name unbekannt");
  });

  it("derselbe Wert wie im Magasin : kein Urteil, keine Schreibung", () => {
    const z = feldSchritt(feldStart("Fabian Mustermann"), { art: "einsetzen", text: "Fabian Mustermann" }, opt);
    expect(z.urteile).toBe(0);
    expect(z.schreibungen).toEqual([]);
  });

  it("Tippen bleibt geduldig (kein Urteil pro Buchstabe)", () => {
    let z = feldStart("");
    for (const t of ["F", "Fa", "Fab"]) z = feldSchritt(z, { art: "tippen", text: t }, opt);
    expect(z.urteile).toBe(0);
  });

  it("was als « auf einmal » gilt : ohne Fokus immer ; mit Fokus Einfügen, Ablegen, Ersetzen, ohne Typ", () => {
    expect(istEinsetzen("insertText", false)).toBe(true);        // Autofill ohne Fokus
    expect(istEinsetzen(undefined, true)).toBe(true);            // per Programm (Event ohne inputType)
    expect(istEinsetzen("insertFromPaste", true)).toBe(true);
    expect(istEinsetzen("insertFromDrop", true)).toBe(true);
    expect(istEinsetzen("insertReplacementText", true)).toBe(true);
    expect(istEinsetzen("insertText", true)).toBe(false);
    expect(istEinsetzen("deleteContentBackward", true)).toBe(false);
    expect(istEinsetzen("insertCompositionText", true)).toBe(false);
  });

  it("der Schirm schließt es an : onChange wählt « einsetzen » nach inputType und Fokus", () => {
    expect(FELD).toMatch(/istEinsetzen\(t, hatFokus\.current\) \? "einsetzen" : "tippen"/);
  });
});
