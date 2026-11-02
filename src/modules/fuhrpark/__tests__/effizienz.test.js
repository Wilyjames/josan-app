// ============================================================
//  FAHRZEUG-EFFIZIENZ — Konzept Optimierung 08.08 §4.1 au banc.
//  L'exemple du concept : « DA-AB 4003 · Auslastung hoch ·
//  Kraftstoffverbrauch ungewöhnlich · Reparaturkosten hoch ·
//  Kosten pro km über Durchschnitt → technische Prüfung ».
//  Plus les cinq motifs de « véhicule inutile » et l'attribution.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugEffizienz, EFFIZIENZ_WORT, EFFIZIENZ_REGELN_STANDARD,
  effizienzRegelnMitStandard, unnoetigeFahrzeuge, fahrzeugEmpfehlung } from "../effizienz.js";

const FZ = (id, o = {}) => ({ id, kennzeichen: id.toUpperCase(), typ: "auto",
  sitze: 5, verbrauch: 8, ...o });

describe("§4.1 — le score d'un véhicule", () => {
  it("bien utilisé, sobre, peu cher : wirtschaftlich", () => {
    const e = fahrzeugEffizienz(FZ("da-1"), { periodeTage: 30, einsatzTage: 24,
      km: 2400, liter: 180, kostenMonat: 600, pannen: 0, personenSchnitt: 4 });
    expect(e.stufe).toBe("wirtschaftlich");
    expect(e.auslastung).toBe(0.8);
    expect(e.kmProTag).toBe(100);
    expect(e.kostenProKm).toBe(0.25);
  });

  it("l'exemple du concept : consommation inhabituelle + coût au km élevé", () => {
    const e = fahrzeugEffizienz(FZ("da-ab-4003", { verbrauch: 8 }),
      { periodeTage: 30, einsatzTage: 25, km: 800, liter: 96, kostenMonat: 1200,
        pannen: 3, personenSchnitt: 1 });
    expect(e.verbrauchEcht, "12 l/100 contre 8 de norme").toBe(12);
    const gruende = e.punkte.map((p) => p.grund).join(" · ");
    expect(gruende).toContain("50 % darüber");
    expect(gruende).toContain("3 Pannen");
    expect(e.stufe === "pruefen" || e.stufe === "unwirtschaftlich").toBe(true);
  });

  it("des euros par mois sans un kilomètre : le pire cas, nommé", () => {
    const e = fahrzeugEffizienz(FZ("x"), { periodeTage: 30, einsatzTage: 0,
      km: 0, kostenMonat: 900 });
    expect(e.stufe).toBe("unwirtschaftlich");
    expect(e.punkte.map((p) => p.grund).join(" ")).toContain("ohne einen gefahrenen Kilometer");
  });

  it("un chiffre absent ne se devine pas — le critère se tait", () => {
    const e = fahrzeugEffizienz(FZ("x", { verbrauch: 0 }), { periodeTage: 30, einsatzTage: 15 });
    expect(e.verbrauchEcht).toBe(null);
    expect(e.kostenProKm).toBe(null);
    expect(e.sitzQuote).toBe(null);
  });

  it("les seuils se règlent — rien n'est codé en dur", () => {
    const daten = { periodeTage: 30, einsatzTage: 12, km: 600, kostenMonat: 300 };
    expect(fahrzeugEffizienz(FZ("x"), daten).auslastung).toBe(0.4);
    const streng = fahrzeugEffizienz(FZ("x"), daten, { auslastungNiedrig: 0.5 });
    expect(streng.punkte.some((p) => p.grund.includes("kaum genutzt"))).toBe(true);
    expect(effizienzRegelnMitStandard({ auslastungNiedrig: 0.5 }).pannenViel)
      .toBe(EFFIZIENZ_REGELN_STANDARD.pannenViel);
  });

  it("les quatre mots du score existent", () => {
    expect(Object.values(EFFIZIENZ_WORT)).toContain("Unwirtschaftlich");
  });
});

