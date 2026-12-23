import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { lehreAus, messungAus, messungMerken, tagebuchAus, wegMerken, wirkung } from "../tagebuch.js";
import { objektVon } from "../objekt.js";
import teil from "../teil.js";
import HandGesten from "../HandGesten.jsx";
import { handPlan, handAusfuehren, handZurueck } from "../index.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { falscheWelt, AKTIONEN as A } from "./_falsch.js";
import { probeStand } from "./_stand.js";

describe("hand — journal et effet réel", () => {
  it("la mesure n'a jamais le maillon 6 ; état absent → null", () => { expect(messungAus(null)).toBe(null); expect(messungAus({ kw: "KW 52", summe: { verlust: null } })).toBe(null); expect(messungAus(probeStand(100)).glieder.map((g) => g.nr)).toEqual([1, 2]); });
  it("un scénario laisse titre, attente et mesure ; l'effet se lit contre la même semaine", async () => {
    const w = falscheWelt(); messungMerken(probeStand(100));
    const p = await handPlan([A.ln], { porten: w.p, simuliertAm: "2026-12-22T07:00:00Z", titel: "LN eher holen", erwartetStunden: 16 }), e = await handAusfuehren(p, { ja: true, porten: w.p });
    await handZurueck(e, { porten: w.p });
    const log = w.ruf.filter((r) => r[0] === "verlauf").map((r, i) => ({ id: `e${i}`, ts: `2026-12-22T0${8 + i}:00:00Z`, ...r[1] }));
    expect(log.map((x) => x.aktion)).toEqual(["szenario_uebernommen", "szenario_zurueckgenommen"]);
    const t = tagebuchAus(log, messungAus(probeStand(88))); expect(t.map((x) => x.wort)).toEqual(["zurückgenommen", "übernommen"]);
    expect(t[1]).toMatchObject({ titel: "LN eher holen", wer: "Dora Leitung", schritte: "Leistungsnachweis anfordern", wirkung: { art: "besser", satz: expect.stringContaining("100 Std. → 88 Std., also 12 Std. weniger") } }); expect(t[1].wirkung.satz).toContain("Erwartet waren 16 Std. weniger");
    expect(wirkung(log[0], messungAus({ ...probeStand(88), kw: "KW 01" })).satz).toContain("nicht vergleichbar"); expect(wirkung(log[0], null).satz).toContain("nicht gelesen"); expect(wirkung({}, null).satz).toContain("nicht gemessen");
    expect(tagebuchAus(null)).toBe(null); messungMerken(null);
  });
  it("C4-PROGNOSE : la case du plan entre dans la ligne du Verlauf seulement clé AN, et sans nom", async () => {
    const zeile = async (an) => { schalterLeserSetzen(() => (an ? { "planspiel:ville_prognose_1222": "an" } : {})); try { const w = falscheWelt(); const e = await handAusfuehren(await handPlan([A.besetzen || A.ersatz], { porten: w.p, erwartetStunden: 8 }), { ja: true, porten: w.p }); return { e, d: w.ruf.find((r) => r[0] === "verlauf")[1].details }; } finally { schalterLeserSetzen(null); } };
    const aus = await zeile(false), an = await zeile(true); expect(aus.d.schritte.every((s) => Object.keys(s).join() === "art,stand")).toBe(true);
    expect(an.d.schritte[0].posten).toMatch(/^KW52\|\d+\|\d+\|\d+$/); expect({ ...an.d, schritte: null }).toEqual({ ...aus.d, schritte: null }); expect(JSON.stringify(an.d)).not.toMatch(/Beispiel|Muster/);
  });
  it("retour partiel : seules les étapes vraiment reprises sont nommées, et ce qui reste est dit", () => {
    const e = { id: "z", ts: "2026-12-22T09:00:00Z", aktion: "szenario_zurueckgenommen", akteur: "Dora Leitung", nachher: "teilweise", details: { titel: "Ausfall", schritte: [{ art: "plan.besetzen", stand: "zurueckgenommen" }, { art: "plan.besetzen", stand: "erledigt" }, { art: "plan.senden", stand: "ausgelassen" }] } };
    expect(tagebuchAus([e], null)[0]).toMatchObject({ wort: "teilweise zurückgenommen", schritte: "Person einplanen", offen: "1 Schritt bleibt bestehen.", wirkung: null });
  });
  it("Ersatz einsetzen ou Person einplanen : le même cas, la leçon revient", () => {
    const e = { id: "z", ts: "2026-12-22T09:00:00Z", ref: "r", aktion: "szenario_uebernommen", nachher: "ganz", details: { schritte: [{ art: "plan.besetzen", stand: "erledigt" }] } };
    expect(lehreAus([e], ["plan.ersatz", "plan.besetzen", "plan.senden"], null)).toMatchObject({ anzahl: 1, satz: expect.stringContaining("So wurde schon einmal entschieden, zuletzt am 22.12.2026.") }); expect(lehreAus([e], ["ln.anfordern"], null)).toBe(null);
  });
  it("un geste direct laisse aussi sa ligne", async () => { const w = falscheWelt(); await handAusfuehren(await handPlan([A.aufgabe], { porten: w.p }), { ja: true, porten: w.p }); expect(w.ruf.at(-1)[1]).toMatchObject({ aktion: "planspiel_geste", nachher: "ganz" }); });
  it("le chemin choisi entre au Verlauf avec sa raison ; sans lui, la trace d'hier à l'identique ; la reprise nomme le chemin", async () => {
    const w = falscheWelt(), weg = { titel: "Weg A: Berta Muster springt ein", grund: "Berta Muster hat frei, spart 120,50 € Fahrt." };
    const e = await handAusfuehren(await handPlan([{ art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster" } }], { porten: w.p, weg }), { ja: true, porten: w.p }), z = w.ruf.at(-1)[1];
    expect(z).toMatchObject({ aktion: "planspiel_geste", grund: "die Person hat frei, spart (Betrag) Fahrt.", details: { weg: "Weg A: die Person springt ein" } }); expect(JSON.stringify(z)).not.toMatch(/Berta|Anton|120/);
    await handZurueck(e, { porten: w.p }); expect(w.ruf.at(-1)[1]).toMatchObject({ aktion: "planspiel_geste_zurueck", details: { weg: "Weg A: die Person springt ein" } }); expect(w.ruf.at(-1)[1]).not.toHaveProperty("grund");
    const v = falscheWelt(); await handAusfuehren(await handPlan([A.aufgabe], { porten: v.p }), { ja: true, porten: v.p }); expect(v.ruf.at(-1)[1]).not.toHaveProperty("grund"); expect(v.ruf.at(-1)[1].details).not.toHaveProperty("weg");
    expect(wegMerken({ titel: "Weg B", grund: "Er ist krank" })).toEqual({ titel: "Weg B", grund: "" }); expect(wegMerken(null)).toEqual({ titel: "", grund: "" });
  });
  it("le point choisi → l'objet ; sans assez de champs : rien", () => {
    const f = () => ({ stammdaten: { mitarbeiter: [{ id: "m1", name: "Anton Beispiel" }] } });
    expect(objektVon({ wahl: "fahrzeug:f1" }, f)).toEqual({ typ: "fahrzeug", id: "f1" }); expect(objektVon({ wahl: "person:m1" }, f)).toMatchObject({ name: "Anton Beispiel" }); expect(objektVon({ wahl: "prof.fuhrpark" }, f)).toEqual({ typ: "profil", id: "fuhrpark" });
    expect(objektVon({ wahl: "schicht:s1" }, f)).toBe(null); expect(objektVon({ wahl: "g3" }, f)).toBe(null); expect(objektVon({ wahl: "g3", wahlObjekt: { typ: "schicht", id: "s" } }, f)).toEqual({ typ: "schicht", id: "s" });
    expect(teil.id).toBe("hand"); expect(Object.keys(teil.plaetze)).toEqual(["fiche", "unten"]);
  });
  it("HandGesten : AUS → rien ; AN → un bouton par geste", () => {
    const o = { typ: "fahrzeug", id: "f1" }, porten = falscheWelt().p;
    expect(renderToStaticMarkup(h(HandGesten, { objekt: o, porten, an: () => false }))).toBe(""); expect(renderToStaticMarkup(h(HandGesten, { objekt: o, porten, an: () => true }))).toContain("Fahrer zuordnen");
  });
});
