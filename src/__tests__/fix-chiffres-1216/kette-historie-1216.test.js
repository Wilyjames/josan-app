// ============================================================
//  FIX-CHIFFRES 16.12.2026 — B1 (hotfix:kette_historie_1216) : l'historique de la Kette sans faux 0, réécrit < 21 jours.
//  Monde INVENTÉ. ① les semaines ouvertes ; ② sans wahr : 4–6 null ; ③ écrire / réécrire / laisser ; ④ clé AUS : la ligne
//  d'hier (vorwocheSichern n'appelle jamais korrigieren, écrit une fois).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { nachtragWochen, zeileOhneFalscheNull, unterschiede, historieNachtragen, quellenVoll, NACHTRAG_GRUND, ketteHistorieAn } from "../../lib/hotfixKetteHistorie1216.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { vorwocheSichern } from "../../modules/zwillingRegler/leitstand/laden.js";

afterEach(() => schalterLeserSetzen(null));

describe("B1 · semaines encore ouvertes à la saisie", () => {
  it("mercredi 16.12 : KW 50, 49, 48 (dimanche il y a 3, 10, 17 jours) ; pas KW 47", () => {
    expect(nachtragWochen("2026-12-16")).toEqual(["2026-12-07", "2026-11-30", "2026-11-23"]);
  });
  it("lundi 14.12 et dimanche 20.12 : KW 50, 49, 48 ; lundi 21.12 : KW 51, 50, 49", () => {
    expect(nachtragWochen("2026-12-14")).toEqual(["2026-12-07", "2026-11-30", "2026-11-23"]);
    expect(nachtragWochen("2026-12-20")).toEqual(["2026-12-07", "2026-11-30", "2026-11-23"]);
    expect(nachtragWochen("2026-12-21")).toEqual(["2026-12-14", "2026-12-07", "2026-11-30"]);
  });
  it("jour illisible : rien", () => { expect(nachtragWochen("")).toEqual([]); });
});

describe("B1 · aucun faux 0", () => {
  it("sans wahr lu, Durchgeführt/Nachgewiesen/Freigegeben → null", () => {
    expect(zeileOhneFalscheNull({ 1: 648, 2: 628, 3: 599, 4: 0, 5: 0, 6: 0, 7: null }, { wahrGelesen: false }))
      .toEqual({ 1: 648, 2: 628, 3: 599, 4: null, 5: null, 6: null, 7: null });
  });
  it("avec wahr : la ligne telle quelle (un vrai 0 jugé reste 0)", () => {
    expect(zeileOhneFalscheNull({ 1: 8, 4: 0 }, { wahrGelesen: true })).toEqual({ 1: 8, 4: 0 });
  });
  it("unterschiede : 0 → null est une différence ; 599 → 599,02 non", () => {
    expect(unterschiede({ 3: 599, 4: 0 }, { 3: 599.02, 4: null })).toEqual({ 4: null });
    expect(unterschiede({ 4: null }, { 4: null })).toEqual({});
  });
  it("quellenVoll : wahr ET LN lus", () => {
    expect(quellenVoll({ wahr: {}, lnState: {} })).toBe(true);
    expect(quellenVoll({ wahr: null, lnState: {} })).toBe(false);
    expect(quellenVoll({ wahr: {}, lnState: null })).toBe(false);
  });
});

describe("B1 · historieNachtragen", () => {
  const zeilen = (m, g) => Object.entries(g).map(([glied, stunden]) => ({ montag: m, glied: Number(glied), stunden }));
  const portenSpion = () => { const log = []; return { log, historieSchreiben: async (m, g) => log.push(["schreiben", m, g]), historieKorrigieren: async (m, g, gr) => log.push(["korrigieren", m, g, gr]) }; };
  it("KW 49 figée à 0 avant toute saisie → réécrite null ; KW 48 identique → rien ; KW 50 absente → écrite", async () => {
    const P = portenSpion();
    const daten = { weeks: [], wahr: { durch: {}, ist: {}, anwesen: {} }, lnState: {}, istState: {},
      historie: { zeilen: [...zeilen("2026-11-30", { 1: 648, 2: 628, 3: 599, 4: 0, 5: 0, 6: 0, 7: null }), ...zeilen("2026-11-23", { 1: 500, 4: 480 })] } };
    const rechnen = (m) => (m === "2026-11-30" ? { glieder: { 1: 648, 2: 628, 3: 599, 4: null, 5: null, 6: null, 7: null } }
      : m === "2026-11-23" ? { glieder: { 1: 500, 4: 480 } } : { glieder: { 1: 404, 2: 404, 3: 365.8, 4: null } });
    const r = await historieNachtragen(daten, "2026-12-16", { rechnen, porten: P });
    expect(r.map((x) => x.art)).toEqual(["neu", "korrigiert", "gleich"]);
    expect(P.log).toEqual([["schreiben", "2026-12-07", { 1: 404, 2: 404, 3: 365.8, 4: null }],
      ["korrigieren", "2026-11-30", { 4: null, 5: null, 6: null }, NACHTRAG_GRUND]]);
  });
  it("constat pas lu par la « Wahrheit » : une semaine présente n'est jamais réécrite ; une absente est écrite sans faux 0", async () => {
    const P = portenSpion();
    const daten = { weeks: [], wahr: null, lnState: {}, historie: { zeilen: zeilen("2026-11-30", { 1: 648, 4: 300 }) } };
    const r = await historieNachtragen(daten, "2026-12-16", { rechnen: () => ({ glieder: { 1: 648, 4: 0 } }), porten: P });
    expect(r.find((x) => x.montag === "2026-11-30").art).toBe("quellen_fehlen");
    expect(P.log.filter((x) => x[0] === "korrigieren")).toEqual([]);
    expect(P.log[0]).toEqual(["schreiben", "2026-12-07", { 1: 648, 4: null }]);
  });
});

describe("B1 · clé", () => {
  const daten = { weeks: [], historie: { zeilen: [] }, wahr: null, lnState: null, istState: null, projekte: [] };
  it("AUS : vorwocheSichern suit la ligne d'hier (aucune semaine du plan → rien écrit, korrigieren jamais appelé)", async () => {
    schalterLeserSetzen(() => ({}));
    expect(ketteHistorieAn()).toBe(false);
    const log = [];
    const r = await vorwocheSichern(daten, "2026-12-16", { porten: { historieSchreiben: async () => log.push("s"), historieKorrigieren: async () => log.push("k") } });
    expect(r).toBe(null); expect(log).toEqual([]);
  });
  it("AN : vorwocheSichern passe par le Nachtrag (trois semaines examinées, aucune n'a de plan)", async () => {
    schalterLeserSetzen(() => ({ "hotfix:kette_historie_1216": "an" }));
    const r = await vorwocheSichern(daten, "2026-12-16", { porten: { historieSchreiben: async () => null, historieKorrigieren: async () => null } });
    expect(r.map((x) => x.art)).toEqual(["ohne_plan", "ohne_plan", "ohne_plan"]);
  });
});
