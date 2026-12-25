/**
 * R35 · 3.5 · 27.10.2026 — TABLETT AUF DER BAUSTELLE (src/styles/tablet.js).
 *
 * Was dieser Banc hält :
 *  ① die Regeln hängen am css der App (styles.js) — sonst wirken sie nicht ;
 *  ② ALLES steht in EINER Media-Query 768–1180 px : am Desktop kein Pixel
 *     anders (gemessen : Vorher/Nachher 1920 und 1366, Pixel-Diff 0) ;
 *  ③ keine Schrift- oder globale Größenänderung (Lehre aus 3.2) ;
 *  ④ die fünf Schirme bekommen 44 px (var(--tap)) ;
 *  ⑤ die Satz-Matrix (table.loehne) scrollt in ihrem Kasten, Kopf und erste
 *     Spalte fixiert ;
 *  ⑥ styles.js bleibt zeilenneutral : der Anschluss sitzt auf Zeile 6 und
 *     auf der letzten Zeile.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { css } from "../styles.js";
import { TABLET_CSS, TABLET_MEDIA, TABLET_SCHIRME } from "../styles/tablet.js";
import { QUALITAET_CSS } from "../styles/qualitaet.js";
import { MOBIL_A_CSS } from "../styles/mobilA.js";   // rouges-1202

// EXT-11 · 28.10.2026 : `__dirname` n existe pas en module ES (ESLint no-undef) ; le dossier vient de import.meta.url.
const ICI = fileURLToPath(new URL(".", import.meta.url));

const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");

/** Der Inhalt der EINEN Media-Query, und was außerhalb steht. */
function zerlege(text) {
  const t = ohneKommentare(text).trim();
  const kopf = "@media " + TABLET_MEDIA + "{";
  if (!t.startsWith(kopf)) return { innen: "", aussen: t };
  let tiefe = 0, ende = -1;
  for (let i = kopf.length - 1; i < t.length; i++) {
    if (t[i] === "{") tiefe++;
    else if (t[i] === "}") { tiefe--; if (tiefe === 0) { ende = i; break; } }
  }
  return { innen: t.slice(kopf.length, ende), aussen: t.slice(ende + 1).trim() };
}

