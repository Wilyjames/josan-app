import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import MeinZwillingNeu from "../MeinZwillingNeu.jsx";
import { mitZwillingNeu } from "../MeinZwillingTor.jsx";
import { wasLiegtBei } from "../../kern/liste.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../kern/beispiel.js";
const nichts = () => {};
const LISTE = wasLiegtBei({ profil: "einsatzleiter", teile: BEISPIEL_TEILE, jetzt: BEISPIEL_JETZT });
const GETAN = { zeilen: [], andere: null, mehr: 0 };
const bild = (p) => renderToStaticMarkup(<MeinZwillingNeu liste={LISTE} vorschlaege={{ gruppen: [], mindestens: false }} getan={GETAN} onZiel={nichts} onRueck={nichts} onEiner={nichts} onAlle={nichts} gruppeLaden={nichts} {...p} />);
const zahl = (h, re) => (h.match(re) || []).length;

describe("Mein digitaler Zwilling, neu (Z1)", () => {
  it("zeigt genau die vorderen fünf der gemeinsamen Liste, ein Hauptknopf", () => {
    const h = bild();
    expect([...h.matchAll(/data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(LISTE.vorn.map((e) => e.id));
    expect(LISTE.vorn.length).toBeLessThanOrEqual(5); expect(zahl(h, /data-art="haupt"/g)).toBe(1);
  });
  it("Reihenfolge: jetzt, getan, danach, dann die Vorschläge", () => {
    const h = bild(), o = ["zn.jetzt", "zn.getan", "zn.danach", "zn.vorschlaege"].map((a) => h.indexOf(a));
    expect(o.every((x) => x > 0)).toBe(true); expect([...o].sort((a, b) => a - b)).toEqual(o);
  });
  it("lädt, nicht gelesen und leer sind drei verschiedene Sätze", () => {
    const l = bild({ liste: null, getan: undefined, vorschlaege: undefined }); expect(l).toContain("Wird gelesen"); expect(l).not.toMatch(/liegt nichts|Nichts offen|noch nichts/);
    const n = bild({ liste: wasLiegtBei({ profil: "einsatzleiter", teile: {}, jetzt: BEISPIEL_JETZT }), getan: null, vorschlaege: null });
    expect(n).toContain("Nichts offen, soweit gelesen."); expect(n).toContain("Nicht gelesen: Aufträge des Zwillings"); expect(n).not.toContain("Gerade liegt nichts bei dir.");
    expect(bild({ liste: { ...LISTE, eintraege: [], vorn: [], nichtGelesen: [] } })).toContain("Gerade liegt nichts bei dir.");
  });
  it("sagt, dass die Aufträge die des ganzen Büros sind, und dass 200 nicht alle sind", () => {
    expect(bild()).toContain("im ganzen Büro"); expect(bild()).not.toContain("für dich getan");
    expect(bild({ getan: { ...GETAN, luecke: true } })).toContain("Heute nichts gefunden, soweit gelesen.");
    expect(bild({ vorschlaege: { mindestens: true, gruppen: [{ id: "g", thema: "Thema", status: "vorschlag", sammel: "nein", meins: true, anzahl: 200, ids: [], bis: null, auftraege: [] }] } })).toMatch(/mindestens <\/small>200/);
  });
  it("mit der Lesung von Z5: für dich, die anderen eingeklappt, der Grund wird genannt", () => {
    const h = bild({ jeProfil: true, getan: { zeilen: [], andere: [{ id: "x", um: "08:10", was: "Aufgabe" }], mehr: 3 }, vorschlaege: null, weil: { auftraege: "für dein Profil nicht sichtbar" } });
    expect(h).toContain("für dich"); expect(h).not.toContain("im ganzen Büro"); expect(h).toContain("Für dich heute noch nichts."); expect(h).toContain("Für andere im Büro"); expect(h).toContain("3 weitere von heute"); expect(h).toContain("für dein Profil nicht sichtbar");
  });
  it("rechnet noch: kein « nichts liegt bei dir »; Vertretung und « Eilig bei anderen » werden gezeigt", () => {
    const l = { ...LISTE, eintraege: [], vorn: [], nichtGelesen: [], kommtNoch: true, hinweis: "Heute vertritt dich Büro.", andere: LISTE.vorn.slice(0, 1) }, h = bild({ liste: l });
    expect(h).toContain("Weitere Fälle werden noch gelesen"); expect(h).not.toContain("Gerade liegt nichts bei dir."); expect(h).toContain("Heute vertritt dich Büro."); expect(h).toContain("Eilig bei anderen");
  });
  it("Schlüssel AUS, in der Lage, ohne Büroprofil: genau der Schirm von gestern, nichts wird gelesen", () => {
    const Alt = (p) => <i>{JSON.stringify(p)}</i>, porten = new Proxy({}, { get: () => { throw new Error("gelesen"); } });
    const mal = (an, drole, p = {}) => { const W = mitZwillingNeu(Alt, { an: () => an, akteur: () => ({ drole }), porten }); return renderToStaticMarkup(<W {...p} />); };
    const gestern = renderToStaticMarkup(<Alt />);
    expect(mal(false, "chefin")).toBe(gestern); expect(mal(true, "mitarbeiter")).toBe(gestern); expect(mal(true, null)).toBe(gestern);
    expect(mal(true, "chefin", { eingebettet: true })).toBe(renderToStaticMarkup(<Alt eingebettet />));
  });
  it("Schlüssel AN: der alte Schirm wird erst auf Wunsch gebaut", () => {
    const Alt = vi.fn(() => <i>alt</i>), W = mitZwillingNeu(Alt, { an: () => true, akteur: () => ({ drole: "chefin" }), porten: { jetzt: () => BEISPIEL_JETZT, useListe: () => LISTE, stand: () => null, abonnieren: () => () => {} } });
    const h = renderToStaticMarkup(<W />); expect(h).toContain("mein-zwilling-neu"); expect(h).toContain("Alle Funktionen und Abläufe"); expect(Alt).not.toHaveBeenCalled();
  });
  it("Stil: keine px außer 1px, keine Farbe im Klartext", () => {
    const css = fs.readFileSync(new URL("../mein.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect((css.match(/[\d.]+px/g) || []).filter((x) => x !== "1px")).toEqual([]); expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
