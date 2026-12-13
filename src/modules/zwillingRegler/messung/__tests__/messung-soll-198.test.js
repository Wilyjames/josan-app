// ============================================================
//  MESURE · ligne 198 (13.12.2026) — M4.4 : l'objectif d'un profil de CONDITION descend du plan (clé
//  zwilling:messung_alles_1213). Un cas relié à des Schichten planifiées doit être réglé 1 Werktag avant la première ;
//  un cas sans Schicht garde la Frist fixe du concept, et l'écran le dit. AUS : le rendu d'hier.
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const KEY = "zwilling:messung_alles_1213";
const HEUTE = "2026-12-14";   // un lundi
async function ziele(karte) {
  vi.resetModules();
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../../leitstand/ziele.js");
}
afterEach(() => { vi.resetModules(); });

const E = (sid, iso, h = 8) => ({ sid, iso, stunden: h, baustelle: "A7", geplant: true, e: { name: "Person (erfunden)" } });
const EINSAETZE = [E("s-mi", "2026-12-16"), E("s-do", "2026-12-17"), E("s-mo2", "2026-12-21"), E("s-alt", "2026-12-11")];
const K = { gelesen: true, stumm: [], aufgaben: [
  { id: "a1", regel: "material_nicht_bereit", sid: "s-mi", text: "Material A" },    // Schicht Mi → Frist Di 15. : im Takt
  { id: "a2", regel: "material_nicht_bereit", sid: "s-mo2", text: "Material B" },   // Schicht Mo 21. → Frist Fr 18. : im Takt
  { id: "a3", regel: "bestand_niedrig", text: "Bestand C" },                         // sans Schicht → Frist fixe (aucune : en retard)
  { id: "a4", regel: "material_nicht_bereit", sid: "s-alt", text: "Material D" },   // Schicht déjà passée → en retard
] };
const MESSUNG = { gelesen: true, seit: "2026-12-01", quellen: {}, lokal: {} };

describe("ligne 198", () => {
  it("planFrist : 1 Werktag avant la première Schicht à venir (week-end sauté) ; passée : sa date ; sans Schicht : null", async () => {
    const Z = await ziele({ [KEY]: "an" });
    expect(Z.planFrist({ sid: "s-mi" }, EINSAETZE, HEUTE)).toEqual({ frist: "2026-12-15", schicht: "2026-12-16" });
    expect(Z.planFrist({ sid: "s-mo2" }, EINSAETZE, HEUTE)).toEqual({ frist: "2026-12-18", schicht: "2026-12-21" });
    expect(Z.planFrist({ sid: "s-alt" }, EINSAETZE, HEUTE).schicht).toBe("2026-12-11");
    expect(Z.planFrist({ regel: "x" }, EINSAETZE, HEUTE)).toBe(null);
  });
  it("AN : Material « bereit » jugé sur le plan — 2 im Takt, 2 en retard ; l'écran nomme l'origine de la Frist ; heures du plan", async () => {
    const Z = await ziele({ [KEY]: "an" });
    const r = Z.profilZieleVoll("material", K, { heute: HEUTE, einsaetze: EINSAETZE, messung: MESSUNG });
    const b = r.ziele.find((z) => z.id === "bereit");
    expect([b.stand, b.spaet, b.imTakt]).toEqual(["abweichung", 2, 2]);
    expect(b.sollQuelle).toBe("plan");
    expect(b.grund).toBe("Frist aus dem Plan: 1 Werktag vor der ersten betroffenen Schicht (3 Fälle) · feste Frist des Konzepts (1 Fall ohne Schicht)");
    expect(b.stunden).toBe(8);   // a4 (8 h du plan) ; a3 n'a pas d'heures de plan
  });
  it("AN, plus tard : le mardi 15, a1 passe en retard (sa Schicht est demain)", async () => {
    const Z = await ziele({ [KEY]: "an" });
    const b = Z.profilZieleVoll("material", K, { heute: "2026-12-15", einsaetze: EINSAETZE, messung: MESSUNG }).ziele.find((z) => z.id === "bereit");
    expect([b.spaet, b.imTakt]).toEqual([3, 1]);
  });
  it("AUS (sans lecture de mesure) : le rendu d'hier — chaque cas en retard, aucune origine de Frist", async () => {
    const Z = await ziele({});
    const b = Z.profilZieleVoll("material", K, { heute: HEUTE, einsaetze: EINSAETZE }).ziele.find((z) => z.id === "bereit");
    expect([b.spaet, b.imTakt]).toEqual([4, 0]);
    expect(b).not.toHaveProperty("sollQuelle");
    expect(b.grund).toBe(null);
  });
  it("un profil de chaîne (Einsatzleitung) n'est pas touché, même sous la clé", async () => {
    const Z = await ziele({ [KEY]: "an" });
    const r = Z.profilZieleVoll("einsatzleiter", { gelesen: true, stumm: [], aufgaben: [] }, { heute: HEUTE, einsaetze: EINSAETZE, messung: MESSUNG });
    expect(r.ziele.some((z) => z.sollQuelle)).toBe(false);
  });
});

describe("« Jetzt zuerst » (Z1 13:45, suite de 198)", () => {
  // a1 (Mi, im Takt, 8 h) ; a2 (Mo 21., im Takt, 8 h) ; a3 (sans Schicht, Frist fixe : en retard, sans heures) ; a4 (Schicht passée : en retard, 8 h)
  it("AN : les cas en retard d'abord — Frist du plan (a4), puis Frist fixe (a3) — ; un cas dans les temps jamais devant", async () => {
    const Z = await ziele({ [KEY]: "an" });
    const r = Z.profilZieleVoll("material", K, { heute: HEUTE, einsaetze: EINSAETZE, messung: MESSUNG });
    expect(r.aktionen.map((a) => a.id)).toEqual(["a4", "a3", "a1"]);
  });
  it("AN, le mardi 15 : a1 tombe (Frist du plan) et passe devant la Frist fixe", async () => {
    const Z = await ziele({ [KEY]: "an" });
    const r = Z.profilZieleVoll("material", K, { heute: "2026-12-15", einsaetze: EINSAETZE, messung: MESSUNG });
    expect(r.aktionen.map((a) => a.id)).toEqual(["a1", "a4", "a3"]);
  });
  it("AUS : le tri d'hier (par heures seules)", async () => {
    const Z = await ziele({});
    const r = Z.profilZieleVoll("material", K, { heute: HEUTE, einsaetze: EINSAETZE });
    expect(r.aktionen.map((a) => a.id)).toEqual(["a1", "a2", "a4"]);
  });
});
