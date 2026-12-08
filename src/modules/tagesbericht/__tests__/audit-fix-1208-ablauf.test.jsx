// ============================================================
//  M3 · DISPO-VERW-FIX-1208 (08.12.2026) — constats 9 et 10 de l'audit, sur les vraies portes.
//   (9)  `ablaufGesten.meine` consulte leseFehlerFuer : une lecture tombée de state:koordination / state:ketten rend
//        { fehler: GELESEN_NICHT }, jamais { schritte: [] } ; « Meine Ablauf-Schritte » dit « nicht gelesen » avec
//        « Erneut laden » (et non plus « rien », ce qui se lisait « aucune étape »). Lecture revenue : le vide redevient rien.
//   (10) `weitergeben` pose l'étape SUIVANTE d'abord, puis ferme la mienne : si la suivante ne s'écrit pas, ma tâche
//        reste OUVERTE (le geste se rejoue) — dans l'ordre d'hier elle était « erledigt » sans suivante, sans reprise.
//  Personnes et dossiers inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const LS = new Map();
globalThis.localStorage = {
  getItem: (k) => (LS.has(k) ? LS.get(k) : null),
  setItem: (k, v) => { LS.set(k, String(v)); },
  removeItem: (k) => { LS.delete(k); },
  key: (i) => [...LS.keys()][i] ?? null,
  get length() { return LS.size; },
  clear: () => LS.clear(),
};

const ICH = { kontoId: "u-test", name: "Person Test", drole: "verwaltung" };
const ruhe = () => new Promise((r) => setTimeout(r, 30));

describe("(9) meine() et « Meine Ablauf-Schritte » : une lecture tombée n'est pas « aucune étape »", () => {
  let KAPUTT, echterWindow, M;
  const host = () => ({
    get: async (key) => {
      if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch (Bank): " + key), { status: 0 });
      return null;
    },
    set: async () => ({ version: 1 }),
  });
  beforeEach(async () => {
    vi.resetModules();
    LS.clear(); KAPUTT = new Set();
    echterWindow = echterWindow === undefined ? globalThis.window : echterWindow;
    globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {},
      dispatchEvent: () => true, storage: host() };
    const mini = await import("../../anforderungen/__tests__/miniHooks.js");
    vi.doMock("react", async () => mini.miniReact(await vi.importActual("react")));
    const R = await import("react");
    const storage = await import("../../../lib/storage.js");
    storage.setDemo(false); storage.setGlobalDemo(false);
    const lf = await import("../../../lib/leseFehler.js");
    const ab = await import("../ablaufRepository.js");
    const { default: Meine } = await import("../components/MeineAblaufSchritte.jsx");
    mini.zuruecksetzen();
    M = { ...mini, R, lf, ab, Meine };
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    try { M.lf._leseFehlerVergessen(); } catch { /* rien */ }
    globalThis.window = echterWindow;
    vi.doUnmock("react");
    vi.restoreAllMocks();
  });
  const bild = async (e) => { await M.rendern(e, M.R); await ruhe(); await M.rendern(e, M.R); await ruhe(); return M.rendern(e, M.R); };

  it("meine() de la vraie porte, state:koordination tombé : { fehler: GELESEN_NICHT }", async () => {
    KAPUTT.add("state:koordination");
    const r = await M.ab.ablaufGesten.meine({ kontoId: ICH.kontoId });
    expect(M.lf.leseFehlerFuer("state:koordination")).not.toBeNull();
    expect(r).toEqual({ fehler: M.ab.GELESEN_NICHT });
  });
  it("meine() lue : { schritte: [] } (le vide vrai reste le vide)", async () => {
    expect(await M.ab.ablaufGesten.meine({ kontoId: ICH.kontoId })).toEqual({ schritte: [] });
  });

  for (const [n, meine] of [["{ fehler }", async () => ({ fehler: "Abläufe konnten nicht geladen werden." })],
    ["un rejet", async () => { throw new Error("Failed to fetch"); }]]) {
    it(`l'écran, lecture tombée (${n}) : « nicht gelesen » et « Erneut laden » ; relue vide : rien`, async () => {
      let antwort = meine;
      const gesten = { meine: (...a) => antwort(...a), weitergeben: vi.fn() };
      const e = <M.Meine heute="2026-12-08" ich={ICH} gesten={gesten} nurSchritte />;
      let b = await bild(e);
      const alarm = M.finden(b, "data-ablauf-meine", "nicht-gelesen");
      expect(alarm).toHaveLength(1);
      expect(M.text(alarm[0])).toBe("Meine Ablauf-Schritte wurden nicht gelesen.");
      const knopf = M.finden(b, "data-geste", "erneut-laden-meine");
      expect(knopf).toHaveLength(1);
      expect(M.text(knopf[0])).toBe("Erneut laden");
      antwort = async () => ({ schritte: [] });
      await knopf[0].props.onClick();
      b = await bild(e);
      expect(M.finden(b, "data-ablauf-meine", "nicht-gelesen")).toHaveLength(0);
      expect(b == null || M.text(b) === "").toBe(true);
    });
  }
});

