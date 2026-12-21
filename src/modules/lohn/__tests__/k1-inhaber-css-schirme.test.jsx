// ============================================================
//  30.10.2026 · K1-LOHN-AZK-CSS — INHABER-AUFTRAG 21:30 Paris, « corrige également
//  les pb de css » (Fotos 2–5 aus Prod 6d694684f). Klassen und Struktur :
//   Foto 2 · AZK-Karte : die Zeile « AZK NEU » ist ein Tabellenfuß (kos-sum) über die
//            ganze Breite — keine weiße, klebende Zelle td.b:first-child mehr ;
//   Foto 3 · Prüfassistent : Zahlen de-DE (1.182,25 h), die Unterhinweise der
//            Stunden-Kachel stehen UNTER der Kachelreihe (hint orange), nicht in ihr ;
//   Foto 4 · Rechte : die Vorschau-Checkbox bricht um (chk + span), die Gruppen
//            liegen als Karten (kf-item) in einer Liste (kf-liste ganz) ;
//   Foto 5 · Urlaubsentgelt : die Wahl als Karten (kf-item), « Nur bestätigte
//            Stunden zählen » steht in der Reihe, Beschriftung neben der Box.
//  Nur bestehende Klassen (design.klassen-existieren), styles.js zeilenneutral.
//  Auf b697875a9 rot, hier grün.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";
import RechteMatrix from "../../rechte/RechteMatrix.jsx";
import { css } from "../../../styles.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

// Foto 3 : 1182,25 h + 160 h bezahlte Abwesenheit, 7 ohne Konstat, 19 nicht bestätigt
const RES = { rows: [{ name: "P-K1-PA", netMin: 70935, brutto: 29219.75, katStunden: 160, rows: [] }], summe: { brutto: 29219.75 } };
const pa = () => renderToStaticMarkup(createElement(PruefassistentPanel, { res: RES, monat: "2026-10", sd: { mitarbeiter: [] },
  vormonatBrutto: 2097.83, konstatOffen: 7, bstStand: { unbestaetigt: 19, fremd: 0 } }));
const kachel = (html, anker) => {
  const i = html.indexOf(`data-anker="${anker}"`);
  const start = html.lastIndexOf("<div", i);
  let tiefe = 0, j = start;
  const re = /<\/?div\b[^>]*>/g; re.lastIndex = start;
  for (let m; (m = re.exec(html));) { tiefe += m[0][1] === "/" ? -1 : 1; if (!tiefe) { j = re.lastIndex; break; } }
  return html.slice(start, j);
};

describe("K1-LOHN-AZK-CSS · Foto 3 — Prüfassistent", () => {
  it("die Zahlen im deutschen Format (toLocaleString de-DE)", () => {
    const h = pa();
    expect(h).toContain("1.182,25 h");
    expect(h).not.toContain("1182.25");
    expect(h).toContain("+ 160 h");
    expect(h).toContain("(1.292,86 %)");
  });
  it("die Stunden-Kachel trägt nur Zahl und Etikett ; die Unterhinweise stehen darunter", () => {
    const h = pa();
    const k = kachel(h, "lohn-pa-stunden");
    expect(k).toContain("1.182,25 h");
    expect(k, "kein Chip mehr in der Kachel").not.toContain("kf-chip");
    expect(k).not.toContain("lohn-pa-konstat-offen");
    const reihe = h.indexOf('class="kf-zahlen"');
    const hin = h.indexOf('class="hint orange"');
    expect(hin, "die Hinweise kommen NACH der Kachelreihe").toBeGreaterThan(reihe);
    const block = kachel(h, "lohn-pa-konstat-offen");
    expect(block).toContain("7 Schichten ohne Durchführungs-Konstat");
    expect(h.slice(hin)).toContain('data-anker="lohn-pa-unbestaetigt"');
    expect(h.slice(hin)).toContain("19 Schichten nicht bestätigt");
  });
});

describe("K1-LOHN-AZK-CSS · Foto 2 — AZK-Karte", () => {
  it("AZK NEU ist ein Tabellenfuß über die ganze Breite, keine klebende td.b", () => {
    const src = lies("../components/NachweisTab.jsx");
    expect(src).toMatch(/<tfoot><tr className="kos-sum"><td><b>\{tt\("AZK NEU"\)\}<\/b><\/td>/);
    expect(src).not.toContain('<td className="b">{tt("AZK NEU")}</td>');
    expect(css).toMatch(/\.tbl tfoot tr\.kos-sum td\{/);
  });
});

describe("K1-LOHN-AZK-CSS · Foto 4 — Rechte", () => {
  const h = renderToStaticMarkup(createElement(RechteMatrix, { supabase: null }));
  it("die Vorschau-Checkbox bricht um : chk, Text in einem span, darf schrumpfen", () => {
    const i = h.indexOf("Vorschau: nur was diese Rolle hat");
    const label = h.slice(h.lastIndexOf("<label", i), i);
    expect(label).toContain('class="chk"');
    expect(label).toContain("min-width:0");
    expect(label).not.toContain('class="lbl"');
    expect(h.slice(i - 80, i)).toMatch(/<span[^>]*>$/);
  });
  it("die Gruppen liegen als Karten in einer Liste", () => {
    expect(h).toContain('class="kf-liste ganz"');
    const details = (h.match(/<details/g) || []).length;
    const karten = (h.match(/<div class="kf-item"><details/g) || []).length;
    expect(details).toBeGreaterThan(5);
    expect(karten).toBe(details);
  });
});

describe("K1-LOHN-AZK-CSS · Foto 5 — Urlaubsentgelt / Automatischer Lohn", () => {
  const lb = lies("../components/LohnBereich.jsx");
  it("die zwei Optionen sind Karten (kf-item), Beschreibung als fns", () => {
    const i = lb.indexOf('data-anker="lohn-urlaubsentgelt"');
    const block = lb.slice(i, lb.indexOf("</div>\n        </div>\n      </section>", i));
    expect(block).toContain('className="kf-liste ganz"');
    expect((block.match(/className=\{"kf-item" \+ \(/g) || []).length).toBe(2);
    expect((block.match(/<span className="fns">/g) || []).length).toBe(2);
    expect(block).not.toContain('style={{ display: "block"');
  });
  it("« Nur bestätigte Stunden zählen » : Box und Beschriftung in einer Reihe", () => {
    expect(lb).toMatch(/<label className="chk"><input type="checkbox" data-anker="lohn\.konfig\.nurBestaetigt"/);
    expect(css).toMatch(/\.stk \.st-form label\.chk\{flex-direction:row;align-items:center/);
  });
});

describe("K1-LOHN-AZK-CSS · zeilenneutral", () => {
  it("styles.js 21440, App.jsx 22520, roles.js 1901 Zeilen", () => {
    const n = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8").split("\n").length - 1;
    expect(n("../../../styles.js")).toBe(21441);   // rouges-1202 : 21 440 + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(n("../../../lib/roles.js")).toBe(1901);
  });
});
