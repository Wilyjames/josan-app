// ============================================================
//  G13 (12.11.2026, décision M2 14:30Z : (c) = (b) sans AUS + (a) derrière AUS)
//  — LA GLOBALE DEMO ET LES VRAIES TABLES DU PLAN.
//  Base : le banc rouge voulu de L-REFUS-10 (6d919c9e43,
//  g13-globale-demo-plan-tabellen.rouge.test.js), même monde : mode équipe,
//  Globale Demo allumée, aucun drapeau local, décision d'équipe non lue.
//   ⓪ témoin du monde ;
//   ① AUS : planungBackend() = "tables" (le chemin d'aujourd'hui, inchangé) ;
//   ② AN  : planungBackend() = "kv" et writeWeek n'appelle aucun plan_woche_schreiben* ;
//   ③ (b) : la garde d'activation REFUSE une carte sans « planung » (défaut d'équipe = tables) ;
//   ④ (b) : elle passe avec planung = kv, ou avec l'interrupteur AN ; elle refuse planung = tables ;
//   ⑤ hors mode équipe : une carte vide passe, comme avant ; carte null : comme avant.
//  R3 du banc rouge (neueSpeicherLeser({}) > 0) est joué ici AU NIVEAU DE LA GARDE
//  (demoNeuerSpeicherPruefen) : neuerSpeicher.js reste une feuille sans import.
//  Données fictives.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => { faux.aufrufe.push({ nom, args }); return { data: null, error: { code: "BANK", message: "banc" } }; },
    from: () => { throw new Error("banc : pas de table"); },
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-bank" } } } }) },
  },
}));

const S = await import("../../lib/storage.js");
const P = await import("../../data/repositories/planung.js");
const B = await import("../../data/backendFlag.js");
const G = await import("../../modules/demo/global.js");
const { emptyBlock } = await import("../../lib/woche.js");

const TAG = "12.10-18.10.26";
const woche = () => { const b = emptyBlock(); b.titles[0] = "Demo-Baustelle"; b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00", kunde: "Demo" })); return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] }; };
const garde = (karte) => G.demoNeuerSpeicherPruefen({ karte: async () => karte, geladen: () => karte });

let teamAvant;
beforeEach(() => {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  globalThis.window = globalThis.window || {}; teamAvant = globalThis.window.storage; globalThis.window.storage = globalThis.window.storage || {};
  faux.aufrufe = [];
  S.setGlobalDemo(true);
  B._readFromFuerBank({});
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { S.setGlobalDemo(false); B._readFromFuerBank(null); globalThis.window.storage = teamAvant; vi.restoreAllMocks(); });

describe("G13 · Globale Demo et tables du plan", () => {
  it("⓪ témoin : mode équipe, Globale Demo, DEMO = false", () => {
    expect(S.istTeamModus()).toBe(true);
    expect(S.istGlobalDemo()).toBe(true);
    expect(S.DEMO).toBe(false);
  });
  it("① AUS : le chemin d'aujourd'hui (tables), inchangé", () => {
    expect(P.g13DemoImKv()).toBe(false);
    expect(P.planungBackend()).toBe("tables");
  });
  it("② AN : le plan de la démo reste au KV, aucun plan_woche_schreiben*", async () => {
    B._readFromFuerBank({ [P.G13_DEMO_KV_SCHALTER]: "an" });
    expect(P.g13DemoImKv()).toBe(true);
    expect(P.planungBackend()).toBe("kv");
    await P.planungRepository.writeWeek(TAG, woche()).catch(() => {});
    const tabelle = faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom));
    expect(tabelle.map((a) => `${a.nom}(${a.args && a.args.p_tag})`)).toEqual([]);
  }, 20000);
  it("② bis : AN mais Globale Demo éteinte : rien ne change pour l'équipe", () => {
    S.setGlobalDemo(false);
    B._readFromFuerBank({ [P.G13_DEMO_KV_SCHALTER]: "an" });
    expect(P.g13DemoImKv()).toBe(false);
    expect(P.planungBackend()).toBe("tables");
  });
  it("③ (b) : SOUS AN de la sperre, la garde refuse une carte SANS « planung » en mode équipe", async () => {
    B._readFromFuerBank({ [G.G13_SPERRE_SCHALTER]: "an" });
    await expect(garde({})).rejects.toThrow(/planung = tables/);
    await expect(garde({ planung: "n'importe" })).rejects.toThrow(/planung = tables/);
  });
  it("④ (b) : sous AN de la sperre — planung = kv passe ; globale_demo_kv AN passe ; planung = tables refuse", async () => {
    B._readFromFuerBank({ [G.G13_SPERRE_SCHALTER]: "an" });
    await expect(garde({ planung: "kv" })).resolves.toMatchObject({ leser: [] });
    await expect(garde({ [P.G13_DEMO_KV_SCHALTER]: "an" })).resolves.toMatchObject({ leser: [] });
    await expect(garde({ planung: "tables" })).rejects.toThrow(/planung = tables/);
  });
  it("⑥ (b) AUS par défaut : la sperre se tait, la démo s'allume comme aujourd'hui", async () => {
    // Décision M5 du 14.11 12:32Z, voie b (règle 5) : sans planung:globale_demo_sperre = "an",
    // la garde ne compte PAS le défaut d'équipe. C'est l'état livré en prod.
    await expect(garde({})).resolves.toMatchObject({ leser: [] });
    await expect(garde({ planung: "n'importe" })).resolves.toMatchObject({ leser: [] });
    // La garde D'ORIGINE, elle, ne bouge pas : une carte qui dit « tables » en clair
    // reste refusée sous AUS, exactement comme avant G13.
    await expect(garde({ planung: "tables" })).rejects.toThrow(/planung = tables/);
  });
  it("⑤ hors mode équipe : la carte vide passe comme avant ; carte null : comme avant", async () => {
    B._readFromFuerBank({ [G.G13_SPERRE_SCHALTER]: "an" });
    delete globalThis.window.storage;
    expect(S.istTeamModus()).toBe(false);
    await expect(garde({})).resolves.toMatchObject({ leser: [] });
    globalThis.window.storage = {};
    await expect(garde(null)).resolves.toMatchObject({ leser: [] });
  });
});
