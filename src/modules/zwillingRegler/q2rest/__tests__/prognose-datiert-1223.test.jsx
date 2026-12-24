// planspiel:prognose_datiert_1223 — le calcul (pur) et la carte. DONNÉES INVENTÉES. Le serveur : prognose-datiert-1223-pglite.test.js.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { datiertAn, datiertAuswerten, datiertLesen, MIN_VERGLEICHE, zahl } from "../prognoseDatiert.js";
import { DatiertAnsicht } from "../PrognoseDatiertKarte.jsx";
import Vorausblick from "../../etape6/components/Vorausblick.jsx";

const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const Z = (woche, x = {}) => { const wochen = { 7: 1, 30: 4, 90: 13 }[x.horizont || 7]; return { woche, genommen_am: plus(woche, 1), genommen_um: `${plus(woche, 1)}T05:17:00Z`, glied: 1, horizont: 7, wochen, von: plus(woche, 7), bis: plus(woche, 6 + 7 * wochen), stunden: 600, spanne_von: 550, spanne_bis: 650, einfach: 500,
  annahmen: { basis: [["2026-11-30", 590], ["2026-12-07", 600], ["2026-12-14", 640]], gelesen: 3, mindestens: 3, fehlend: [] }, regel: "mitte8/1", faellig: false, gemessen: 0, ist: null, ist_am: null, berichtigt: 0, ...x }; };
const R = (zeilen) => ({ heute: "2026-12-23", montag_heute: "2026-12-21", zeilen });
const zeigen = (r, tage, onErneut) => renderToStaticMarkup(h(DatiertAnsicht, { v: r && !r.fehler ? datiertAuswerten(r) : r, tage, onErneut })).replace(/<style>[^]*?<\/style>/g, "");
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const karte = (k) => { F._readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(null); });

describe("das Rechnen", () => {
  it("die Karte ist AUS, bis der Schalter an ist", () => { for (const v of [undefined, "aus", "x"]) { karte({ "planspiel:prognose_datiert_1223": v }); expect(datiertAn()).toBe(false); }
    const VB = { "zwilling:ablauf_kontrolle_1213": "an", "zwilling:premium_ueberall_1213": "an" }, start = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [] }, ablauf: { stand: "gemessen", schichten: 0, treffer: [] } }, bild = () => renderToStaticMarkup(h(Vorausblick, { start }));
    karte(VB); const aus = bild(); karte({ ...VB, "planspiel:prognose_datiert_1223": "an" }); expect(datiertAn()).toBe(true); const an = bild();
    expect(aus).not.toContain("Festgehaltene Prognosen"); expect(an).toContain("Festgehaltene Prognosen"); expect(an.startsWith(aus)).toBe(true);   // la carte s'ajoute dessous, rien d'autre ne bouge
  });
  it("offen, nicht gemessen, verglichen, keine Prognose: vier Lagen, nie ein falscher 0", () => {
    const h7 = datiertAuswerten(R([Z("2026-12-21"), Z("2026-12-07", { faellig: true }), Z("2026-11-30", { faellig: true, gemessen: 1, ist: 0 }), Z("2026-11-23", { stunden: null, spanne_von: null, spanne_bis: null, annahmen: { basis: [], gelesen: 0, mindestens: 1, fehlend: [] } })])).horizonte[0], z = h7.aufnahmen.map((a) => a.zeilen[0]);
    expect(z.map((x) => x.stand)).toEqual(["offen", "nicht_gemessen", "verglichen", "keine_prognose"]); expect(z.map((x) => x.ist)).toEqual([null, null, 0, null]); expect(z.map((x) => x.abw)).toEqual([null, null, -600, null]);
    expect(z[0].satz).toBe("Vergleich ab 04.01.2027"); expect(z[1].satz).toBe("Ergebnis unvollständig: 0 von 1 Woche gemessen"); expect(z[3].satz).toBe("Keine Vorhersage möglich: Es ist noch keine Woche gemessen.");
    expect(MIN_VERGLEICHE).toBe(1);   // 24.12.2026, ordre du Chef : la qualité se dit dès la première comparaison, avec leur nombre
    expect(h7.guete).toMatchObject({ daneben: 100, von: 1 }); expect(h7.satz).toMatch(/^1 Vorhersage verglichen: im Mittel 100 % daneben .*, 0 von 1 Werten in der Spanne\.$/);
    const leer = datiertAuswerten(R([Z("2026-12-21")])).horizonte[0]; expect(leer.guete).toBeNull(); expect(leer.satz).toBe("Noch kein Ergebnis zum Vergleichen. Erster Vergleich ab 04.01.2027.");
  });
  it("ab fünf Vergleichen: Abweichung in Prozent, daneben die einfache Regel", () => {
    const l = [660, 540, 630, 700, 600].map((ist, i) => Z(plus("2026-10-05", 7 * i), { faellig: true, gemessen: 1, ist })), g = datiertAuswerten(R(l)).horizonte[0];
    expect(g.guete).toEqual({ daneben: 8, einfach: 25, inSpanne: 2, von: 5 });   // |60|,|−60|,|30|,|100|,|0| sur 600 ; 160,40,130,200,100 sur 500 = 25,2 %
    expect(g.satz).toBe("5 Vorhersagen verglichen: im Mittel 8 % daneben (einfach „wie die letzte Woche“: 25 %), 2 von 5 Werten in der Spanne.");
  });
  it("die Annahmen stehen in Worten da, auch was fehlt", () => {
    const [a] = datiertAuswerten(R([Z("2026-12-21", { horizont: 30, annahmen: { basis: [["2026-11-30", 590.5], ["2026-12-14", 1640]], gelesen: 2, mindestens: 3, fehlend: ["2026-12-07"] } })])).horizonte[1].aufnahmen[0].zeilen;
    expect(a.annahmen[0]).toBe("Grundlage: 2 Wochen, gemessen von 30.11.2026 bis 20.12.2026: 590,5 · 1.640 Std."); expect(a.annahmen[1]).toContain("mal 4"); expect(a.annahmen[3]).toBe("Nicht gemessen und darum nicht mitgerechnet: die Woche ab 07.12.2026.");
    expect([zahl(12345.67), zahl(0), zahl(999.9)]).toEqual(["12.345,7", "0", "999,9"]);
  });
  it("ein Fehler der Lesung ist ein Fehler, keine leere Liste", async () => { await expect(datiertLesen({ rpc: async () => ({ data: null, error: { message: "weg" } }) })).rejects.toThrow("weg"); await expect(datiertLesen({ rpc: async () => ({ data: {}, error: null }) })).rejects.toThrow("nicht gelesen"); });
});

