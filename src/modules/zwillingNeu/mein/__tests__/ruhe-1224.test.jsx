// « Mein digitaler Zwilling », calme (clé zwilling:ruhe_1224, livrée AUS ; ordre du Chef, 24.12.2026, 14:32).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const an = vi.hoisted(() => ({ ruhe: false }));
vi.mock("../../../planspielFassung/direkt/ruheSchalter.js", () => ({ RUHE_SCHALTER: "zwilling:ruhe_1224", ruheAn: () => an.ruhe }));
import MeinZwillingNeu from "../MeinZwillingNeu.jsx";
import { sichtRuhe, vornRuhe } from "../ruhe1224.js";
import { wasLiegtBei } from "../../kern/liste.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../kern/beispiel.js";

const nichts = () => {}, LISTE = wasLiegtBei({ profil: "einsatzleiter", teile: BEISPIEL_TEILE, jetzt: BEISPIEL_JETZT });
const bild = (p) => renderToStaticMarkup(<MeinZwillingNeu liste={LISTE} vorschlaege={{ gruppen: [], mindestens: false }} getan={{ zeilen: [], andere: null, mehr: 0 }} weiteres={() => null} onZiel={nichts} onRueck={nichts} onEiner={nichts} onAlle={nichts} gruppeLaden={nichts} {...p} />);
const anker = (h) => [...h.matchAll(/data-anker="(zn\.[a-z]+)"/g)].map((m) => m[1]), zahl = (h, re) => (h.match(re) || []).length;
const vor = (h, a) => h.slice(0, h.indexOf(`data-anker="${a}"`));
const liste = (n, sicht = 0) => { const k = [...Array(n)].map((_, i) => ({ ...LISTE.vorn[0], id: `e${i}`, meins: true })).concat([...Array(sicht)].map((_, i) => ({ ...LISTE.vorn[0], id: `s${i}`, meins: false }))); return { ...LISTE, vorn: k.slice(0, 5), karten: k, eintraege: k, laedt: [], andere: [] }; };

describe("Mein digitaler Zwilling, ruhig", () => {
  beforeEach(() => { an.ruhe = true; });
  afterEach(() => { an.ruhe = false; });
  it("Schlüssel aus: keine Spur davon", () => {
    an.ruhe = false; const h = bild({ liste: liste(9, 2) });
    expect(h).not.toMatch(/data-ruhe|zn\.mehr|zn\.sicht/); expect(zahl(h, /data-eintrag=/g)).toBe(11);
  });
  it("drei eigene Zeilen, ein Hauptknopf, der Weg zu allen mit der ganzen Zahl", () => {
    const h = bild({ liste: liste(9) }), oben = vor(h, "zn.vorschlaege");
    expect([...oben.matchAll(/data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(["e0", "e1", "e2"]);
    expect(zahl(oben, /data-art="haupt"/g)).toBe(1); expect(oben).toContain("Alle zeigen (9)");
  });
  it("was auf ein Ja wartet, kommt zuerst; der Rest liegt unter « Mehr », nichts fehlt", () => {
    const offen = anker(bild()).filter((a) => a !== "zn.lage"); an.ruhe = false; const vorher = anker(bild()).filter((a) => a !== "zn.lage"); an.ruhe = true;
    for (const a of vorher) expect(offen).toContain(a);
    const o = ["zn.jetzt", "zn.vorschlaege", "zn.getan", "zn.mehr", "zn.danach", "zn.seite"].map((a) => offen.indexOf(a));
    expect(o.every((x) => x >= 0)).toBe(true); expect([...o].sort((a, b) => a - b)).toEqual(o);
  });
  it("was man nur mitsieht und was bei anderen eilt, steht je in einer geschlossenen Zeile mit seiner Zahl", () => {
    const h = bild({ liste: { ...liste(2, 3), andere: [{ ...LISTE.vorn[0], id: "x1" }] } });
    expect(vor(h, "zn.sicht")).not.toContain('data-eintrag="s0"'); expect(h.slice(h.indexOf('data-anker="zn.sicht"'))).toMatch(/3 Fälle/); expect(zahl(h, /Eilig bei anderen/g)).toBe(1); expect(h.indexOf("zn.sicht")).toBeGreaterThan(h.indexOf("zn.mehr")); expect(h.indexOf("zn.eilig")).toBeLessThan(h.indexOf("zn.mehr")); expect(h).not.toMatch(/<details[^>]*\sopen/);
  });
  it("nur Mitgesehenes: es heißt nicht « nichts offen »", () => {
    const h = bild({ liste: liste(0, 3) }); expect(h).toContain("Dir selbst ist nichts zugeteilt."); expect(h).not.toContain("Gerade liegt nichts bei dir."); expect(h).toContain("zn.sicht");
  });
  it("lädt und nicht gelesen bleiben gesagt", () => {
    expect(bild({ liste: null })).toContain("Wird gelesen"); const h = bild({ liste: { ...liste(1), nichtGelesen: ["Aufgaben"] } }), m = h.slice(h.indexOf('data-anker="zn.mehr"')); expect(m.slice(0, 700)).toContain("Aufgaben");
  });
  it("die zwei Auswahlen verlieren keine Zeile", () => {
    const l = liste(3, 2).karten; expect(vornRuhe(l).length + sichtRuhe(l).length).toBe(l.length); expect(vornRuhe(null)).toEqual([]);
  });
});
