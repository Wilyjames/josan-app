// ============================================================
//  TAGESBERICHT · G2 r5 — R1-bis (verdict k97p G2 r4) : UNE LECTURE RÉSEAU TOMBÉE N'EST PAS « KEIN ABLAUF LÄUFT. »
//
//  `sGet` ne lève jamais : quand la lecture de `state:ketten` ou de `state:koordination` tombe (réseau,
//  « Failed to fetch »), il sert le miroir ou le repli et note la chute dans lib/leseFehler.js. Avant r5,
//  `ablaufGesten.liste()` rendait alors `{ ketten: [] }` et l'écran affirmait « Kein Ablauf läuft. ».
//  Ici : la VRAIE porte ketten (lib/ketten/repository.js) et la vraie porte des tâches (todo → koordination),
//  un faux `window.storage` dont `get` lève « Failed to fetch » pour UNE clé ; l'écran est rendu par le moteur
//  miniHooks. Attendu : `liste()` rend `{ fehler: GELESEN_NICHT }`, l'écran dit l'erreur avec « Erneut laden »,
//  jamais « Kein Ablauf läuft. » ; la lecture revenue, « Erneut laden » relit et le vide se dit.
//  Un cas pour state:ketten, un pour state:koordination. Données inventées.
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

const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }];
const ICH = { kontoId: "u-gf", name: "Person GF", drole: "chefin" };
let KAPUTT = new Set();
let echterWindow;
const host = () => ({
  get: async (key) => {
    if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch (Bank): " + key), { status: 0 });
    return null;
  },
  set: async () => ({ version: 1 }),
});
const ruhe = () => new Promise((r) => setTimeout(r, 30));

let M;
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
  const { default: Verwaltung } = await import("../components/AblaufVerwaltung.jsx");
  mini.zuruecksetzen();
  M = { ...mini, R, lf, ab, Verwaltung };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  try { M.lf._leseFehlerVergessen(); } catch { /* rien */ }
  globalThis.window = echterWindow;
  vi.doUnmock("react");
  vi.restoreAllMocks();
});

async function bild(e) {
  await M.rendern(e, M.R);
  await ruhe();
  await M.rendern(e, M.R);
  await ruhe();
  return M.rendern(e, M.R);
}

for (const key of ["state:ketten", "state:koordination"]) {
  describe(`R1-bis · lecture réseau de ${key} tombée`, () => {
    it("liste() de la vraie porte : { fehler: GELESEN_NICHT }, jamais { ketten: [] }", async () => {
      KAPUTT.add(key);
      const r = await M.ab.ablaufGesten.liste();
      expect(M.lf.leseFehlerFuer(key), "la maison sait que la lecture est tombée").not.toBeNull();
      expect(r).toEqual({ fehler: M.ab.GELESEN_NICHT });
    });

    it("l'écran : l'erreur (une seule fois) et « Erneut laden », jamais « Kein Ablauf läuft. » ; revenue, « Erneut laden » relit", async () => {
      KAPUTT.add(key);
      const repo = { lesen: vi.fn(async () => []), schreiben: vi.fn() };
      const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
      const e = <M.Verwaltung heute="2026-11-20" ich={ICH} repo={repo} stamm={stamm} />;
      let b = await bild(e);
      const t = M.text(b);
      expect(t).not.toContain("Kein Ablauf läuft.");
      expect(M.finden(b, "role", "alert").map(M.text).filter((x) => x === "Abläufe konnten nicht geladen werden.")).toHaveLength(1);
      const knopf = M.finden(b, "data-geste", "erneut-laden-liste");
      expect(knopf).toHaveLength(1);
      expect(M.text(knopf[0])).toBe("Erneut laden");
      // la lecture revient : « Erneut laden » relit, l'erreur part, le vide se dit
      KAPUTT.clear();
      await knopf[0].props.onClick();
      b = await bild(e);
      expect(M.lf.leseFehlerFuer(key)).toBeNull();
      expect(M.text(b)).toContain("Kein Ablauf läuft.");
      expect(M.text(b)).not.toContain("Abläufe konnten nicht geladen werden.");
      expect(M.finden(b, "data-geste", "erneut-laden-liste")).toHaveLength(0);
    });
  });
}