describe("(10) weitergeben : la suivante d'abord, ma tâche ensuite", () => {
  let G, folgeAufgabeId, todoRepository, KR, setDemo, MEM, setVerlaufAkteur, schalterLeserSetzen, _resetDemo, bancEmpf, ab;
  const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }];
  const MODELL = { id: "abschluss", name: "Abschluss", version: 1, archiviert: false,
    schritte: [{ nr: 1, funktion_id: "tank", titel: "Belege abschließen", frist_werktage: 2 }, { nr: 2, funktion_id: "ln", titel: "LN prüfen", frist_werktage: 1 }] };
  const GF = { name: "Person Leitung", drole: "chefin", kontoId: "u-gf" };
  const EINS = { name: "Person Eins", drole: "verwaltung", kontoId: "u-eins" };
  beforeEach(async () => {
    vi.resetModules();
    ({ MEM, setDemo } = await import("../../../lib/storage.js"));
    ({ setVerlaufAkteur } = await import("../../../lib/verlauf.js"));
    ({ schalterLeserSetzen } = await import("../../../lib/schalterKarte.js"));
    ({ _resetDemo } = await import("../../notifications/repository.js"));
    ({ todoRepository } = await import("../../todo/repository.js"));
    ({ kettenRepository: KR } = await import("../../../lib/ketten/repository.js"));
    ({ _bancEmpfaengerSetzen: bancEmpf } = await import("../ablaufKette.js"));
    ab = await import("../ablaufRepository.js");
    G = ab.ablaufGesten;
    ({ folgeAufgabeId } = await import("../ablauf.js"));
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    bancEmpf(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: f === "tank" ? ["u-eins"] : ["u-zwei"] }));
    setVerlaufAkteur({ name: GF.name, drole: GF.drole });
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" }));
  });
  afterEach(() => { ab._bancToreSetzen(null); setVerlaufAkteur(null); setDemo(false); schalterLeserSetzen(null); bancEmpf(null); });

  it("la suivante ne s'écrit pas → ma tâche reste ouverte, le geste se rejoue ensuite", async () => {
    const id = "funktion_folge:abschluss:kw_50";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 50", ich: GF });
    setVerlaufAkteur({ name: EINS.name, drole: EINS.drole });
    const reihenfolge = [];
    let kaputt = true;
    const todos = new Proxy(todoRepository, { get: (t, k) => {
      if (k === "todoSpeichern") return async (a) => { reihenfolge.push("folge:" + a.id); if (kaputt) throw new Error("Netz weg"); return t.todoSpeichern(a); };
      if (k === "todoStatus") return async (a) => { reihenfolge.push("status:" + a.id); return t.todoStatus(a); };
      return t[k];
    } });
    ab._bancToreSetzen({ ketten: KR, todos });
    const r = await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: EINS, heute: "2026-11-20" });
    expect(r.fehler).toBeTruthy();
    const t1 = (await todoRepository.uebersicht()).todos.find((t) => t.id === folgeAufgabeId(id, 1));
    expect(t1.status, "ma tâche n'est PAS « erledigt » sans suivante").not.toBe("erledigt");
    expect(reihenfolge).toEqual(["folge:" + folgeAufgabeId(id, 2)]);
    // la suivante passe : le même geste se rejoue, dans l'ordre suivante → mienne
    kaputt = false; reihenfolge.length = 0;
    const r2 = await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: EINS, heute: "2026-11-20" });
    expect(r2).toMatchObject({ erledigt: folgeAufgabeId(id, 1), weitergegeben: folgeAufgabeId(id, 2) });
    expect(reihenfolge).toEqual(["folge:" + folgeAufgabeId(id, 2), "status:" + folgeAufgabeId(id, 1)]);
    const alle = (await todoRepository.uebersicht()).todos;
    expect(alle.find((t) => t.id === folgeAufgabeId(id, 1)).status).toBe("erledigt");
    expect(alle.find((t) => t.id === folgeAufgabeId(id, 2))).toBeTruthy();
  });
});
