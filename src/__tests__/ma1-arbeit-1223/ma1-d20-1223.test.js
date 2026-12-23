// MA-1 · 23.12.2026 — MA-RECETTE D20 à D23. L'arrivée notée par l'équipe garde son heure, avec et sans réseau ; une lecture tombée ne change pas l'état. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
const lager = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k), key: (i) => [...lager.keys()][i] ?? null, get length() { return lager.size; } });
const rufe = []; let antwort = () => ({ error: null });
vi.mock("../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: "konto-a" } } } }) }, rpc: async (n, p) => { rufe.push([n, p]); return antwort(n, p); } } }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false }));
const { vorOrtBestaetigen, statusMelden, wartendeStatusSenden } = await import("../../modules/antraege/checkinStatus.js");
const { statusWartende } = await import("../../modules/antraege/statusWarteschlange.js");
const REF = "21.12-27.12.26:0:2:a", TEAM = "2026-12-23T06:55:00.000Z", GETIPPT = "2026-12-23T15:20:00.000Z", NETZ = () => ({ error: { message: "TypeError: Failed to fetch" } });
beforeEach(() => { lager.clear(); rufe.length = 0; antwort = () => ({ error: null, data: {} }); });
afterEach(() => vi.useRealTimers());

describe("D20 : l'heure d'arrivée de l'équipe ne se perd pas", () => {
  it("avec réseau : l'heure de l'équipe part, jamais « maintenant »", async () => {
    expect(await vorOrtBestaetigen({ ref: REF, am: TEAM })).toEqual({ ok: true }); expect(rufe).toEqual([["ma_status_nachmelden", { p_ref: REF, p_status: "vor_ort", p_am: TEAM }]]);
  });
  it("sans réseau : les deux gestes attendent, dans l'ordre, chacun avec son heure ; au retour ils partent tels quels", async () => {
    antwort = NETZ;
    expect(await vorOrtBestaetigen({ ref: REF, am: TEAM })).toEqual({ ok: true, wartet: true }); expect(await statusMelden({ ref: REF, status: "feierabend", getippt: GETIPPT })).toMatchObject({ ok: true, wartet: true });
    expect(statusWartende().map((x) => [x.status, x.am])).toEqual([["vorort", TEAM], ["feierabend", GETIPPT]]);
    rufe.length = 0; antwort = () => ({ error: null }); await wartendeStatusSenden();
    expect(rufe.map(([n, p]) => [n, p.p_status, p.p_am])).toEqual([["ma_status_nachmelden", "vor_ort", TEAM], ["ma_status_nachmelden", "feierabend", GETIPPT]]); expect(statusWartende()).toEqual([]);
  });
  it("un refus du serveur, ou la porte absente : dit, rien n'attend, ma_status_melden n'est pas appelé", async () => {
    for (const [e, wort] of [[{ code: "22023", message: "Schicht nicht im Plan" }, "Diese Schicht steht nicht im Plan."], [{ code: "PGRST202", message: "Could not find the function" }, "Status nicht gespeichert"]]) {
      antwort = () => ({ error: e }); expect(await vorOrtBestaetigen({ ref: REF, am: TEAM })).toEqual({ ok: false, fehler: wort });
    }
    expect(statusWartende()).toEqual([]); expect(rufe.some(([n]) => n === "ma_status_melden")).toBe(false);
  });
});

describe("D21 à D23 : une lecture tombée", () => {
  const t = (p) => readFileSync(new URL("../../modules/" + p, import.meta.url), "utf8");
  it("Plan ne s'ouvre pas sur la plus ancienne semaine ; une réponse pas lue n'est pas « offen » ; un mois pas lu n'est pas « abgeschlossen »", () => {
    const plan = t("maDesign2/plan/Plan.jsx"); expect(plan).toContain("week && !selbst && !schichtZiel && planTagUngelesen(data.weeks)"); expect(plan).toContain('{ st: "ungelesen", sperre: "ungelesen" }'); expect(plan).toContain('["p", "p", "Antwort nicht geladen"]');
    expect(t("maHeute/components/TabBadges.jsx")).toContain("(c1 || c2) && antwortenUngelesen()) return null"); expect(t("maDesign2/stunden/Stunden.jsx")).toContain("zu = abschlussFehlt ? KEIN_MONAT : zuRoh"); expect(t("ma-design/MaHeute.jsx")).toContain("antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(");
  });
});
