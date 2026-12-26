// « Bester Plan » nach der Anfahrt : neben ANFAHRT und STUNDEN, wie die Stadt sie ausliefert (public/planspiel-fassung/direkt-*.js). Welt ERFUNDEN.
import { describe, expect, it } from "vitest";
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
import { vorschlagen } from "../../../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { voll, kasten, DO, MO } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { berlinMinuten, berlinTeile, stundenText } from "../../../v2/kern/zeit.js";
import { planKarte } from "../../../wilyPlattform1224/daten/smartPlan.js";
import { planNachAnfahrt, wegLeser } from "../anfahrt1226.js";
import { arbeitAb } from "../anfahrtZeit1226.js";
import { ART } from "../../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { planAbJetzt } from "../abJetzt1226.js";
import { besterPlanSicht, gesteAus } from "../sicht.js";

const J = berlinMinuten("2026-12-23", "05:30"), um = (t, u) => berlinMinuten(t, u), P = ["p1", "p2", "p3"], ORTE = ["Nord", "Süd"];
const z = (id, baustelle, von, bis, offen, zustand = "offen") => ({ schichtId: id, baustelle, segment: { von, bis }, minuten: 900, minutenOffen: offen, zustand, gruende: [] });
const NACHT = z("w52|0|1", "Nord", um("2026-12-22", "22:00"), um("2026-12-23", "06:00"), 30), FRUEH = z("w52|1|2", "Süd", um("2026-12-23", "07:00"), um("2026-12-23", "15:00"), 450), MORGEN = z("w52|1|3", "Süd", um("2026-12-24", "07:00"), um("2026-12-24", "15:00"), 900);
const voll0 = (s) => ({ ...s, minutenOffen: 0, zustand: "zu_bestaetigen" }), schritt = (s, personId, m = {}) => ({ schichtId: s.schichtId, personId, text: `200 HELFER auf „${s.baustelle}“, ${tag(s)}`, zuBestaetigen: [], ...m });
const tag = (s) => { const a = berlinTeile(s.segment.von), b = berlinTeile(s.segment.bis), [y, m, d] = a.tag.split("-"); return `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${a.tag}T12:00:00Z`).getUTCDay()]} ${d}.${m}.${y}, ${a.uhr}–${b.uhr} Uhr`; };
const WOCHE = [NACHT, FRUEH, MORGEN], ST = (n) => ({ minutenOffen: n, stunden: { offen: stundenText(n) }, schichtenOffen: 3 });
const V = () => ({ gelesen: true, gerechnetFuer: { jetzt: J }, woche: WOCHE, lage: { vorher: ST(1380), danach: ST(1380) }, ueberblick: "alt", optionen: [{ id: "option-1", titel: "3 Personen könnten einspringen, 1 Bett nötig", minutenGerettet: 1380, minutenSicher: 0, minutenOffen: 0, stunden: { gerettet: stundenText(1380), offen: stundenText(0) }, lage: { ...ST(0), schichtenOffen: 0 }, woche: WOCHE.map(voll0),
  schritte: [schritt(NACHT, "p1"), { schichtId: NACHT.schichtId, personId: "p1", text: `Bett suchen für „Nord“, ${tag(NACHT)}`, zuBestaetigen: ["noch kein Bett gefunden"] }, schritt(FRUEH, "p2"), schritt(MORGEN, "p2"), schritt(MORGEN, "p3")],
  aktionen: [{ art: ART.ersatz, objekt: { id: NACHT.schichtId }, werte: { weekTag: "w52", abwesender: "Uwe Muster" } }], handarbeit: [{ text: `Im Wochenplan eintragen: Helfer auf „Nord“, ${tag(NACHT)}.`, profil: "einsatzleiter" }, { text: `Im Wochenplan eintragen: Helfer auf „Süd“, ${tag(FRUEH)}.`, profil: "einsatzleiter" }], effekte: [] }] });
const wege = (km, kmMatrix = []) => ({ km, kmMatrix, kmh: 50 });

/** ANFAHRT der Seite auf denselben Schichten : je Schicht, was machbar bleibt. */
function seite(W) {
  const dir = path.resolve("public/planspiel-fassung"), t = fs.readdirSync(dir).filter((n) => /^direkt-.*\.js$/.test(n)).map((n) => fs.readFileSync(path.join(dir, n), "utf8")).find((x) => x.includes("const ANFAHRT = window.ANFAHRT = (() => {"));
  const teil = (kopf) => { const a = t.indexOf(kopf); expect(a, kopf).toBeGreaterThan(-1); return t.slice(a, t.indexOf("\n})();", a) + 6); }, L = (l) => l.map(([p, b, km]) => [`P${P.indexOf(p)}`, ORTE.indexOf(b), km]);
  const c = { console, performance, ZUSATZ: { kern: { jetzt: J, p: [0, 1, 2], welt: { engagements: [] }, km: L(W.km), kmMatrix: L(W.kmMatrix), tarif: {}, nacht: [] }, kom: null }, OBJ: [], MA: [], BS: ORTE.map((n) => ({ n })), AN: { kmh: W.kmh, geld: { km: {}, min: {} }, zahl: () => 0 }, S: {}, C: {}, BETR: { da: false }, GELDSICHT: () => true, NM: String, FPUFFER: () => 15, KERN: { berlinTeile }, zahl: String, std: String, komma: String, und: String, stdM: String, UNGELESEN: new Set(), RECHNER: { arbeitAb } };
  c.window = c; vm.createContext(c); vm.runInContext(`${teil("const KOSTEN = (() => {")}\n${teil("const ANFAHRT = window.ANFAHRT = (() => {")}\nthis.A = ANFAHRT`, c); return c.A;
}
const LEUTE = new Map([[NACHT.schichtId, [0]], [FRUEH.schichtId, [1]], [MORGEN.schichtId, [1, 2]]]);
const stadt = (W) => { const A = seite(W); return A.plan({ wahl: WOCHE.map((s) => ({ id: s.schichtId, b: ORTE.indexOf(s.baustelle), bn: s.baustelle, von: s.segment.von, bis: s.segment.bis, beginn: Math.max(J, s.segment.von), min: s.minutenOffen, bes: LEUTE.get(s.schichtId).map((p) => ({ p, fn: "200" })), fz: null })) }); };

describe("die Anfahrt zählt in jedem Plan gleich", () => {
  it("dieselben Minuten wie die Seite : nah, weit, eine Lücke, das Mittel der Kollegen, zu weit für alle", () => {
    for (const W of [wege([["p1", "Nord", 10], ["p2", "Süd", 100], ["p3", "Süd", 20]]), wege([["p1", "Nord", 90], ["p2", "Süd", 110]]), wege([["p2", "Süd", 130]], [["p3", "Süd", 700], ["p1", "Nord", 24]]), wege([]), wege([["p3", "Süd", 30]]), wege([["p1", "Nord", 900], ["p2", "Süd", 9000]])]) {
      const S = stadt(W), n = planNachAnfahrt(V(), W), o = n.optionen[0]; expect(o ? o.minutenGerettet : 0, JSON.stringify(W)).toBe(S.mach + S.wartet); if (o) { expect(o.minutenOffen).toBe(1380 - S.mach - S.wartet); expect(o.lage.minutenOffen).toBe(o.minutenOffen); expect((o.anfahrt || { unerreichbar: 0 }).unerreichbar).toBe(S.nWeg); expect(o.woche.reduce((s, x) => s + x.minutenOffen, 0)).toBe(o.minutenOffen); }
    }
  });
  it("wer erst nach dem Ende käme, steht in keinem Schritt, keinem Titel und keinem « Übernehmen »", () => {
    const n = planNachAnfahrt(V(), wege([["p1", "Nord", 90], ["p2", "Süd", 20], ["p3", "Süd", 20]])), o = n.optionen[0]; expect(o.schritte.map((s) => s.personId)).toEqual(["p2", "p2", "p3"]); expect(o.titel).toBe("2 Personen könnten einspringen"); expect(o.aktionen).toEqual([]); expect(o.handarbeit).toHaveLength(1); expect(n.ueberblick).toBe("23 Std. sind offen. Der beste Weg rettet 22,5 Std., 0,5 Std. bleiben offen.");
    const stand = { weeks: [], sd: { mitarbeiter: P.map((id) => ({ id, name: `Person ${id}` })) } }, sicht = besterPlanSicht(n, { name: (id) => `Person ${id}` }), g = gesteAus(n, sicht, { ruf: "t" }); expect(JSON.stringify(g)).not.toContain("Person p1"); expect(JSON.stringify(g)).toContain("Person p3"); expect(JSON.stringify(sicht)).not.toContain("Uwe");
    const k = planKarte({ V: n, stand }, { jetzt: J * 6e4 }); expect([k.zahl, k.danach]).toEqual(["+22,5", expect.stringContaining("0,5 Std. blieben offen. Die Anfahrt ist abgezogen: 1 Schicht ist nicht mehr zu erreichen.")]); expect(sicht.hinweis).toBe("Die Anfahrt ist abgezogen: 1 Schicht ist nicht mehr zu erreichen.");
  });
  it("ein Bett nur, wo die Fahrt lang oder unbekannt ist : kurz bekannt, kein « Bett suchen », nirgends", () => {
    const v = V(), o1 = v.optionen[0], bett = { schichtId: MORGEN.schichtId, personId: "p3", text: `Bett suchen für „Süd“, ${tag(MORGEN)}`, zuBestaetigen: ["noch kein Bett gefunden"] }, hand = { text: `Unterkunft suchen für „Süd“, ${tag(MORGEN)}.`, profil: "unterkunft" }, mit = { ...v, optionen: [{ ...o1, schritte: [...o1.schritte.filter((s) => !/^Bett/.test(s.text)), bett], handarbeit: [...o1.handarbeit, hand] }] };
    const kurz = planNachAnfahrt(mit, wege([["p3", "Süd", 20]])).optionen[0]; expect(kurz.minutenGerettet).toBe(1380); expect(kurz.titel).toBe("3 Personen könnten einspringen"); expect(JSON.stringify([kurz.schritte, kurz.handarbeit])).not.toMatch(/Bett|Unterkunft/); expect(kurz.anfahrt).toBeUndefined();
    const spaet = "„Süd“, Mo 28.12.2026, 22:00–06:00 Uhr", danach = { ...mit, optionen: [{ ...mit.optionen[0], schritte: [...mit.optionen[0].schritte, { schichtId: "w53|1|0", personId: "p3", text: `Bett suchen für ${spaet}`, zuBestaetigen: [] }], handarbeit: [hand, { text: `Unterkunft suchen für ${spaet}.`, profil: "unterkunft" }] }] };   // nach Sonntag : dieselbe Regel
    expect(JSON.stringify(planNachAnfahrt(danach, wege([["p3", "Süd", 20]])).optionen[0])).not.toMatch(/Bett|Unterkunft/);
    for (const W of [wege([["p3", "Süd", 400]]), wege([["p3", "Süd", 150]]), wege([["p1", "Nord", 5]]), { ...wege([["p3", "Süd", 60]]), bett: { km: 50, min: 180 } }]) { const o = planNachAnfahrt(mit, W).optionen[0]; expect(JSON.stringify([o.schritte, o.handarbeit]), JSON.stringify(W)).toMatch(/Bett suchen.*Unterkunft suchen/); }
    expect(planNachAnfahrt(mit, wege([["p1", "Nord", 9000], ["p2", "Süd", 9000], ["p3", "Süd", 20]]), { um: J - 9e4 }).optionen[0].minutenGerettet).toBe(1380);   // eine kommende Woche : bis dahin kommt jeder an
  });
  it("nichts abzuziehen, keine Entfernung gelesen, nicht einzeln gelesen : dasselbe Objekt", () => { const v = V(); for (const W of [null, wege([]), wege([["p1", "Nord", 1], ["p2", "Süd", 1], ["p3", "Süd", 1]].slice(1))]) expect(planNachAnfahrt(v, W)).toBe(v); const u = { ...v, woche: undefined }; expect(planNachAnfahrt(u, wege([["p1", "Nord", 900]]))).toBe(u); expect(planNachAnfahrt(null, wege([]))).toBe(null); });
  it("niemand kommt mehr an : kein Vorschlag, und der Grund steht da", () => { const n = planNachAnfahrt(V(), wege([["p1", "Nord", 9000], ["p2", "Süd", 9000]])); expect(n.optionen).toEqual([]); expect(besterPlanSicht(n).art).toBe("bester"); expect(n.ueberblick).toBe("23 Std. sind offen. Niemand käme noch vor dem Ende der Schicht an."); });
  it("Groß und klein, Leerzeichen : dieselbe Baustelle ; die eigene Tankanfrage geht vor", () => { const w = wegLeser(wege([["p1", " NORD ", 50]], [["p1", "Nord", 100], ["p2", "nord", 25]])), m = (p, b) => (w(p, b) || { min: null }).min; expect([m("p1", "Nord"), m("p2", "Nord"), m("p3", "Nord"), m("p1", "Süd")]).toEqual([60, 30, 60, null]); });
  it("mit dem echten Rechner : alle Summen passen zusammen", () => {
    const stand = voll({ blocks: [kasten("Nord", [[0, "06:00-14:00"], [4, "06:00-14:00"]], [["SIPO", ""], ["SAKRA", ""]])] }), jetzt = berlinMinuten(MO, "07:00"), v = vorschlagen({ stand, heute: MO, jetzt, wege: null, gruppen: null }); expect(v.optionen.length).toBeGreaterThan(0);
    const leute = [...new Set(v.optionen[0].schritte.map((s) => s.personId))], ort = v.woche[0].baustelle, n = planAbJetzt(planNachAnfahrt(v, wege(leute.map((p) => [p, ort, 150])))), o = n.optionen[0]; expect(DO).toBeTruthy(); expect(o.minutenGerettet).toBeLessThan(v.optionen[0].minutenGerettet); expect(o.minutenGerettet + o.minutenOffen).toBe(v.optionen[0].minutenGerettet + v.optionen[0].minutenOffen); expect(o.woche.reduce((s, x) => s + x.minutenOffen, 0)).toBe(o.minutenOffen);
  });
});
