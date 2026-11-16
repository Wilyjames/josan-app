// ============================================================
//  LE TEXTE BARRÉ D'UN PDF EST RETIRÉ, CARACTÈRE PAR CARACTÈRE.
//
//  Une Berichtigung de Betra réécrit la Betra : l'ancien est barré, le
//  nouveau est à côté. Ce banc tient, sur une liste d'opérateurs inventée
//  (la forme de pdf.js `getOperatorList()`) :
//    · la place de chaque caractère (corps, largeur, espacement, matrices) ;
//    · un trait à mi-hauteur BARRE, un trait sous la ligne SOULIGNE ;
//    · un filet de tableau, plus long que son texte, ne barre rien ;
//    · une croix (deux obliques) annule le bloc qu'elle couvre ;
//    · le texte barré disparaît comme s'il n'avait pas de largeur, et son
//      remplaçant se colle à ce qui précédait s'il y était collé ;
//    · un morceau qui ne se retrouve pas glyphe à glyphe n'est pas touché ;
//    · la Berichtigung ainsi nettoyée se lit comme une Betra.
// ============================================================
import { describe, it, expect } from "vitest";
import { gestricheneBereiche, gestricheneMarkieren, glyphenUndStriche, ohneGestrichenes, teileBereinigen } from "../pdfStriche.js";
import { zeilenBilden } from "../siplaLesen.js";
import { betraAusText } from "../betraLesen.js";
import { HINWEIS_TEXT } from "../hinweisText.js";

const OPS = { save: 1, restore: 2, transform: 3, beginText: 4, setFont: 5, setTextMatrix: 6, showText: 7, constructPath: 8, fill: 9, eoFill: 10, stroke: 11, endPath: 12,
  paintFormXObjectBegin: 13, paintFormXObjectEnd: 14, setCharSpacing: 15, endText: 16, moveText: 17 };
/** Une liste d'opérateurs, faite de [nom, ...arguments]. */
const ol = (...ops) => ({ fnArray: ops.map((o) => OPS[o[0]]), argsArray: ops.map((o) => o.slice(1)) });
/** Un texte : chaque caractère fait 500/1000 du corps (corps 10 → 5 points). */
const glyphen = (s) => [[...s].map((c) => ({ unicode: c, width: 500, isSpace: c === " " }))];
const text = (x, y, s, groesse = 10) => [["beginText"], ["setFont", "f1", groesse], ["setTextMatrix", [1, 0, 0, 1, x, y]], ["showText", ...glyphen(s)], ["endText"]];
/** Un rectangle fin rempli (le trait de Word) ; `dy` au-dessus de la ligne de base. */
const trait = (x0, x1, y, op = "eoFill") => [["constructPath", OPS[op], [[0, x0, y, 1, x1, y, 1, x1, y + 0.8, 1, x0, y + 0.8, 4]], [x0, y, x1, y + 0.8]]];
const oblique = (x0, y0, x1, y1) => [["constructPath", OPS.stroke, [[0, x0, y0, 1, x1, y1]], [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]]];
const lire = (...ops) => { const r = glyphenUndStriche(ol(...ops), OPS); const m = gestricheneMarkieren(r.glyphen, r.striche, r.diagonalen); return { ...r, ...m }; };
const zeile = (teile) => zeilenBilden(teile.map((t) => ({ ...t, ym: t.y + 3 }))).map((z) => z.text);

describe("la place des caractères", () => {
  it("corps × largeur du glyphe, à partir de la matrice de texte", () => {
    const { glyphen: g } = lire(...text(100, 500, "ab c"));
    expect(g.map((x) => [x.c, x.x0, x.x1, x.y, x.groesse])).toEqual([["a", 100, 105, 500, 10], ["b", 105, 110, 500, 10], [" ", 110, 115, 500, 10], ["c", 115, 120, 500, 10]]);
  });
  it("l'espacement des caractères et le crénage (nombres dans showText) déplacent la suite", () => {
    const { glyphen: g } = lire(["beginText"], ["setFont", "f1", 10], ["setCharSpacing", 1], ["setTextMatrix", [1, 0, 0, 1, 0, 0]],
      ["showText", [{ unicode: "a", width: 500 }, -200, { unicode: "b", width: 500 }]]);
    expect(g.map((x) => [x.c, x.x0, x.x1])).toEqual([["a", 0, 5], ["b", 8, 13]]);      // 5 + 1 (espacement) + 2 (crénage −200)
  });
  it("un formulaire incorporé porte son repère, jusqu'à sa fin", () => {
    const { glyphen: g } = lire(["paintFormXObjectBegin", [2, 0, 0, 2, 10, 20], [0, 0, 100, 100]], ...text(5, 5, "a", 5), ["paintFormXObjectEnd"], ...text(5, 5, "b", 5));
    expect(g.map((x) => [x.c, x.x0, x.x1, x.y, x.groesse])).toEqual([["a", 20, 25, 30, 10], ["b", 5, 7.5, 5, 5]]);
  });
  it("un texte incliné reste hors lecture ; une liste vide ne casse rien", () => {
    expect(lire(["beginText"], ["setFont", "f1", 10], ["setTextMatrix", [0, 1, -1, 0, 50, 50]], ["showText", ...glyphen("x")]).glyphen).toEqual([]);
    expect(glyphenUndStriche(null, OPS)).toEqual({ glyphen: [], striche: [], diagonalen: [] });
  });
});

