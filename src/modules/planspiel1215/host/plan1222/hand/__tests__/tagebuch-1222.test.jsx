import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { messungAus, messungMerken, tagebuchAus, wirkung } from "../tagebuch.js";
import { objektVon } from "../objekt.js";
import teil from "../teil.js";
import HandGesten from "../HandGesten.jsx";
import { handPlan, handAusfuehren, handZurueck } from "../index.js";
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
  it("un geste direct laisse aussi sa ligne", async () => { const w = falscheWelt(); await handAusfuehren(await handPlan([A.aufgabe], { porten: w.p }), { ja: true, porten: w.p }); expect(w.ruf.at(-1)[1]).toMatchObject({ aktion: "planspiel_geste", nachher: "ganz" }); });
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