describe("die Karte", () => {
  const r = R([Z("2026-12-21"), Z("2026-11-30", { faellig: true, gemessen: 1, ist: 640 }), Z("2026-12-21", { horizont: 90, stunden: 7800, spanne_von: 7000, spanne_bis: 8000 })]);
  it("zeigt Tag, Zeitraum, Vorhersage, Ergebnis und Annahmen", () => {
    const k = zeigen(r), t = text(k);
    for (const w of ["Festgehalten am 22.12.2026", "gilt für 28.12.2026 bis 03.01.2027", "40 Std. mehr als vorhergesagt", "Was dabei angenommen wurde", "Vorhergesagt ist gerechnet, nicht passiert."]) expect(t).toContain(w);
    expect(k.match(/<details/g).length).toBe(2); expect(k.match(/<details[^>]* open=""/g).length).toBe(1); expect(k).not.toMatch(/<select|undefined|NaN|null/);
    const k90 = text(zeigen(r, "90")); expect(k90).toContain("7.800 Std."); expect(k90).toContain("Vergleich ab 29.03.2027");
  });
  it("eine einzige Woche: Vorhersage mit ihrer Grundlage, ohne Spanne, nie „0 bis 0“ und nie „außerhalb der Spanne“", () => {
    const x = { spanne_von: null, spanne_bis: null, annahmen: { basis: [["2026-12-14", 600]], gelesen: 1, mindestens: 1, fehlend: [] } }, l = R([Z("2026-12-21", x), Z("2026-11-30", { ...x, faellig: true, gemessen: 1, ist: 640 })]), t = text(zeigen(l));
    expect(t).toContain("noch ohne Spanne"); expect(t).toContain("gestützt auf 1 Woche"); expect(t).toContain("verglichen, ohne Spanne"); expect(t).not.toMatch(/außerhalb der Spanne|0 bis 0|undefined|null/); expect(text(zeigen(r))).toMatch(/gestützt auf 3\s+Wochen/);
    const g = datiertAuswerten(R([0, 1, 2, 3, 4].map((i) => Z(plus("2026-10-05", 7 * i), { ...x, faellig: true, gemessen: 1, ist: 600 })))).horizonte[0]; expect(g.guete).toMatchObject({ inSpanne: 0, von: 0 }); expect(g.satz).toBe("5 Vorhersagen verglichen: im Mittel 0 % daneben (einfach „wie die letzte Woche“: 20 %).");
  });
  it("in Lesung, Fehler und leer sind dreierlei", () => {
    expect(text(zeigen(undefined))).toContain("Wird gelesen"); expect(text(zeigen({ fehler: true }, "7", () => {}))).toMatch(/nicht gelesen.*Erneut laden/); expect(text(zeigen(R([])))).toContain("Noch keine Vorhersage festgehalten.");
  });
});