describe("barré, souligné, filet de tableau", () => {
  it("le trait à mi-hauteur barre les caractères dont il couvre le milieu", () => {
    const r = lire(...text(100, 500, "alt neu"), ...trait(100, 115, 503.3));
    expect(r.gestrichen).toBe(3);
    expect(r.glyphen.filter((g) => g.gestrichen).map((g) => g.c).join("")).toBe("alt");
  });
  it("le trait sous la ligne de base souligne : rien n'est barré", () => {
    expect(lire(...text(100, 500, "alt neu"), ...trait(100, 135, 498.2)).gestrichen).toBe(0);
  });
  it("un filet de tableau à la même hauteur, bien plus long que le texte, ne barre rien", () => {
    expect(lire(...text(100, 500, "alt neu"), ...trait(0, 600, 503.3, "stroke")).gestrichen).toBe(0);
  });
  it("un chemin de découpe (endPath) n'est pas un trait", () => {
    expect(lire(...text(100, 500, "alt"), ...trait(100, 115, 503.3, "endPath")).striche).toEqual([]);
  });
});

describe("la croix qui annule un bloc", () => {
  const bloc = [...text(100, 300, "weg"), ...text(100, 260, "auch"), ...text(100, 100, "bleibt")];
  it("deux obliques de pentes opposées sur le même bloc : tout ce qu'il contient est barré", () => {
    const r = lire(...bloc, ...oblique(50, 240, 400, 330), ...oblique(50, 330, 400, 240));
    expect(r.glyphen.filter((g) => g.gestrichen).map((g) => g.c).join("")).toBe("wegauch");
    expect(r.einzelneDiagonalen).toBe(0);
  });
  it("une oblique seule ne barre rien et se compte", () => {
    const r = lire(...bloc, ...oblique(50, 240, 400, 330));
    expect(r.gestrichen).toBe(0);
    expect(r.einzelneDiagonalen).toBe(1);
  });
});

describe("le texte sans son passage barré", () => {
  it("l'ancienne valeur précédée d'un blanc : la nouvelle la remplace, le blanc reste", () => {
    // « bis zum 08.03.2026 » + « 09.03.2026 » ; le trait couvre « 08.03.2026 ».
    const r = lire(...text(100, 500, "bis zum 08.03.2026"), ...text(195, 500, "09.03.2026"), ...trait(140, 190, 503.3));
    const b = teileBereinigen([{ text: "bis zum 08.03.2026", x0: 100, x1: 190, y: 500 }, { text: "09.03.2026", x0: 195, x1: 245, y: 500 }], r.glyphen);
    expect(b).toMatchObject({ entfernt: 10, unsicher: 0, stellen: 1 });
    expect(b.teile.map((t) => [t.text, t.x0, t.x1])).toEqual([["bis zum", 100, 135], ["09.03.2026", 145, 195]]);
    expect(zeile(b.teile)).toEqual(["bis zum 09.03.2026"]);
  });
  it("l'ancienne valeur collée à ce qui précède : la nouvelle s'y colle aussi (« 21.02. » + « 2026 »)", () => {
    const r = lire(...text(100, 500, "am 21.02.2025"), ...text(170, 500, "2026"), ...text(195, 500, "(Sa)"), ...trait(145, 165, 503.3));
    const b = teileBereinigen([{ text: "am 21.02.2025", x0: 100, x1: 165, y: 500 }, { text: "2026", x0: 170, x1: 190, y: 500 }, { text: "(Sa)", x0: 195, x1: 215, y: 500 }], r.glyphen);
    expect(gestricheneBereiche(r.glyphen)).toEqual([expect.objectContaining({ x0: 145, x1: 170 })]);
    expect(zeile(b.teile)).toEqual(["am 21.02.2026 (Sa)"]);
  });
  it("un morceau entièrement barré disparaît ; une autre ligne ne bouge pas", () => {
    const r = lire(...text(100, 500, "alt"), ...text(100, 480, "bleibt"), ...trait(100, 115, 503.3));
    const b = teileBereinigen([{ text: "alt", x0: 100, x1: 115, y: 500 }, { text: "bleibt", x0: 100, x1: 130, y: 480 }], r.glyphen);
    expect(b.teile).toEqual([{ text: "bleibt", x0: 100, x1: 130, y: 480 }]);
  });
  it("sans trait : le morceau revient tel quel", () => {
    const r = lire(...text(100, 500, "alt neu"));
    expect(ohneGestrichenes({ text: "alt neu", x0: 100, x1: 135, y: 500 }, r.glyphen)).toEqual({ text: "alt neu", entfernt: 0, unsicher: false, roheEnde: 135 });
  });
  it("un morceau dont les caractères ne se retrouvent pas glyphe à glyphe n'est PAS touché", () => {
    const r = lire(...text(100, 500, "alt neu"), ...trait(100, 115, 503.3));
    expect(ohneGestrichenes({ text: "alt nie", x0: 100, x1: 135, y: 500 }, r.glyphen)).toMatchObject({ text: "alt nie", entfernt: 0, unsicher: true });
    expect(teileBereinigen([{ text: "alt nie", x0: 100, x1: 135, y: 500 }], r.glyphen)).toMatchObject({ unsicher: 1, entfernt: 0 });
  });
});

