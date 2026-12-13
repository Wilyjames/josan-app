// ============================================================
//  t7 · Q5 (13.12.2026) — lignes 332, 336, 337 (concept ch. 12) : tempo.js, PUR. Monde inventé.
//   ① 332 la vitesse Entreprise : un mois = ses semaines (mois du jeudi) ; part = Σ dernier maillon mesuré / Σ maillon 1 ;
//      « Bilanz » non mesurée est dite (bilanzGemessen faux), jamais remplacée par un chiffre ; mois en cours non clos
//   ② 336 le Soll descend : Soll général → mois (h) → semaine par projet (h) → jour par maillon/profil (h) → Schichten à confirmer
//   ③ 337 la boucle lente : prévision d'avant le mois contre l'Ist ; seuil corrigé ; proposer : premier Soll, resserrer un Soll
//      tenu (au plus +2 points), ramener un Soll jamais tenu deux mois en nommant le goulot ; rien sans 4 semaines
// ============================================================
import { describe, it, expect } from "vitest";
import { monatsTempo, sollKaskade, monatsLernen, monatDerWoche, wochenAusZeilen, Q5_T7_SCHALTER } from "../tempo.js";

// une semaine close : maillons 1..5 mesurés (6 et 7 « nicht gemessen ») ; v = part qui arrive au maillon 5
const woche = (montag, b, v, m3 = 0.98) => [
  { montag, glied: 1, stunden: b }, { montag, glied: 2, stunden: b }, { montag, glied: 3, stunden: Math.round(b * m3 * 10) / 10 },
  { montag, glied: 4, stunden: Math.round(b * Math.max(v, Math.min(m3, 0.97)) * 10) / 10 }, { montag, glied: 5, stunden: Math.round(b * v * 10) / 10 },
  { montag, glied: 6, stunden: null }, { montag, glied: 7, stunden: null }];
// octobre (4 sem.), novembre (4 sem.), début décembre (1 sem.)
const ZEILEN = [
  ...woche("2026-09-28", 100, 0.90), ...woche("2026-10-05", 100, 0.92), ...woche("2026-10-12", 100, 0.94), ...woche("2026-10-19", 100, 0.93),
  ...woche("2026-10-26", 100, 0.95), ...woche("2026-11-02", 100, 0.96), ...woche("2026-11-09", 100, 0.96), ...woche("2026-11-16", 100, 0.95),
  ...woche("2026-11-23", 200, 0.96), ...woche("2026-11-30", 100, 0.97),
];

describe("Q5 · 332 — la vitesse Entreprise (mois)", () => {
  it("clé et règle du mois (le jeudi)", () => {
    expect(Q5_T7_SCHALTER).toBe("zwilling:q5_t7_1213");
    expect(monatDerWoche("2026-09-28")).toBe("2026-10");   // jeudi 01.10
    expect(monatDerWoche("2026-10-26")).toBe("2026-10");   // jeudi 29.10
    expect(monatDerWoche("2026-11-30")).toBe("2026-12");   // jeudi 03.12
    expect(wochenAusZeilen([{ montag: "x", glied: 1 }, { montag: "2026-11-02", glied: 9, stunden: 1 }])).toEqual([]);
  });
  it("part du mois jusqu'au dernier maillon mesuré ; Bilanz dite non mesurée ; mois en cours non clos", () => {
    const t = monatsTempo(ZEILEN, { heute: "2026-12-13" });
    expect(t.map((m) => [m.monat, m.wochen, m.beauftragt_h, m.bis, m.erreicht_h, m.anteil, m.bilanzGemessen, m.abgeschlossen])).toEqual([
      ["2026-10", 5, 500, 5, 464, 0.928, false, true],
      ["2026-11", 4, 500, 5, 479, 0.958, false, true],
      ["2026-12", 1, 100, 5, 97, 0.97, false, false],
    ]);
    expect(t[1]).toMatchObject({ name: "November 2026", bisLabel: "Nachgewiesen" });
    expect(monatsTempo([], {})).toEqual([]);
  });
  it("un maillon non mesuré une semaine du mois : la vitesse s'arrête au maillon mesuré partout", () => {
    const z = [...woche("2026-11-02", 100, 0.9), ...woche("2026-11-09", 100, 0.9).map((r) => (r.glied === 5 ? { ...r, stunden: null } : r))];
    expect(monatsTempo(z, { heute: "2026-12-13" })[0]).toMatchObject({ bis: 4, bisLabel: "Durchgeführt" });
  });
});

