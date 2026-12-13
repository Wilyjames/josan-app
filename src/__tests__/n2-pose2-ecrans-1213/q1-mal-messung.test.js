// ============================================================
//  N2 · PASSE ÉCRANS POSE 2 (13.12.2026) — zwilling:q1_konzept_1213 + zwilling:messung_alles_1213 allumées ensemble.
//   Défaut : profilZieleVoll cherchait les leviers (Q1 #22) de chaque objectif dans d.ziele ; les objectifs ajoutés par la
//   MESURE (extraZiele : chefin/einsatzleiter « notenpunkte », master « datenqualitaet », …) n'y sont pas → zl undefined,
//   « Cannot read properties of undefined (reading 'regeln') », écran d'erreur dès « Lage » (chefin, master, 390 → 2560).
//   ① les 15 profils, les deux clés AN, messung lue : aucun throw, chaque objectif a ses leviers (tableau)
//   ② un objectif de la mesure a les leviers que lui donne zielHebel avec regeln [] (ses regeln sont [])
//   ③ témoin : q1 seule (messung absente) — l'objet est celui d'avant le correctif (mêmes objectifs, mêmes leviers)
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { MESSUNG } from "../../modules/zwillingRegler/messung/__tests__/messungDaten.js";

const HEUTE = "2026-12-13";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const KOMPASS = { gelesen: true, aufgaben: [], stumm: [] };
const KARTE = { "zwilling:leitstand_voll_1213": "an", "zwilling:q1_konzept_1213": "an", "zwilling:messung_alles_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../../modules/zwillingRegler/leitstand/ziele.js");
}
vi.setConfig({ testTimeout: 180000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("q1 × messung : « Mein Regelkreis » ne tombe plus", () => {
  it("① les 15 profils, deux clés AN, messung lue : aucun throw, leviers sur chaque objectif", async () => {
    const { profilZieleVoll } = await lade(KARTE);
    let extra = 0;
    for (const p of ALLE) {
      const res = profilZieleVoll(p, KOMPASS, { heute: HEUTE, messung: MESSUNG });
      if (!res) continue;
      for (const z of res.ziele) { expect(Array.isArray(z.hebel), `${p}:${z.id}`).toBe(true); expect(typeof z.ohneHebel).toBe("boolean"); }
      const { extraZiele } = await import("../../modules/zwillingRegler/messung/ziele.js");
      extra += extraZiele(p).filter((x) => res.ziele.some((z) => z.id === x.id)).length;
    }
    expect(extra).toBeGreaterThan(0);   // le cas qui plantait est bien joué
  });
  it("② chefin « notenpunkte » (objectif de la mesure) : les leviers de zielHebel avec regeln []", async () => {
    const { profilZieleVoll } = await lade(KARTE);
    const { zielHebel } = await import("../../modules/zwillingRegler/q1Konzept/aktoren.js");
    const { HEBEL } = await import("../../modules/zwillingRegler/leitstand/ziele.js");
    const z = profilZieleVoll("chefin", KOMPASS, { heute: HEUTE, messung: MESSUNG }).ziele.find((x) => x.id === "notenpunkte");
    expect(z).toBeTruthy();
    expect(z.hebel).toEqual(zielHebel("chefin", "notenpunkte", { profilHebel: (HEBEL || {}).chefin || [], regeln: [] }));
  });
  it("③ témoin : sans messung, chaque objectif est dans d.ziele et garde ses leviers d'avant", async () => {
    const { profilZieleVoll, zieleDefinition } = await lade(KARTE);
    const { zielHebel } = await import("../../modules/zwillingRegler/q1Konzept/aktoren.js");
    const { HEBEL } = await import("../../modules/zwillingRegler/leitstand/ziele.js");
    for (const p of ALLE) {
      const res = profilZieleVoll(p, KOMPASS, { heute: HEUTE });
      if (!res) continue;
      const d = zieleDefinition(p);
      for (const z of res.ziele) {
        const zl = d.ziele.find((x) => x.id === z.id);
        expect(zl, `${p}:${z.id}`).toBeTruthy();
        expect(z.hebel).toEqual(zielHebel(p, z.id, { profilHebel: (HEBEL || {})[p] || [], regeln: zl.regeln }));
      }
    }
  });
});
