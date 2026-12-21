// ============================================================
//  22.11.2026 · M8 nuit — n°678, cas ⑥ (audit E2, branche fix/k3-sperre-failclosed) :
//  LA FREIGABE TOMBÉE EN 401 N'OUVRE PLUS LE VERROU (clé `lohn:freigabe_sperre_401_1122`, AUS).
//
//  `freigabeSperre` (lohn/repository.js) ne refusait une lecture tombée que si
//  `leseFehlerFuer` répondait (S5 `lohn:freigabe_sperre_lesefehler`). Un 401 passe par
//  `sitzungTotMelden` et ne pose AUCUN Lesefehler : le repli `{}` donnait `null`, verrou
//  OUVERT, même S5 à « an ». La fiche P27 disait ⑥ « tenu par S5 » : pas pour le 401.
//
//  Même monde que le banc de la branche (mode équipe, `window.storage` qui jette 401 /
//  « Failed to fetch »), monde fictif, aucun montant.
//   ⑥ AN  : 401 → la phrase du Lesefehler (« Freigaben nicht lesbar (…) — bitte neu laden ») ;
//   AUS   : la matrice d'aujourd'hui, valeur pour valeur (verte sur 1b24 ET après) ;
//   témoins AN : lecture OK = comme aujourd'hui ; Lesefehler classique (S5 an) toujours refusé.
//  Sans le correctif : les cas ⑥ AN sont rouges (null).
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";

const DB = new Map();
const FAELLT = new Map();   // key → "401" | "netz"
const fehler401 = () => Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" });

function speicher() {
  return {
    async get(key) {
      const f = FAELLT.get(key);
      if (f === "401") throw fehler401();
      if (f === "netz") throw new TypeError("Failed to fetch");
      const r = DB.get(key);
      return r ? { value: r.value, version: r.version, am: null, da: true } : null;
    },
    async set(key, value) {
      const r = DB.get(key);
      const v = (r ? r.version : 0) + 1;
      DB.set(key, { value, version: v });
      return { version: v };
    },
    async delete(key) { DB.delete(key); return {}; },
    async list() { return { keys: [...DB.keys()] }; },
  };
}

const NEU = "lohn:freigabe_sperre_401_1122";
const S5 = "lohn:freigabe_sperre_lesefehler";
const KEY = "state:lohnfreigabe";
const NICHT_LESBAR = "Freigaben nicht lesbar (2026-09) — bitte neu laden";
const FREIGEGEBEN_TXT = "Der Lohn ist freigegeben (2026-09) — erst Freigabe zurücknehmen (mit Grund)";
const FREI = { "2026-09|m1": { monat: "2026-09", mitarbeiterId: "m1", status: "freigegeben" } };

let L, R, T, F;
async function laden(karte = {}) {
  vi.resetModules();
  DB.clear(); FAELLT.clear();
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    storage: speicher(), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage,
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../data/backendFlag.js"))._readFromFuerBank({ ...karte });
  R = await import("../../modules/lohn/repository.js");
  L = R.lohnRepository;
  T = await import("../../lib/sitzung-tot.js");
  F = await import("../../lib/leseFehler.js");
}
const setze = (key, wert) => DB.set(key, { value: JSON.stringify(wert), version: 3 });
const sperre = () => L.freigabeSperre({ monat: "2026-09", mitarbeiterId: "m1" });

