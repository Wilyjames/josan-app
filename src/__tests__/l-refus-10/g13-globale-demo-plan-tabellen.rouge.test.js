// ============================================================
//  L-REFUS-10 · 3 — G13 « Globale Demo » (docs/AUDIT-1111/transverse.md:1152 contre
//  plan-anciens/communs.md:67) : la démo écrit-elle encore dans les VRAIES tables du plan ?
//  Wortlaut 68 (storage.js:222-226) : en Globale Demo, chaque clé d'exploitation part
//  sous le préfixe `demo:` — « le réel reste intact ».
//  Ce que joue ce banc : mode équipe, Globale Demo ALLUMÉE (setGlobalDemo(true)), aucun
//  drapeau local, la décision d'équipe non lue (le « fait des deux mondes » :
//  planung.js:92 TEAM_STANDARD = "tables") ; geste : enregistrer une semaine
//  (planungRepository.writeWeek, la porte de l'écran).
//   R1  le backend du plan n'est PAS « tables » en Globale Demo (attendu : kv, comme la
//       démo locale, planung.js:95) ;
//   R2  aucun appel plan_woche_schreiben* (la table réelle) ne part ;
//   R3  la garde d'activation (demo/neuerSpeicher.js:66) ne voit pas ce défaut : une
//       carte read_from SANS entrée « planung » passe, alors que le plan lit les tables.
//  ROUGE VOULU (.rouge) tant que la décision n'est pas prise avec A : il prouve l'écriture.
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
const { neueSpeicherLeser } = await import("../../modules/demo/neuerSpeicher.js");
const { emptyBlock } = await import("../../lib/woche.js");

const TAG = "12.10-18.10.26";
const woche = () => { const b = emptyBlock(); b.titles[0] = "Demo-Baustelle"; b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00", kunde: "Demo" })); return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] }; };

beforeEach(() => {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  globalThis.window = globalThis.window || {}; globalThis.window.storage = globalThis.window.storage || {};
  faux.aufrufe = [];
  S.setGlobalDemo(true);
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { S.setGlobalDemo(false); vi.restoreAllMocks(); });

describe("G13 · Globale Demo et tables du plan", () => {
  it("témoin : le monde du banc est bien en mode équipe et en Globale Demo", () => {
    expect(S.istTeamModus()).toBe(true);
    expect(S.istGlobalDemo()).toBe(true);
    expect(S.DEMO).toBe(false);
  });
  it("R1 · en Globale Demo, le plan ne lit ni n'écrit les tables", () => {
    expect(P.planungBackend()).not.toBe("tables");
  });
  it("R2 · enregistrer une semaine en Globale Demo n'appelle pas plan_woche_schreiben*", async () => {
    await P.planungRepository.writeWeek(TAG, woche()).catch(() => {});
    const tabelle = faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom));
    expect(tabelle.map((a) => `${a.nom}(${a.args && a.args.p_tag})`)).toEqual([]);
  }, 20000);
  it("R3 · la garde d'activation voit le plan sur les tables (carte read_from sans entrée « planung »)", () => {
    expect(neueSpeicherLeser({}).length).toBeGreaterThan(0);
  });
});