describe("la Berichtigung nettoyée se lit comme une Betra", () => {
  const TEXT = ["Berichtigung 1 Betra Nr. F 000001-00", "Betriebs- und Bauanweisung für Schwellenwechsel im Bahnhof Musterstadt, Gleis 2", "In Kraft ab 16.02.2026, 20:00 Uhr", "Außer Kraft ab", "09.03.2026, 16:00 Uhr",
    "2 Arbeitszeit, Gleissperrung, Ausschalten der Oberleitung", "2.1 Arbeitszeit", "vom 16.02.2026, 20:00 Uhr bis zum 09.03.2026, 16:00 Uhr",
    "2.2 Dauer der Gleissperrungen / gesperrte Gleise / Weichen", "2.2.1 Bahnhof Musterstadt, Gleis 2", "- am 21.02.2026 (Sa) und am 22.02.2026 (So),", "jeweils von 01:10 Uhr bis 05:40 Uhr",
    "3 Geschwindigkeitsbeschränkungen", "3.1.1 Langsamfahrstellen", "seit 17.02.2026, 04:00 Uhr bis 08.03.2026, 06:00 Uhr:", "von km 7,100 bis km 7,600 500 m 40 km/h"];
  it("le PDF a livré ses traits : tout est lu, la valeur écrite seule sous « Außer Kraft ab » comprise", () => {
    const r = betraAusText(TEXT, { gestrichen: { entfernt: 42, stellen: 5, unsicher: 0 } });
    expect(r.betra).toMatchObject({ nummer: "F 000001-00", berichtigung: 1, gueltigVon: "2026-02-16", gueltigVonZeit: "20:00", gueltigBis: "2026-03-09", gueltigBisZeit: "16:00" });
    expect(r.betra.arbeitszeit).toEqual({ vonDatum: "2026-02-16", vonZeit: "20:00", bisDatum: "2026-03-09", bisZeit: "16:00" });
    expect(r.betra.sperrungen.map((s) => [s.vonDatum, s.vonZeit, s.bisZeit])).toEqual([["2026-02-21", "01:10", "05:40"], ["2026-02-22", "01:10", "05:40"]]);
    expect(r.betra.langsamfahrstellen).toEqual([expect.objectContaining({ kmVon: 7.1, kmBis: 7.6, vKmh: 40, vonDatum: "2026-02-17", vonZeit: "04:00", bisDatum: "2026-03-08", bisZeit: "06:00" })]);
    const codes = r.hinweise.map((h) => h.code);
    expect(codes).toContain("betra_berichtigung_gelesen");
    expect(codes).not.toContain("betra_berichtigung");
    expect(r.hinweise.find((h) => h.code === "betra_berichtigung_gelesen")).toMatchObject({ nr: 1, entfernt: 42, stellen: 5 });
  });
  it("sans trait trouvé, ou avec un passage incertain : seul le numéro, comme avant", () => {
    for (const gestrichen of [null, { entfernt: 0, stellen: 0, unsicher: 0 }, { entfernt: 42, stellen: 5, unsicher: 1 }]) {
      const r = betraAusText(TEXT, { gestrichen });
      expect(r.betra.sperrungen).toEqual([]);
      expect(r.betra.gueltigVon).toBeNull();
      expect(r.hinweise.map((h) => h.code)).toContain("betra_berichtigung");
      expect(r.hinweise.map((h) => h.code).includes("betra_streichung_unsicher")).toBe(Boolean(gestrichen && gestrichen.unsicher));
    }
  });
  it("les deux phrases neuves existent et se lisent", () => {
    expect(HINWEIS_TEXT.betra_berichtigung_gelesen({ nr: 1, stellen: 5 })).toBe("Das Dokument ist die Berichtigung 1 der Betra: der durchgestrichene Text (5 Stellen) wurde nicht übernommen, gelesen sind die berichtigten Angaben. Bitte Geltung, Arbeitszeit und Sperrzeiten mit dem Dokument vergleichen.");
    expect(HINWEIS_TEXT.betra_streichung_unsicher).toMatch(/nur die Nummer/);
  });
});