describe("§4.1 — les cinq motifs de « véhicule inutile »", () => {
  it("① affecté mais peu utilisé — avec l'économie chiffrée", () => {
    const u = unnoetigeFahrzeuge([FZ("a")], { a: { periodeTage: 30, einsatzTage: 4,
      km: 200, kostenMonat: 800 } });
    const x = u.find((y) => y.typ === "kaum_genutzt");
    expect(x.ersparnisMonat).toBe(800);
    expect(x.empfehlung).toContain("abziehen");
  });
  it("② des trajets à une seule personne → Fahrgemeinschaft à examiner", () => {
    const u = unnoetigeFahrzeuge([FZ("a")], { a: { periodeTage: 30, einsatzTage: 20,
      km: 1000, alleinFahrten: 6, personenSchnitt: 1 } });
    expect(u.find((y) => y.typ === "allein_gefahren").empfehlung).toContain("Fahrgemeinschaft");
  });
  it("③ deux véhicules sur la même Baustelle pour des gens qui tiennent dans un", () => {
    const u = unnoetigeFahrzeuge([FZ("a", { sitze: 8 }), FZ("b", { sitze: 5 })], {
      a: { periodeTage: 30, einsatzTage: 20, km: 900, personenSchnitt: 3, baustellenTage: { "Speyer Bf": 20 } },
      b: { periodeTage: 30, einsatzTage: 20, km: 900, personenSchnitt: 2, baustellenTage: { "Speyer Bf": 20 } } });
    const x = u.find((y) => y.typ === "doppelt_auf_baustelle");
    expect(x.text).toContain("5 Personen");
    expect(x.text).toContain("8 Plätze");
  });
  it("④ capacité largement inutilisée → un plus petit véhicule", () => {
    const u = unnoetigeFahrzeuge([FZ("bus", { typ: "bus", sitze: 9 })], {
      bus: { periodeTage: 30, einsatzTage: 20, km: 1500, personenSchnitt: 2 } });
    expect(u.find((y) => y.typ === "zu_gross").empfehlung).toContain("kleineres");
  });
  it("⑤ coûteux sans activité", () => {
    const u = unnoetigeFahrzeuge([FZ("a")], { a: { periodeTage: 30, einsatzTage: 0, km: 0, kostenMonat: 450 } });
    expect(u.some((y) => y.typ === "kosten_ohne_aktivitaet")).toBe(true);
  });
  it("un parc sain ne produit AUCUN constat", () => {
    expect(unnoetigeFahrzeuge([FZ("a")], { a: { periodeTage: 30, einsatzTage: 25,
      km: 2000, kostenMonat: 500, personenSchnitt: 4, baustellenTage: { "Speyer Bf": 25 } } })).toEqual([]);
  });
});

describe("§4.1 — l'attribution recommandée", () => {
  const PARC = [FZ("klein", { sitze: 5, verbrauch: 6 }),
    FZ("bus", { typ: "bus", sitze: 9, verbrauch: 12 }),
    FZ("kaputt", { sitze: 5, verbrauch: 6 })];
  const sperre = (f) => (f.id === "kaputt" ? "TÜV abgelaufen" : null);

  it("7 personnes : seul le bus rentre — le petit est écarté, pas classé dernier", () => {
    const r = fahrzeugEmpfehlung(PARC, { personen: 7 }, { sperreFn: sperre });
    expect(r.map((x) => x.fahrzeugId)).toEqual(["bus"]);
  });
  it("3 personnes sur 200 km : le plus sobre gagne, la raison est dite", () => {
    const r = fahrzeugEmpfehlung(PARC, { personen: 3, distanzKm: 200 }, { sperreFn: sperre });
    expect(r[0].fahrzeugId).toBe("klein");
    expect(r[0].text).toContain("l für 200 km");
  });
  it("un véhicule bloqué (TÜV/Werkstatt) ne se propose JAMAIS", () => {
    const r = fahrzeugEmpfehlung(PARC, { personen: 2 }, { sperreFn: sperre });
    expect(r.some((x) => x.fahrzeugId === "kaputt")).toBe(false);
  });
  it("du matériel à transporter privilégie le grand", () => {
    const r = fahrzeugEmpfehlung(PARC, { personen: 4, material: true }, { sperreFn: sperre });
    expect(r[0].gruende.join(" ")).toContain("Material");
  });
  it("un véhicule déjà pris sur la période est hors course", () => {
    const r = fahrzeugEmpfehlung(PARC, { personen: 2 },
      { sperreFn: sperre, frei: (f) => f.id !== "klein" });
    expect(r.some((x) => x.fahrzeugId === "klein")).toBe(false);
  });
});
