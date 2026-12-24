// FONCTIONS-1, 24.12.2026 : ein Klick von jedem fehlenden Kostenpunkt der Statistik bis in das genaue Feld.
import { describe, it, expect, vi } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import { feldZiel, zeileSelektor } from "../../lib/navigation/feldZiel1224.js";
import { wortZiel, zielListe, lnZielVon, lnAlarmZiel, eintragZiel } from "../../modules/statistik/kostenZiel1224.js";
import { kostenFuerSetzen, kostenFuerNehmen } from "../../modules/fuhrpark/kostenFuer1224.js";
import { zielNehmen } from "../../modules/suche/ziel.js";
import { fehltInKosten } from "../../modules/statistik/fehltInKosten1224.js";
import { personenOhneSatz, namenOhneSatz } from "../../modules/statistik/useFehltInKosten1224.js";
import { lohnOhneSatz } from "../../modules/statistik/firmenkosten.js";
import { KostenSaisieAnsicht } from "../../modules/statistik/components/KostenFehlenZeile.jsx";
import FehltInKosten from "../../modules/statistik/components/FehltInKosten.jsx";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
/** Ein kleines Dokument ohne Browser : der wirkliche Klick ist auf der Bank gespielt. */
function blatt() {
  const da = new Map(), hoert = new Map();
  const el = (id, m = {}) => ({ id, attr: {}, matches: () => true, closest: () => null, setAttribute(k, v) { this.attr[k] = v; }, removeAttribute(k) { delete this.attr[k]; }, scrollIntoView: vi.fn(), focus() { doc.activeElement = this; }, getBoundingClientRect: () => ({ top: 300, bottom: 340 }), ...m });
  const doc = { activeElement: null, defaultView: { innerHeight: 900 }, querySelector: (s) => da.get(s) || null, addEventListener: (a, f) => hoert.set(a, f), removeEventListener: (a) => hoert.delete(a) };
  return { doc, el, da, hoert };
}
describe("feldZiel", () => {
  it("wartet auf das Feld, macht <details> auf, setzt den Cursor, räumt auf", async () => {
    const b = blatt(), d = { open: false, parentElement: null }, p = feldZiel({ feld: "#a" }, { doc: b.doc, taktMs: 5 }); await warte(20);
    b.da.set("#a", b.el("a", { closest: () => d })); const f = await p;
    expect(f.id).toBe("a"); expect(b.doc.activeElement).toBe(f); expect(d.open).toBe(true); expect(f.scrollIntoView).toHaveBeenCalled(); expect(b.hoert.size).toBe(0);
  });
  it("drückt den Öffner genau einmal ; ein gesperrter wird nicht gedrückt", async () => {
    const b = blatt(), klick = vi.fn(() => setTimeout(() => b.da.set("#b", b.el("b")), 30)); b.da.set("#o", b.el("o", { click: klick }));
    expect((await feldZiel({ feld: "#b", oeffner: "#o" }, { doc: b.doc, taktMs: 5 })).id).toBe("b"); expect(klick).toHaveBeenCalledTimes(1);
    const c = blatt(), nie = vi.fn(); c.da.set("#o", c.el("o", { disabled: true, click: nie })); expect(await feldZiel({ feld: "#b", oeffner: "#o" }, { doc: c.doc, taktMs: 5, fristMs: 30 })).toBe(null); expect(nie).not.toHaveBeenCalled();
  });
  it("der Mensch tippt selbst : die Suche hört auf ; ein neues Ziel beendet das alte", async () => {
    const b = blatt(), p = feldZiel({ feld: "#c" }, { doc: b.doc, taktMs: 5 }); await warte(20); b.hoert.get("keydown")(); expect(await p).toBe(null);
    b.da.set("#c", b.el("c")); await warte(20); expect(b.doc.activeElement).toBe(null);
    const eins = feldZiel({ feld: "#nie" }, { doc: b.doc, taktMs: 5 }), zwei = feldZiel({ feld: "#c" }, { doc: b.doc, taktMs: 5 }); expect(await eins).toBe(null); expect((await zwei).id).toBe("c");
  });
  it("die Zeile eines Eintrags : jede Liste hat ihren Selektor", () => { for (const s of ['[data-such-key$=":p-1"]', '[data-fuhrpark-key="p-1"]', '[data-verwaltung-key="p-1"]']) expect(zeileSelektor("p-1")).toContain(s); });
});

