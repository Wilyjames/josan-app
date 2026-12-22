// PLAN 1222 · STUNDE — Unternehmen → Abteilung → Funktion → Ablauf → Schritt : exact à chaque étage, aucune heure deux fois.
import { describe, it, expect } from "vitest";
import { organisationBaum, baumPruefen, vorgangAus, OHNE_ABLAUF } from "../organisation.js";
import { minutenTeilen } from "../stand.js";
import { probeStand } from "../_probe.js";
import { FUNKTION_ABTEILUNG } from "../../../../../tagesbericht/zwillingLernenKomplett.js";
const funktionen = Object.entries(FUNKTION_ABTEILUNG).map(([id, abteilung]) => ({ id, label: id, abteilung }));
const V = (id, funktion, schichten, frist, nr = 1) => ({ id, name: `Ablauf ${id}`, ablauf: id, funktion, profile: [], schritt: { nr, titel: `Schritt ${nr}` }, frist, schichten });
const blaetter = (k, f = (x) => x) => (k.kinder.length ? k.kinder.flatMap((x) => blaetter(x, f)) : [f(k)]);
const finde = (k, key) => (k.key === key ? k : k.kinder.map((x) => finde(x, key)).find(Boolean));

describe("l'arbre de l'organisation", () => {
  it("exact à chaque étage ; les Abteilungen sont celles de summe.organisation", () => {
    const s = probeStand(); const b = organisationBaum(s, { vorgaenge: [V("a", "fuhrpark_uebergabe", ["s03"], "2026-12-20"), V("b", "verwaltung", ["s05"], "2026-12-21", 3)], funktionen });
    expect(baumPruefen(b)).toEqual([]); expect(b.stunden).toBe(s.summe.verlust);
    expect(Object.fromEntries(b.kinder.map((x) => [x.key, x.stunden]))).toEqual(Object.fromEntries(s.summe.organisation.je.map((x) => [x.profil, x.stunden])));
    expect(finde(b, "verwaltung").kinder[0].kinder[0].kinder[0]).toMatchObject({ art: "schritt", label: "Schritt 3", stunden: 8 });
    expect(finde(b, "v:b")).toMatchObject({ art: "aufgabe", label: "Aufgabe · Frist 21.12.2026", stunden: 8, kinder: [] });
    expect(Math.round(blaetter(b, (x) => x.stunden).reduce((a, x) => a + x, 0) * 100)).toBe(s.summe.verlust * 100);
  });
  it("deux Abläufe sur la même Schicht : comptée une fois, chez le plus en retard ; l'autre est nommé", () => {
    const b = organisationBaum(probeStand(), { vorgaenge: [V("neu", "verwaltung", ["s05"], "2026-12-23"), V("alt", "verwaltung", ["s05"], "2026-12-10")], funktionen });
    expect(baumPruefen(b)).toEqual([]); const v = finde(b, "verwaltung"); expect(v.stunden).toBe(8);
    expect(finde(v, "a:alt").kinder[0].auchBetroffen).toEqual(["Ablauf neu"]); expect(finde(v, "a:neu")).toBeUndefined();
  });
  it("les signaux du jour : à leur Schritt, sans heures ; messages pas lus = null, lus = un nombre ; ceux sans Ablauf chez l'Abteilung", async () => {
    const { planspielPlan, SIGNALE, SIGNALE_V2_SCHALTER } = await import("../../../../../signale1216/signalPlan.js");
    const plan = planspielPlan({ [SIGNALE_V2_SCHALTER]: "an" }), ziel = SIGNALE.find((x) => x.typ === "kraftstoff_anfrage"), [abl, nr] = ziel.ablauf.split("#");
    const v = V(abl, "verwaltung", ["s05"], "2026-12-23", Number(nr)), bau = (offen) => organisationBaum(probeStand(), { vorgaenge: [v], funktionen, signale: plan, offen });
    const b = bau({ kraftstoff_anfrage: 4 }), s = finde(b, `s:${nr}`); expect(baumPruefen(b)).toEqual([]); expect(s.stunden).toBe(8);
    expect(s.signale.find((x) => x.typ === "kraftstoff_anfrage")).toMatchObject({ name: "Neue Tankanfrage", kanal: "sofort", offen: 4 });
    expect(finde(bau(null), `s:${nr}`).signale.every((x) => x.offen === null)).toBe(true);
    expect(finde(bau({}), `s:${nr}`).signale.find((x) => x.typ === "kraftstoff_anfrage").offen).toBe(0);
    // chacun des signaux du catalogue a sa place : une étape, chaque étape, ou une Abteilung
    const { signaleAmSchritt } = await import("../organisation.js");
    for (const x of plan.filter((y) => y.ablauf && y.ablauf !== "*")) { const [a, n] = x.ablauf.split("#"); expect(signaleAmSchritt(plan, a, Number(n), "chefin").some((y) => y.typ === x.typ), x.typ).toBe(true); }
    expect(plan.filter((x) => !x.ablauf).every((x) => x.profile.length > 0)).toBe(true);
  });
  it("sans Ablauf : la ligne « Kein laufender Ablauf » ; Abläufe pas lus : dit ; état pas lu : null", () => {
    const b = organisationBaum(probeStand(), { vorgaenge: [], funktionen }); expect(baumPruefen(b)).toEqual([]);
    expect(b.kinder.every((x) => x.kinder[0].label === OHNE_ABLAUF)).toBe(true);
    expect(organisationBaum(probeStand(), {}).kinder[0].kinder[0].label).toBe("Abläufe nicht gelesen");
    expect(organisationBaum({ summe: { verlust: null } })).toBe(null);
  });
  it("une perte sans Schicht et un arrondi restent visibles", () => {
    const s = probeStand(); s.summe.verlust += 5.1; s.summe.organisation.ohneSchicht = [{ profil: "projektmanager", text: "„Bilanz“: nicht je Schicht gemessen", stunden: 5 }]; s.summe.organisation.rest = 0.1; s.summe.organisation.gruende = [{ text: "Rundung", stunden: 0.1 }];
    const b = organisationBaum(s, { funktionen }); expect(baumPruefen(b)).toEqual([]);
    expect(finde(b, "projektmanager").stunden).toBe(5); expect(finde(b, "rest:unternehmen")).toMatchObject({ label: "Rundung", stunden: 0.1 });
  });
  it("la preuve voit une faute ; un point des Abläufe se lit", () => {
    const b = organisationBaum(probeStand(), { funktionen }); b.kinder[0].stunden += 1; expect(baumPruefen(b).length).toBeGreaterThan(0);
    expect(vorgangAus({ id: "1", name: "N", ablauf: "x", schritt: { nr: 2, titel: "T", funktion: "verwaltung", profile: ["verwaltung"] }, frist: { tag: "2026-12-20" }, stunden: { schichten: ["s05"] } })).toEqual({ id: "1", name: "N", ablauf: "x", funktion: "verwaltung", profile: ["verwaltung"], schritt: { nr: 2, titel: "T" }, frist: "2026-12-20", schichten: ["s05"] });
  });
  it("minutenTeilen : exact", () => { for (const [m, l] of [[480, [2.7, 2.7, 2.7]], [465, [1, 1]], [7, [1, 1, 1]], [5, []], [5, [0, 0]]]) { const r = minutenTeilen(m, l); expect(r.reduce((a, x) => a + x, 0)).toBe(l.length ? m : 0); } });
});
