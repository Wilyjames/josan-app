// C2-SOLVEUR (lot F1, LISTE-RESTE §F) — concept 5.1 · 7.3 · 8.4 : n° d'inventaire et durée de trajet comme domaines de
// gesamtPruefen, derrière concept:v2_modell_1218 (welt.modell). ① sans welt.modell : aucun domaine nouveau (le témoin figé
// de la clé AUS est prouvé par gesamt-modell-1218) ; ② welt.modell sans demande : rien ne change ; ③ cas chiffrés.
import { describe, it, expect } from "vitest";
import { gesamtPruefen } from "../gesamt.js";
import { inventarDomaene, anfahrtDomaene } from "../modellRessourcen.js";
import { welt09, NACHT } from "./_welt09.js";

const je = (r, id) => r.jeEngagement.find((x) => x.engagementId === id);
const mit = (extra = {}, engExtra = {}) => { const w = welt09(); w.engagements = w.engagements.map((e) => ({ ...e, ...(engExtra[e.engagementId] || {}) })); return { ...w, ...extra }; };
const U = (inventarNr, e = {}) => ({ inventarNr, artikel: "Messgerät", ort: "C", zustand: "einsatzbereit", ...e });

describe("① ② sans demande : rien ne change", () => {
  it("sans welt.modell : aucun domaine inventar/anfahrt", () => {
    const r = gesamtPruefen(welt09());
    expect(r.jeEngagement.every((x) => !("inventar" in x.domaene) && !("anfahrt" in x.domaene))).toBe(true);
  });
  it("welt.modell posé sans inventaire demandé ni trajet : mêmes verdicts qu'avec un modell vide", () => {
    const a = gesamtPruefen(mit({ modell: {} })), b = gesamtPruefen(mit({ modell: { inventar: [U("I-1")], fahrzeiten: [] } }));
    expect(b).toEqual(a);
    expect(a.jeEngagement.every((x) => !("inventar" in x.domaene) && !("anfahrt" in x.domaene))).toBe(true);
  });
  it("inventaire demandé sans welt.modell : ignoré (clé AUS)", () => {
    const r = gesamtPruefen(mit({}, { C: { inventar: [{ artikel: "Messgerät", anzahl: 1 }] } }));
    expect("inventar" in je(r, "C").domaene).toBe(false);
  });
});

describe("③ concept 5.1 — inventaire par numéro", () => {
  const eng = { C: { inventar: [{ artikel: "Messgerät", anzahl: 1 }] }, B: { inventar: [{ artikel: "Messgerät", anzahl: 1 }] } };
  it("inventaire non lu → zu bestätigen, jamais bereit", () => {
    const d = je(gesamtPruefen(mit({ modell: {} }, eng)), "C").domaene.inventar;
    expect(d.zustand).toBe("zu_bestaetigen");
    expect(d.gruende[0].text).toBe("Inventar nicht gelesen");
  });
  it("une unité pour deux chantiers simultanés : le protégé (B) la prend, C manque 1 → nicht möglich, exposé une fois", () => {
    const r = gesamtPruefen(mit({ modell: { inventar: [U("I-1")] } }, eng));
    expect(je(r, "B").domaene.inventar).toMatchObject({ zustand: "zu_bestaetigen", gewaehlt: ["I-1"] });   // steht in C – Transport bestätigen
    expect(je(r, "C").domaene.inventar).toMatchObject({ zustand: "nicht_moeglich", gewaehlt: [], fehlend: [{ artikel: "Messgerät", anzahl: 1 }] });
    expect(je(r, "C").zustand).toBe("nicht_moeglich");
    expect(je(r, "C").luecken.some((f) => f.domaene === "inventar")).toBe(true);
  });
  it("défectueuse jamais prise ; retour + contrôle + transport après le début → jamais prise", () => {
    const d = inventarDomaene([{ engagementId: "C", baustelle: "C", segment: NACHT, inventar: [{ artikel: "Messgerät", anzahl: 2 }] }],
      { inventar: [U("I-1", { zustand: "defekt" }), U("I-2", { rueckgabe: { erwartet: NACHT.von - 60, pruefungMin: 30, transportMin: 45 } }), U("I-3")] }).get("C");
    expect(d.gewaehlt).toEqual(["I-3"]);
    expect(d.zustand).toBe("nicht_moeglich");
  });
});

describe("③ concept 7.3 · 8.4 — durée de trajet et prise de poste", () => {
  const F = [{ von: "Lager", nach: "C", minuten: 90, quelle: "planwert", stand: "2026-11-01" }, { von: "Lager", nach: "C", minuten: 120, quelle: "gemessen", stand: "2026-12-01" }];
  it("mesurée (120 min) prime sur le Planwert (90) : libre 180 min avant → bereit ; 100 min avant → nicht möglich", () => {
    const d = anfahrtDomaene([{ engagementId: "C", baustelle: "C", segment: NACHT }],
      { fahrzeiten: F, anfahrten: [{ engagementId: "C", wer: "p1", von: "Lager", frei: NACHT.von - 180 }, { engagementId: "C", wer: "p2", von: "Lager", frei: NACHT.von - 100 }] }).get("C");
    expect(d.jeWer.map((x) => [x.wer, x.zustand])).toEqual([["p1", "bereit"], ["p2", "nicht_moeglich"]]);
    expect(d.jeWer[0].fahrzeit).toMatch(/^2 Std\. \(gemessen, Stand 01\.12\.2026\)$/);
    expect(d.zustand).toBe("nicht_moeglich");
  });
  it("aucune durée connue → « Fahrzeit nicht gemessen », zu bestätigen (jamais « possible »)", () => {
    const r = gesamtPruefen(mit({ modell: { fahrzeiten: [], anfahrten: [{ engagementId: "A", wer: "p1", von: "Lager", frei: NACHT.von - 600 }] } }));
    expect(je(r, "A").domaene.anfahrt).toMatchObject({ zustand: "zu_bestaetigen" });
    expect(je(r, "A").domaene.anfahrt.gruende[0].text).toMatch(/Fahrzeit nicht gemessen/);
    expect(je(r, "A").zustand).not.toBe("bereit");
  });
  it("préparation lue (30 min) : libre 140 min avant, trajet 120 → nicht möglich", () => {
    const d = anfahrtDomaene([{ engagementId: "C", baustelle: "C", segment: NACHT }],
      { fahrzeiten: F, vorbereitungMin: 30, anfahrten: [{ engagementId: "C", wer: "p1", von: "Lager", frei: NACHT.von - 140 }] }).get("C");
    expect(d.zustand).toBe("nicht_moeglich");
  });
});