describe("jedes Wort hat sein Ziel", () => {
  it("Versicherung, Arbeitgeberanteile, Weitere Ausgaben ; nicht gelesen : nur der Schirm", () => {
    expect(wortZiel({ key: "versicherung", view: "fzversicherung", grund: "nichts erfasst" })).toMatchObject({ view: "fzversicherung", oeffner: expect.stringContaining("versicherung-neu") });
    expect(wortZiel({ key: "arbeitgeber", view: "lohnauto", tab: "konditionen" })).toMatchObject({ view: "lohnauto", tab: "konditionen", feld: expect.stringContaining("lohn-arbeitgeber-prozent") });
    expect(wortZiel({ key: "ausgaben", view: "finanzen" }).view).toBe("statkosten"); expect(wortZiel({ key: "ausgaben", view: "finanzen" }, () => false)).toEqual({ view: "finanzen", tab: undefined });
    expect(wortZiel({ key: "versicherung", view: "fzversicherung", grund: "nicht gelesen" }).feld).toBe(undefined);
  });
  const geld = { netBy: { a: 8, b: 8, c: 8 }, rateBy: { c: 15 }, all: [{ id: "a", name: "Ida Beispiel", date: "2026-12-02" }, { id: "b", name: "Marco Muster", date: "2026-12-03" }, { id: "c", name: "Joris Probe", date: "2026-12-03" }] }, wann = { periode: "monat", anker: "2026-12-15" };
  const sd = { mitarbeiter: [{ id: "m1", name: "Ida Beispiel" }, { id: "m2", name: "Marco Muster" }] };
  it("die Zahl und die Liste sind dieselbe Regel ; Namen nur mit « Stundenlöhne » im Menü, und nur wenn alle bekannt sind", () => {
    expect(lohnOhneSatz(geld, wann)).toBe(2); for (const w of [wann, { periode: "jahr", anker: "2026-01-01" }, { periode: "monat", anker: "2026-11-15" }]) expect(namenOhneSatz(geld, w).size).toBe(lohnOhneSatz(geld, w));
    expect(personenOhneSatz({ geld, sd, drole: "chefin", ...wann, an: true })).toEqual([{ id: "m1", name: "Ida Beispiel" }, { id: "m2", name: "Marco Muster" }]);
    expect(personenOhneSatz({ geld, sd, drole: "statistiker", ...wann, an: true })).toBe(null); expect(personenOhneSatz({ geld, sd, drole: "chefin", ...wann, an: false })).toBe(null);
    expect(personenOhneSatz({ geld, sd: { mitarbeiter: [sd.mitarbeiter[0]] }, drole: "chefin", ...wann, an: true })).toBe(null);
  });
  it("ein Fahrzeug ohne Kosten : das Formular geht mit ihm auf, einmal", () => {
    expect(eintragZiel({ art: "fahrzeug", id: "fz-7" })).toMatchObject({ oeffner: expect.stringContaining("kfzkosten-neu") }); expect(kostenFuerNehmen()).toBe("fz-7"); expect(kostenFuerNehmen()).toBe("");
    kostenFuerSetzen("fz-7", 0); expect(kostenFuerNehmen(60000)).toBe(""); expect(eintragZiel({ art: "psa", id: "p1" })).toEqual({ feld: zeileSelektor("p1") }); expect(kostenFuerNehmen()).toBe("");
    expect(eintragZiel({ art: "unterkunft", id: "u1" })).toBe(null); expect(zielNehmen(["unterkunft"])).toMatchObject({ schluessel: "haus:fokus", extra: { hausId: "u1" } });
  });
  it("Kraftstoff nennt seine Wochen", () => {
    const l = fehltInKosten({ geld: { all: [{ wi: 0, auto: true, wirk: { fuel: true }, date: new Date("2026-12-02T10:00:00Z"), baustelle: "X" }] }, weeks: [{ tag: "30.11-06.12.26" }], periode: "monat", anker: "2026-12-15", heute: "2026-12-24" }), k = l.find((x) => x.key === "kraftstoff");
    expect(k.wochen).toEqual(["30.11-06.12.26"]); expect(zielListe(k)).toEqual([{ id: "30.11-06.12.26", name: "Woche 30.11. bis 06.12.26", view: "fuel", ziel: undefined, feld: '[data-anker="kraftstoff-auswertung-berechnen"][data-id="30.11-06.12.26"]', oeffner: expect.any(Function) }]); expect(zielListe({ key: "kraftstoff", wochen: ["a", "b"] }).map((z) => z.id)).toEqual(["b", "a"]);
  });
  it("Leistungsnachweis : die letzte Schicht dieser Baustelle bis heute", () => {
    const g = { valid: [{ baustelle: "Halle", date: new Date("2026-12-01T10:00:00Z"), wi: 0, block: 2 }, { baustelle: "halle ", date: new Date("2026-12-09T10:00:00Z"), wi: 1, block: 5 }, { baustelle: "Halle", date: new Date("2026-12-30T10:00:00Z"), wi: 1, block: 6 }] }, weeks = [{ tag: "w0" }, { tag: "w1" }];
    expect(lnZielVon({ geld: g, weeks, baustelle: "Halle", heute: "2026-12-24" })).toEqual({ genau: true, weekTag: "w1", bi: 5 }); expect(lnZielVon({ geld: g, weeks, baustelle: "Nord", heute: "2026-12-24" })).toBe(null);
    const A = [{ baustelle: "Halle" }, { baustelle: "Halle" }, { baustelle: null }], m = { zeilen: [{ baustelle: "Halle", anzahl: 3, erloes: 0 }], geld: g, weeks, goto: () => {}, drole: "chefin", heute: "2026-12-24", an: () => true };
    expect(A.map((_, i) => lnAlarmZiel(A, i, m))).toEqual([{ genau: true, weekTag: "w1", bi: 5 }, null, null]); expect(lnAlarmZiel(A, 0, { ...m, zeilen: [{ baustelle: "Halle", anzahl: 3, erloes: 9 }] })).toBe(null); expect(lnAlarmZiel(A, 0, { ...m, an: () => false })).toBe(null); expect(lnAlarmZiel(A, 0, { ...m, drole: "statistiker" })).toBe(null);
  });
});