// Première transformation du graphe (lente sur machine chargée) : une fois, hors des cas.
beforeAll(async () => { await laden({}); vi.unstubAllGlobals(); vi.restoreAllMocks(); }, 180000);
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("n°678 ⑥ · Freigabe tombée en 401, clé AN", () => {
  beforeEach(async () => { await laden({ [NEU]: "an" }); }, 60000);

  it("la clé est exportée sous son nom", () => {
    expect(R.FREIGABE_401_SCHALTER).toBe(NEU);
  });

  it("⑥ 401 (aucun Lesefehler posé) : la phrase du Lesefehler, pas null", async () => {
    FAELLT.set(KEY, "401");
    const vor = T.sitzungTotMeldungen();
    expect(await sperre(), "kein null bei 401").toBe(NICHT_LESBAR);
    expect(T.sitzungTotMeldungen(), "le 401 est passé par sitzungTotMelden").toBeGreaterThan(vor);
    expect(F.leseFehlerFuer([KEY]), "et n'a posé aucun Lesefehler").toBeFalsy();
  });

  it("⑥ 401 puis lecture revenue, rien de libéré : null (la session revit, le verrou suit la lecture)", async () => {
    FAELLT.set(KEY, "401");
    expect(await sperre()).toBe(NICHT_LESBAR);
    FAELLT.delete(KEY); T.sitzungWiederDa();
    setze(KEY, {});
    expect(await sperre(), "lesbar, nicht freigegeben").toBe(null);
  });

  it("⑥ 401 avec un miroir qui dit « libéré » : refusé aussi, même phrase que le Lesefehler", async () => {
    setze(KEY, FREI);
    expect(await sperre()).toBe(FREIGEGEBEN_TXT);
    FAELLT.set(KEY, "401");
    expect(await sperre()).toBe(NICHT_LESBAR);
  });

  it("témoin : lecture OK = comme aujourd'hui (vide → null ; libéré → la phrase « freigegeben »)", async () => {
    setze(KEY, {});
    expect(await sperre()).toBe(null);
    setze(KEY, FREI);
    expect(await sperre()).toBe(FREIGEGEBEN_TXT);
  });

  it("témoin : la clé neuve ne touche pas le Lesefehler réseau (S5 AUS → null, comme aujourd'hui)", async () => {
    FAELLT.set(KEY, "netz");
    expect(await sperre()).toBe(null);
    expect(F.leseFehlerFuer([KEY])).toBeTruthy();
  });
});

describe("n°678 ⑥ · clé neuve AN + S5 AN", () => {
  beforeEach(async () => { await laden({ [NEU]: "an", [S5]: "an" }); }, 60000);

  it("⑥ 401 : refusé", async () => {
    FAELLT.set(KEY, "401");
    expect(await sperre()).toBe(NICHT_LESBAR);
  });

  it("témoin : un Lesefehler classique (réseau) est toujours refusé, même phrase", async () => {
    FAELLT.set(KEY, "netz");
    expect(await sperre()).toBe(NICHT_LESBAR);
  });

  it("témoin : lecture OK, rien de libéré : null", async () => {
    setze(KEY, {});
    expect(await sperre()).toBe(null);
  });
});

describe("n°678 · AUS = aujourd'hui, valeur pour valeur (vert sur 1b24 ET après)", () => {
  // Valeurs relevées sur 1b24a72e31. Chaque cas : [carte, préparation, attendu].
  const CAS = [
    ["vide · 401", {}, () => { FAELLT.set(KEY, "401"); }, null],
    ["S5 an · 401 (le défaut d'aujourd'hui)", { [S5]: "an" }, () => { FAELLT.set(KEY, "401"); }, null],
    ["vide · réseau", {}, () => { FAELLT.set(KEY, "netz"); }, null],
    ["S5 an · réseau", { [S5]: "an" }, () => { FAELLT.set(KEY, "netz"); }, NICHT_LESBAR],
    ["vide · lecture OK vide", {}, () => { setze(KEY, {}); }, null],
    ["vide · lecture OK libéré", {}, () => { setze(KEY, FREI); }, FREIGEGEBEN_TXT],
    ["S5 an · lecture OK libéré", { [S5]: "an" }, () => { setze(KEY, FREI); }, FREIGEGEBEN_TXT],
    ["clé neuve « ein » (pas « an ») · 401", { [NEU]: "ein" }, () => { FAELLT.set(KEY, "401"); }, null],
    ["clé neuve « aus » + S5 an · 401", { [NEU]: "aus", [S5]: "an" }, () => { FAELLT.set(KEY, "401"); }, null],
  ];
  for (const [nom, karte, vorbereiten, erwartet] of CAS) {
    it(nom, async () => {
      await laden(karte);
      vorbereiten();
      expect(await sperre()).toBe(erwartet);
    }, 60000);
  }

  it("vide · miroir « libéré » puis 401 : la phrase « freigegeben » (le miroir)", async () => {
    await laden({});
    setze(KEY, FREI);
    expect(await sperre()).toBe(FREIGEGEBEN_TXT);
    FAELLT.set(KEY, "401");
    expect(await sperre()).toBe(FREIGEGEBEN_TXT);
  }, 60000);
});
