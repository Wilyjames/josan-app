// ============================================================
//  Z1 · AUTO-PLAN (14.12.2026) — la clé côté client et la Vorschau de la cellule du Wochenplan (concept §6).
//   ① autopilotPlanungAn : les DEUX clés « an » (sinon faux : une seule, « ein », absente) PUIS le niveau du réglage unique (interface AUTO : ≥ 2 proposer, ≥ 4 agir seul)
//   ② ImpaktVorschau geste « schicht_besetzung » : AUS (aucune clé R7 ni autopilote) → rien ; autopilote seul → l'aperçu ;
//      la clé R7 seule → l'aperçu d'hier ; les autres gestes R7 (« urlaub ») ne suivent PAS l'autopilote
//   ③ App.jsx : aucune ligne ajoutée par cette fenêtre (la cellule porte déjà le geste)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

async function lade(karte, stufen = { plan: 2 }) {
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const A = await import("../../lib/autopilot/autopilot.js");
  A.autopilotStufenSetzen(stufen);   // le réglage unique, lu (interface AUTO) ; null = pas encore lu
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const BEIDE = { "autopilot:plan_1214": "an", "zwilling:autopilot_1214": "an" };
const SCHICHT = { baustelle: "Baustelle Test", datum: "2026-12-15", uhrzeit: "07:00-15:30", sid: "s1", personen: 1 };

describe("AUTO-PLAN · client", () => {
  it("① les deux clés, sinon AUS", async () => {
    for (const [karte, soll] of [[{}, false], [{ "autopilot:plan_1214": "an" }, false], [{ "zwilling:autopilot_1214": "an" }, false],
      [{ "autopilot:plan_1214": "ein", "zwilling:autopilot_1214": "an" }, false], [BEIDE, true]]) {
      vi.resetModules();
      await lade(karte);
      const { autopilotPlanungAn } = await import("../../modules/autopilotPlanung/schalter.js");
      expect(autopilotPlanungAn(), JSON.stringify(karte)).toBe(soll);
    }
    const { autopilotPlanungAn } = await import("../../modules/autopilotPlanung/schalter.js");
    expect(autopilotPlanungAn({ an: true, meister: false })).toBe(false);
    expect(autopilotPlanungAn({ an: true, meister: true })).toBe(true);
    expect(autopilotPlanungAn({ an: true, meister: true, stufe: 1 }), "niveau 1 : rien").toBe(false);
    expect(autopilotPlanungAn({ an: true, meister: true, stufe: 3, noetig: 4 }), "agir seul : 4").toBe(false);
    expect(autopilotPlanungAn({ an: true, meister: true, stufe: 4, noetig: 4 })).toBe(true);
    for (const [stufen, noetig, soll] of [[{ plan: 1 }, 2, false], [{ plan: 2 }, 2, true], [{ plan: 3 }, 4, false], [{ plan: 4 }, 4, true], [{ geld: 5 }, 2, false]]) {
      vi.resetModules();
      await lade(BEIDE, stufen);
      const M = await import("../../modules/autopilotPlanung/schalter.js");
      expect(M.autopilotPlanungAn({ noetig }), `${JSON.stringify(stufen)} ≥ ${noetig}`).toBe(soll);
      expect(M.autopilotPlanungSchalterAn()).toBe(true);
    }
    vi.resetModules();
    await lade({ "zwilling:autopilot_1214": "an" }, { plan: 5 });
    expect((await import("../../modules/autopilotPlanung/schalter.js")).autopilotPlanungAn(), "clé de domaine absente : AUS même au niveau 5").toBe(false);
  });

  it("② la Vorschau de la cellule suit l'autopilote ; AUS = rien", async () => {
    const zeig = async (karte, geste = "schicht_besetzung", extra = { schicht: SCHICHT }, stufen = { plan: 2 }) => {
      vi.resetModules();
      await lade(karte, stufen);
      const IV = (await import("../../modules/zwillingRegler/etape5/ImpaktVorschau.jsx")).default;
      return r(h(IV, { geste, welt: {}, profil: "einsatzleiter", lektionen: [], ...extra }));
    };
    expect(await zeig({})).toBe("");
    expect(await zeig({ "autopilot:plan_1214": "an" })).toBe("");
    expect(await zeig(BEIDE, "schicht_besetzung", { schicht: SCHICHT }, { plan: 1 }), "niveau 1 : rien").toBe("");
    const mit = await zeig(BEIDE);
    expect(mit).toContain('data-geste="schicht_besetzung"');
    expect(await zeig({ "zwilling:raccord_7_1213": "an" })).toContain('data-geste="schicht_besetzung"');
    expect(await zeig(BEIDE, "urlaub", { antrag: { id: "u1", typ: "urlaub", name: "x", von: "2026-12-14" }, einsaetze: [] })).toBe("");
  });

  it("③ App.jsx inchangé par cette fenêtre", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(s).not.toMatch(/autopilot/i);
    expect(s).toMatch(/<ImpaktVorschau geste="schicht_besetzung"/);
  });
});

describe("AUTO-PLAN · carte « Heute automatisch erledigt »", () => {
  it("AUS : rien rendu, rien lu ; AN : le compte et les raisons, sans nom", async () => {
    await lade({});
    const { default: Karte, AutopilotPlanKarteAnsicht, autopilotHeuteLesen } = await import("../../modules/autopilotPlanung/AutopilotPlanKarte.jsx");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const qc = new QueryClient();
    expect(r(h(QueryClientProvider, { client: qc }, h(Karte)))).toBe("");
    expect(r(h(AutopilotPlanKarteAnsicht, { d: { an: false } }))).toBe("");
    const html = r(h(AutopilotPlanKarteAnsicht, { d: { an: true, heute_automatisch: 3, letzte: [
      { am: "2026-12-14T10:00:00Z", art: "planungsfall_erinnert", grund: "Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt", profil: "dispo:einsatzleiter", anzahl: 3 }] } }));
    expect(html).toContain("Heute automatisch erledigt");
    expect(html).toContain(": 3");
    expect(html).toContain("11:00");
    expect(await autopilotHeuteLesen({ rpc: async () => ({ data: null, error: { code: "42501" } }) })).toBeNull();
    expect(await autopilotHeuteLesen({ rpc: async () => ({ data: { an: false }, error: null }) })).toBeNull();
    expect(await autopilotHeuteLesen({ rpc: async () => { throw new Error("x"); } })).toBeNull();
  });

  it("habit : pas de px sauf 1px, pas de #000, échelle --fs-*", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "src/modules/autopilotPlanung/AutopilotPlanKarte.jsx"), "utf8");
    expect(s.match(/\b(?!1px)\d+px\b/g)).toBeNull();
    expect(s).not.toMatch(/#000\b/);
    expect(s).toMatch(/var\(--fs-/);
    expect(s).not.toMatch(/<select|type="date"|type="time"/);
  });
});
