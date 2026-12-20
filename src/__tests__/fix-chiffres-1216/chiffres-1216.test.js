// ============================================================
//  FIX-CHIFFRES 16.12.2026 — hotfix:chiffres_1216 (B5, B4, G1, G2, G3, G12) : chaque chiffre juste clé AN, celui d'hier clé AUS.
//  Monde INVENTÉ (les nombres de l'audit 1), aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ausnahmenAnzeige, ausnahmenWeitere, stundenSumme, bilanzWartet, nichtSollStatus, chiffres1216An } from "../../lib/hotfixChiffres1216.js";
import { sollTage, periodenKennzahlen, teamKennzahlen } from "../../modules/tagesbericht/logic.js";
import { bilanzSchluss } from "../../modules/zwillingRegler/q1Konzept/q1Konzept.js";
import { zustandKacheln } from "../../modules/zwillingRegler/leitstand/ausnahmen.js";

const AN = () => schalterLeserSetzen(() => ({ "hotfix:chiffres_1216": "an" }));
const AUS = () => schalterLeserSetzen(() => ({}));
afterEach(() => schalterLeserSetzen(null));

describe("B5 · Sonderfälle : 22 règles, 6 montrées", () => {
  const alle = Array.from({ length: 22 }, (_, i) => ({ regel: `r${i}`, stunden: 8, faelle: 1 }));
  it("la liste affichée a 6 lignes et porte les 22 ; « und 16 weitere Regeln »", () => {
    const a = ausnahmenAnzeige(alle);
    expect(a).toHaveLength(6); expect(a.alle).toHaveLength(22); expect(Object.keys(a)).toHaveLength(6);
    expect(ausnahmenWeitere(a)).toBe("und 16 weitere Regeln (nach Stunden geordnet)");
    expect(ausnahmenWeitere(alle.slice(0, 3))).toBe("");
  });
  it("la tuile compte et somme les 22 quand on lui passe la liste complète (176 Std., 22 mit Handlung)", () => {
    const k = zustandKacheln({ kette: null, bed: [], aus: alle }).find((x) => x.key === "ausnahmen");
    expect(k.wert).toBe(176); expect(k.unter).toMatch(/^22 mit Handlung/);
  });
});

describe("G1 · G2 · jours dus", () => {
  // mercredi 16.12.2026 ; lundi 14 saisi, mardi 15 Urlaub, mercredi 16 (aujourd'hui) vide
  const tage = [{ datum: "2026-12-14", eintraege: [{ erledigt: "Montage Kabeltrasse" }] }, { datum: "2026-12-15", status: "urlaub" }, { datum: "2026-12-16", eintraege: [] }];
  it("AUS : 3 Soll-Tage (Urlaub compris, aujourd'hui compris), 2 erfasst", () => {
    AUS();
    const k = periodenKennzahlen(tage, "2026-12-14", "2026-12-18", { heute: "2026-12-16" });
    expect([k.soll, k.erfasst, k.offen]).toEqual([3, 2, 1]);
  });
  it("AN : 1 Soll-Tag (le lundi), 1 erfasst = 100 % ; heute offen à part (offen 1, dont 1 heute)", () => {
    AN();
    const k = periodenKennzahlen(tage, "2026-12-14", "2026-12-18", { heute: "2026-12-16" });
    expect([k.soll, k.erfasst, k.quote, k.offen, k.heuteOffen]).toEqual([1, 1, 1, 1, 1]);
    expect(sollTage("2026-12-14", "2026-12-18", { heute: "2026-12-16", tage })).toEqual(["2026-12-14"]);
  });
  it("AN : aujourd'hui déjà saisi compte (dû et fait)", () => {
    AN();
    const t2 = [...tage.slice(0, 2), { datum: "2026-12-16", eintraege: [{ erledigt: "Abnahme" }] }];
    const k = periodenKennzahlen(t2, "2026-12-14", "2026-12-18", { heute: "2026-12-16" });
    expect([k.soll, k.erfasst, k.offen, k.heuteOffen]).toEqual([2, 2, 0, 0]);
  });
  it("AN : l'équipe — 16 personnes × 11 jours clos, 44 saisis → 25 % (audit : 23 % à l'écran)", () => {
    AN();
    const jours = []; for (let d = 1; d <= 16; d += 1) { const iso = `2026-12-${String(d).padStart(2, "0")}`; const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); if (w >= 1 && w <= 5) jours.push(iso); }
    let rest = 44;
    const personen = Array.from({ length: 16 }, (_, i) => ({ profil_id: `p${i}`, funktionen: [{ gueltig_ab: "2026-01-01", gueltig_bis: null }],
      tage: jours.filter((d) => d < "2026-12-16").map((d) => ({ datum: d, n_erledigt: rest-- > 0 ? 1 : 0 })) }));
    const g = teamKennzahlen({ personen }, "2026-12-01", "2026-12-31", "2026-12-16").gesamt;
    expect(g.soll).toBe(176); expect(g.erfasst).toBe(44); expect(Math.round(g.quote * 100)).toBe(25); expect(g.heuteOffen).toBe(16);
    AUS();
    const a = teamKennzahlen({ personen }, "2026-12-01", "2026-12-31", "2026-12-16").gesamt;
    expect(a.soll).toBe(192); expect(Math.round(a.quote * 100)).toBe(23);
  });
  it("nichtSollStatus", () => { expect(["urlaub", "krank", "frei", "feiertag", "buero"].map(nichtSollStatus)).toEqual([true, true, true, true, false]); });
});

describe("G3 · une seule écriture du total", () => {
  it("279,25 Std. sur 37 jours, 25 sans heure → « mindestens 279,25 Std. » ; aucune heure → « — »", () => {
    expect(stundenSumme({ summe: 279.25, mit: 37, ohne: 25 }).text).toBe("mindestens 279,25 Std.");
    expect(stundenSumme({ summe: 279.25, mit: 37, ohne: 0 }).text).toBe("279,25 Std.");
    expect(stundenSumme({ summe: 0, mit: 0, ohne: 4 })).toEqual({ wert: null, text: "—", fuss: "nicht gemessen" });
  });
});

describe("G12 · Bilanz", () => {
  const fn = { projektSoll: () => ({ stunden: 1200 }), bilanzStunden: () => 0, zeitraum: () => ({ beginn: "2026-11-02", ende: "2027-02-26" }) };
  it("AUS : « Hält: 0 Std. von 1.200 Std. » ; AN : nicht gemessen, wartet auf den ersten LN", () => {
    AUS(); expect(bilanzSchluss([{ id: "p1", name: "Projekt A" }], "2026-12-16", fn)[0].urteil).toBe("haelt");
    AN(); const b = bilanzSchluss([{ id: "p1", name: "Projekt A" }], "2026-12-16", fn)[0];
    expect(b.urteil).toBe("nicht_gemessen"); expect(b.text).toMatch(/wartet auf den ersten LN/);
    expect(bilanzWartet({ verbraucht: 0, zeitAnteil: 0 })).toBe(false);
  });
});

describe("clé", () => {
  it("absente, « aus », « ja » : éteinte", () => {
    for (const v of [undefined, "aus", "ja"]) { schalterLeserSetzen(() => (v ? { "hotfix:chiffres_1216": v } : {})); expect(chiffres1216An()).toBe(false); }
  });
});