describe("R35 3.5 — Tablett : Touch-Ziele und Satz-Matrix", () => {
  // r363.6 (Auflage K1-PRÜFER-R7 6540393702 B1, Weg a) : hinter dem Tablet-Anhang
  // hängt seit r363.5 genau EIN weiterer Anhang, die Qualitäts-Regeln
  // (src/styles/qualitaet.js, K1-CSS-AUDIT) — sie müssen nach allem stehen, was
  // sie korrigieren. Der Tablet-Anhang bleibt unverändert und unmittelbar davor.
  it("① die Tablet-Regeln hängen am css der App", () => {
    expect(css.endsWith(TABLET_CSS + QUALITAET_CSS + MOBIL_A_CSS)).toBe(true);   // rouges-1202 : MOBIL-A (30.11) ferme la feuille, après eux
    expect(TABLET_CSS.length).toBeGreaterThan(200);
  });

  it("② nur Tablet-Breite : eine Media-Query 768–1180 px, nichts außerhalb", () => {
    expect(TABLET_MEDIA).toBe("screen and (min-width:768px) and (max-width:1180px)");
    const { innen, aussen } = zerlege(TABLET_CSS);
    expect(innen.length).toBeGreaterThan(200);
    expect(aussen).toBe("");
    expect(innen).not.toMatch(/@media/);
  });

  it("③ keine Schrift- und keine globale Größenänderung", () => {
    const { innen } = zerlege(TABLET_CSS);
    expect(innen).not.toMatch(/font|line-height|letter-spacing|zoom|--fs|--seite|text-size-adjust/i);
    // jede Regel ist gebunden : kein html, body, :root, * ohne Schirm davor
    for (const regel of innen.split("}").map((r) => r.trim()).filter(Boolean)) {
      const sel = regel.split("{")[0].trim();
      expect(sel, regel).not.toMatch(/^(html|body|:root|\*)(\s|,|$|\{)/);
      expect(sel, regel).toMatch(/\.(ckl|kvb|maapp|nbell|loehne|table-scroll|tbl-wrap)|df-volet/);
    }
  });

  it("④ die fünf Schirme bekommen 44 px (var(--tap))", () => {
    expect(Object.keys(TABLET_SCHIRME).sort())
      .toEqual(["checkliste", "durchfuehrung", "glocke", "kontrolle", "maPlan"]);
    const { innen } = zerlege(TABLET_CSS);
    for (const sel of Object.values(TABLET_SCHIRME).flat()) expect(innen).toContain(sel);
    expect(innen).toMatch(/\{min-height:var\(--tap\);min-width:var\(--tap\)\}/);
    expect(innen).toMatch(/\.nbell-wrap > \.nbell\{width:var\(--tap\);height:var\(--tap\)\}/);
    expect(innen).toMatch(/label:has\(> input\[type=checkbox\]/);
    // --tap ist im Theme 44 px
    expect(css).toMatch(/--tap:44px/);
  });

  it("④b die Social-Links im Profil (a.soc) sind Ziele (EXT-11, 28.10.2026 : 39 px gemessen)", () => {
    const { innen } = zerlege(TABLET_CSS);
    const ziele = innen.match(/:is\(([^)]*\))*[^)]*\) :is\(([^{]*)\)\{min-height:var\(--tap\);min-width:var\(--tap\)\}/);
    expect(ziele, "Ziel-Regel").not.toBeNull();
    expect(ziele[0]).toMatch(/[(,]a\.soc[),]/);
  });

  it("⑤ die Satz-Matrix scrollt im Kasten, Kopf und erste Spalte fixiert", () => {
    const { innen } = zerlege(TABLET_CSS);
    expect(innen).toMatch(/:is\(\.table-scroll,\.tbl-wrap\):has\(> table\.loehne\)\{max-width:100%;overflow:auto;max-height:min\(64vh,600px\)/);
    expect(innen).toMatch(/table\.loehne thead th\{position:sticky;top:0;z-index:3\}/);
    expect(innen).toMatch(/table\.loehne tr > :first-child\{position:sticky;left:0;z-index:2\}/);
    expect(innen).toMatch(/table\.loehne :is\(tbody,tfoot\) tr > :first-child\{background:var\(--card\)\}/);
    expect(innen).toMatch(/table\.loehne thead tr > :first-child\{z-index:4\}/);
  });

  it("⑥ styles.js zeilenneutral angeschlossen, keine Backticks im Template", () => {
    const quelle = readFileSync(join(ICI, "..", "styles.js"), "utf8").split("\n");
    expect(quelle[5]).toMatch(/^import \{ C, FONT_STACK, FONT_MONO, FS_SKALA, SEITE_SKALA, SEITE_VERLAUF \} from "\.\/styles\/tokens\.js"; import \{ TABLET_CSS \} from "\.\/styles\/tablet\.js"; import \{ QUALITAET_CSS \} from "\.\/styles\/qualitaet\.js";$/);
    // rouges-1202 : MOBIL-A (30.11, f0c191eabd) ferme le gabarit après TABLET + QUALITAET, son import est la dernière ligne
    const zeilenVoll = quelle.filter((z) => z.trim());
    expect(zeilenVoll.at(-1)).toBe('import { MOBIL_A_CSS } from "./styles/mobilA.js";');
    expect(zeilenVoll.at(-2).startsWith("`+TABLET_CSS+QUALITAET_CSS+MOBIL_A_CSS;")).toBe(true);
    expect(TABLET_CSS).not.toContain("`");
    // der Qualitäts-Anhang wird genauso bewacht : kein Backtick, und er besteht aus
    // Regeln und Kommentarblöcken (kein JS, kein zweiter Anhang dahinter).
    expect(QUALITAET_CSS).not.toContain("`");
    expect(QUALITAET_CSS.trim().startsWith("/*")).toBe(true);
  });
});