describe("die Zeile", () => {
  const liste = [{ key: "lohnsatz", wort: "Lohnsätze", grund: "{n} Personen ohne Satz", zahl: 2, view: "loehne", personen: [{ id: "m1", name: "Ida Beispiel" }, { id: "m2", name: "Marco Muster" }] }, { key: "ausgaben", wort: "Weitere Ausgaben", grund: "nichts erfasst", view: "finanzen" }];
  const bild = (el) => renderToStaticMarkup(el);
  it("Lohnsätze und seine Klammer öffnen die Namen ; ohne Namen bleibt die Zahl und der Weg zum Schirm", () => {
    const h = bild(<KostenSaisieAnsicht fehlt={{ liste }} module={[]} drole="chefin" goto={() => {}} />);
    expect(h).toMatch(/aria-expanded="false"[^>]*>Lohnsätze</); expect(h).toMatch(/>2 Personen ohne Satz</); expect(h).not.toMatch(/Marco Muster/);   // zu, bis man sie öffnet
    const ohne = bild(<KostenSaisieAnsicht fehlt={{ liste: [{ ...liste[0], personen: undefined }] }} module={[]} drole="chefin" goto={() => {}} />); expect(ohne).toMatch(/data-ziel="loehne"[^>]*>Lohnsätze</); expect(ohne).toMatch(/2 Personen ohne Satz/);
    expect(zielListe(liste[0])[1]).toEqual({ id: "m2", name: "Marco Muster", view: "loehne", ziel: { genau: true, name: "Marco Muster" }, feld: '[data-lohnfeld="m2:std"]' });
  });
  it("am Telefon steht zuerst « 2 Bereiche » ; ohne die Liste (Schalter aus) nichts davon", () => {
    const an = bild(<KostenSaisieAnsicht fehlt={{ liste }} module={[]} drole="chefin" goto={() => {}} />), aus = bild(<FehltInKosten fehlt={{ liste }} drole="chefin" goto={() => {}} />);
    expect(an).toMatch(/fk-tel" data-auf="nein"/); expect(an).toMatch(/class="fk-mehr" aria-expanded="false">2 Bereiche</); expect(aus).not.toMatch(/fk-|data-auf/); expect(aus.replace(/<[^>]+>/g, "")).toBe(an.replace(/<button type="button" class="fk-mehr"[^>]*>2 Bereiche<\/button>/, "").replace(/<[^>]+>/g, ""));
  });
  it("Weitere Ausgaben : « Eigene Kosten » statt der geschlossenen « Finanzen » ; Schalter aus : wie gestern", () => {
    expect(bild(<KostenSaisieAnsicht fehlt={{ liste }} module={[]} drole="chefin" goto={() => {}} />)).toMatch(/data-ziel="statkosten"[^>]*>Weitere Ausgaben</);
    expect(bild(<FehltInKosten fehlt={{ liste }} drole="chefin" goto={() => {}} />)).toMatch(/data-ziel="finanzen"[^>]*>Weitere Ausgaben</);
  });
});
