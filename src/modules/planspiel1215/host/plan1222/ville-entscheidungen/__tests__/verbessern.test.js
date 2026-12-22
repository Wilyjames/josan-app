// K10 · « Das Unternehmen verbessern » : ce qui revient, quatre voies, choix argumenté, rien d'inventé.
import { describe, it, expect, vi } from "vitest";
import { stand, gelesen } from "./_woche.js";
import { dienstModell } from "../dienst.js";
import { wochenZumLesen, lueckenDerWoche, wiederkehrend, umorganisation, verbesserungRechnen } from "../verbessern.js";
import { verbessernGang } from "../verbessernGang.js";
import { verbessernBlock } from "../malenVerbessern.js";

const KANN = { "100 SI": [0, 1], "150 SA": [2, 3] };
const ALT = ["21.12-27.12.26", "2026-12-14"];
/** La semaine lue plus une semaine passée avec le même manque. */
function bild(blocks = [["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", null]]]], alt = [["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", null]]]], koennen = KANN) {
  const s = stand(blocks, koennen), v = { ...stand(alt, koennen).week, tag: "14.12-20.12.26", monday: `${ALT[1]}T11:00:00.000Z` }, st = { ...s, weeks: [v, ...s.weeks] }, h = gelesen(st);
  return { ...h, stand: st, dienst: dienstModell(h.w, h.verdikte, h) };
}
const luecken = (s) => wochenZumLesen(s.stand, s.heute).map((w) => lueckenDerWoche(s.stand, w, { heute: s.heute }));
const E = { horizont: 30, funktion: null, einstellen: 1, schulen: 2 };
const strategie = (gewinn = 480) => (_s, o) => ({ gelesen: true, funktion: o.funktion, wochen: { fehlt: ["2026-12-28"] }, ergebnis: { optionen: o.optionen.map((x) => ({ id: x.id, art: x.art, label: x.art, gewonnenMinuten: x.art === "einstellung" ? gewinn : 0, verfuegbarAb: "2027-02-01", kosten: { betrag: null }, annahmen: [x.annahme] })) } });

describe("ce qui revient", () => {
  it("compte les postes sans personne, semaine par semaine, sans recompter", () => {
    const s = bild(), L = luecken(s); expect(L.map((x) => [x.mo, x.posten, x.luecken.length])).toEqual([["2026-12-14", 2, 1], ["2026-12-21", 2, 1]]);
    const W = wiederkehrend(L, { jetzt: s.jetzt }); expect(W).toHaveLength(1); expect(W[0]).toMatchObject({ code: "150", wochen: 2, anzahl: 2, offen: 1, einstufung: "wiederkehrend", belegt: false });
  });
  it("une cause ne compte que prouvée", () => { const s = bild(), W = wiederkehrend(luecken(s), { jetzt: s.jetzt, maengel: [{ funktionen: ["150"] }] }); expect(W[0].belegt).toBe(true); });
  it("la réorganisation : les équipes que des personnes déjà là compléteraient", () => { const s = bild(); expect(umorganisation(s.dienst, s.heute)).toMatchObject({ zahl: 1, minuten: 960 }); });
});
describe("le choix", () => {
  it("quatre voies, l'investissement dit non calculé, coût non mesuré, jamais « optimal »", () => {
    const s = bild(), r = verbesserungRechnen(s, luecken(s), E, { strategie: strategie() }); expect(r.wege.map((w) => w.art).sort()).toEqual(["einstellung", "langzeitmiete", "schulung", "umorganisation"]);
    expect(r.empfehlung).toBe("Eigene Leute anders einteilen"); expect(r.stand).toBe("nur_annahme"); expect(r.wege.find((w) => w.art === "langzeitmiete")).toMatchObject({ da: false, gewinnText: "nicht gerechnet" }); expect(r.wege[0].kosten).toBe("nicht gemessen");
    expect(JSON.stringify(r)).not.toMatch(/optimal|\d{4}-\d{2}-\d{2}T/i); expect(r.fehltWochen).toEqual(["28.12.2026"]);
  });
  it("rien n'aide : aucune recommandation", () => { const V = [["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]]], s = bild(V, V), r = verbesserungRechnen(s, luecken(s), E, { strategie: strategie(0) }); expect(r.empfehlung).toBeNull(); expect(r.satz).toContain("nichts zu empfehlen"); });
  it("le vrai moteur 30 jours répond sur la même semaine", () => { const s = bild(), r = verbesserungRechnen(s, luecken(s), E); expect(r.gelesen).toBe(true); expect(r.wege.filter((w) => w.da)).toHaveLength(3); });
});
describe("le déroulé", () => {
  it("une semaine par tour ; le résultat suit les réglages ; rien n'est modifié", () => {
    const s = bild(), avant = JSON.stringify(s.stand), Q = [], g = verbessernGang({ spaeter: (f) => Q.push(f), neu: vi.fn(), strategie: strategie() }), alles = () => { let n = 0; while (Q.length && n++ < 50) Q.shift()(); };
    expect(verbessernBlock(g.sicht(s), new Set())).toContain("Vergleichen"); g.tat(["rechnen"]); expect(Q).toHaveLength(1); alles(); const html = verbessernBlock(g.sicht(s), new Set());
    expect(html).toContain("Vier Wege für 150 SA"); expect(html).toContain("2 von 2 gelesenen Wochen"); expect(html).not.toMatch(/undefined|NaN|\[object|probe-ma/);
    g.tat(["weniger", "einstellen"]); alles(); expect(g.A.eingabe.einstellen).toBe(0); expect(g.A.ergebnis.wege.find((w) => w.art === "einstellung").da).toBe(false); g.tat(["mehr", "horizont"]); expect(g.A.eingabe.horizont).toBeLessThanOrEqual(90); expect(JSON.stringify(s.stand)).toBe(avant);
  });
});
