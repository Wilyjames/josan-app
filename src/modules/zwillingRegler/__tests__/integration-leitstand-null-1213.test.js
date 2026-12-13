// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUTS N° 2 ET 3 (clé zwilling:leitstand_voll_1213).
//   ② Regler › Glieder (zwilling:regler_premium_1213, lu depuis l'historique du Leitstand) : « Durchgeführt 0 % …
//      Bilanz 0 % », « Jetzt zuerst : Durchgeführt −97 Pkt. ». L'historique garde null pour un maillon non mesuré, et
//      `num(null)` valait 0 (Number("") = 0). Un maillon jamais mesuré devenait le pire maillon.
//   ③ Lage › Leitstand, tuiles : « Bedingungen 0 h · 1 offen » — un cas ouvert sans Schicht reliée (stunden null)
//      était additionné comme 0 h. Désormais : le nombre de Fälle, « ohne Stundenbezug ».
//   Chaque défaut a son témoin : l'entrée qui le déclenchait, et la valeur mesurée qui, elle, reste un chiffre.
// ============================================================
import { describe, it, expect } from "vitest";
import { anteileAusHistorie, sollBewertung } from "../leitstand/kette.js";
import { gliederZiele, gesamtZiel } from "../reglerPremium/modellVoll.js";
import { zustandKacheln } from "../leitstand/ausnahmen.js";

const zeilen = (montag, werte) => Object.entries(werte).map(([glied, stunden]) => ({ montag, glied: Number(glied), stunden }));

describe("② l'historique : null reste « nicht gemessen »", () => {
  const H = [...zeilen("2026-11-30", { 1: 68, 2: 53, 3: 7.5, 4: null, 5: null, 6: null, 7: null })];
  it("aucune part n'est inventée pour un maillon null", () => {
    const a = anteileAusHistorie(H);
    expect(a[2]).toEqual([53 / 68]);
    expect(a[3]).toEqual([7.5 / 68]);
    for (const nr of [4, 5, 6, 7]) expect(a[nr], `maillon ${nr}`).toBeUndefined();
  });
  it("Regler › Glieder : les maillons null sont ungemessen, le pire maillon est un maillon MESURÉ", () => {
    const soll = { 2: { wert: 1 }, 3: { wert: 0.97 }, 4: { wert: 0.97 }, 5: { wert: 0.95 }, 6: { wert: 0.95 }, 7: { wert: 0.95 } };
    const m = gliederZiele(anteileAusHistorie(H), soll);
    expect(m.ungemessen.map((g) => g.nr)).toEqual([4, 5, 6, 7]);
    expect(m.engpass).toBe(3);
    expect(m.glieder.find((g) => g.nr === 4).ist).toBeNull();
  });
  it("le Gesamtziel n'affiche pas 0 % quand Bilanz n'est pas mesurée", () => {
    const g = gesamtZiel(anteileAusHistorie(H), []);
    expect(g.bis).toBe(3);   // « bis „Bestätigt“ », le dernier maillon mesuré
    expect(g.ist).toBeGreaterThan(0);
  });
  it("témoin : un 0 mesuré reste 0 (une vraie perte totale)", () => {
    const a = anteileAusHistorie(zeilen("2026-11-30", { 1: 68, 4: 0, 5: "0" }));
    expect(a[4]).toEqual([0]);
    expect(a[5]).toEqual([0]);
    expect(a[6]).toBeUndefined();
  });
  it("témoin : « » et null ne comptent pas dans l'atteignable", () => {
    expect(sollBewertung([null, "", 0.5, 0.6, 0.7, 0.8], 0.9).wochen).toBe(4);
  });
});

describe("③ les tuiles : des cas sans heure reliée ne font pas « 0 h »", () => {
  const kette = { glieder: [], luecke: 10, engpass: null };
  it("Bedingungen : 1 Fall, ohne Stundenbezug", () => {
    const k = zustandKacheln({ kette, bed: [{ key: "fahrzeug", faelle: 1, stunden: null }, { key: "material", faelle: 0, stunden: null }], aus: [] });
    const b = k.find((x) => x.key === "bedingungen");
    expect(b.wert).toBe("1 Fall");
    expect(b.einheit).toBe("");
    expect(b.unter).toBe("1 offen · ohne Stundenbezug");
  });
  it("Ausnahmen : 3 Fälle, ohne Stundenbezug", () => {
    const k = zustandKacheln({ kette, bed: [], aus: [{ regel: "x", faelle: 2, stunden: null }, { regel: "y", faelle: 1, stunden: null }] });
    const a = k.find((x) => x.key === "ausnahmen");
    expect(a.wert).toBe("3 Fälle");
    expect(a.unter).toBe("2 mit Handlung · ohne Stundenbezug");
  });
  it("témoin : avec des heures reliées, la tuile reste en heures (et rien d'ouvert = 0 h « alle in Ordnung »)", () => {
    const k = zustandKacheln({ kette, bed: [{ key: "fahrzeug", faelle: 1, stunden: 8 }, { key: "material", faelle: 2, stunden: null }], aus: [] });
    expect(k.find((x) => x.key === "bedingungen")).toMatchObject({ wert: 8, einheit: "h", unter: "2 offen" });
    const leer = zustandKacheln({ kette, bed: [{ key: "fahrzeug", faelle: 0, stunden: null }], aus: [] });
    expect(leer.find((x) => x.key === "bedingungen")).toMatchObject({ wert: 0, einheit: "h", unter: "alle in Ordnung" });
    expect(leer.find((x) => x.key === "ausnahmen")).toMatchObject({ wert: 0, einheit: "h", unter: "keine offene Ausnahme" });
  });
});