describe("Q5 · 336 — le Soll descend d'une vitesse à la suivante", () => {
  const monat = monatsTempo(ZEILEN, { heute: "2026-12-13" })[2];
  const SOLL = { 2: { wert: 1, quelle: "start" }, 3: { wert: 0.97, quelle: "start" }, 4: { wert: 0.97, quelle: "start" }, 5: { wert: 0.95, quelle: "start" } };
  const E = (iso, baustelle, stunden, geplant = true, unbestaetigt = false) => ({ iso, baustelle, stunden, geplant, e: { unbestaetigt } });
  const EINS = [E("2026-12-14", "Nord", 8), E("2026-12-14", "Nord", 8, true, true), E("2026-12-14", "Süd", 10), E("2026-12-14", "Süd", 6, false),
    E("2026-12-15", "Nord", 8)];
  it("Soll général de la Leitung → mois, projets, jour par profil, Schichten à confirmer", () => {
    const k = sollKaskade({ gesamt: { wert: 0.96, quelle: "leitung" }, monat, soll: SOLL, einsaetze: EINS, heute: "2026-12-14" });
    expect(k.gesamt).toEqual({ wert: 0.96, quelle: "leitung" });
    expect(k.unternehmen).toMatchObject({ anteil: 0.96, monat: "2026-12", beauftragt_h: 100, soll_h: 96, ist_h: 97, bis: 5, bisLabel: "Nachgewiesen" });
    expect(k.projekte).toEqual([{ baustelle: "Nord", beauftragt_h: 24, soll_h: 23 }, { baustelle: "Süd", beauftragt_h: 16, soll_h: 15.4 }]);
    expect(k.tag.basis_h).toBe(32);
    expect(k.tag.profile.map((p) => [p.nr, p.profil, p.anteil, p.soll_h])).toEqual([
      [2, "einsatzleiter", 1, 32], [3, "einsatzleiter", 0.97, 31], [4, "einsatzleiter", 0.97, 31], [5, "lnb", 0.96, 30.7]]);
    // 3 Schichten geplant aujourd'hui (la 4e est un Ausfall), 2 confirmées ; 97 % de 3 → 3 à confirmer, il en manque 1
    expect(k.schicht).toEqual({ schichten: 3, anteil: 0.97, mussBestaetigt: 3, bestaetigt: 2, fehlen: 1 });
  });
  it("sans Soll de la Leitung : le Soll déduit du dernier maillon, avec son origine ; sans rien : null", () => {
    const k = sollKaskade({ gesamt: null, monat, soll: SOLL, einsaetze: [], heute: "2026-12-14" });
    expect(k.gesamt).toEqual({ wert: 0.95, quelle: "start" });
    expect(k.schicht).toEqual({ schichten: 0, anteil: 0.97, mussBestaetigt: 0, bestaetigt: 0, fehlen: 0 });
    expect(sollKaskade({})).toBeNull();
  });
});

describe("Q5 · 337 — la cinquième boucle (mensuelle)", () => {
  it("prévision d'avant le mois contre l'Ist, seuil corrigé, resserrer un Soll tenu (≤ +2 points)", () => {
    const l = monatsLernen(ZEILEN, { gesamt: { wert: 0.94 }, heute: "2026-12-13" });
    expect(l.bis).toBe(5);
    expect(l.monate).toEqual([
      { monat: "2026-10", name: "Oktober 2026", prognose: null, ist: 0.928, abweichung_pkt: null, getroffen: null },   // moins de 4 semaines avant
      { monat: "2026-11", name: "November 2026", prognose: 0.935, ist: 0.958, abweichung_pkt: 2.3, getroffen: false },
    ]);
    expect(l.schwelle).toBe(0.96);
    expect(l.vorschlag).toMatchObject({ art: "anziehen", wert: 0.96 });
    expect(l.engpass).toMatchObject({ nr: 3, label: "Bestätigt", profil: "einsatzleiter" });
  });
  it("jamais tenu deux mois : ramener à l'atteignable en nommant le goulot ; sans Soll : un premier Soll", () => {
    const l = monatsLernen(ZEILEN, { gesamt: { wert: 0.99 }, heute: "2026-12-13" });
    expect(l.vorschlag.art).toBe("zuruecknehmen");
    expect(l.vorschlag.wert).toBe(0.96);
    expect(l.vorschlag.grund).toContain("Bestätigt");
    expect(monatsLernen(ZEILEN, { gesamt: null, heute: "2026-12-13" }).vorschlag).toMatchObject({ art: "erstes", wert: 0.96 });
    expect(monatsLernen(ZEILEN, { gesamt: { wert: 0.96 }, heute: "2026-12-13" }).vorschlag).toBeNull();   // ni tenu au-dessus, ni raté deux fois
  });
  it("rien sans mois clos ni maillon mesuré", () => {
    expect(monatsLernen(ZEILEN.filter((z) => z.montag >= "2026-11-30"), { heute: "2026-12-13" })).toBeNull();
    expect(monatsLernen([], {})).toBeNull();
  });
});
