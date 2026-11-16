// ============================================================
//  SANS COLLISION 1 (10.11.2026) — LE CLIENT TOLÉRANT (src/lib/kvEigen.js,
//  src/lib/kvEigenZeile.js). Le code part en production AVANT la migration.
//   ① sans collision : UN appel, l'ancien (app_state_eigen_schreiben), mêmes
//     arguments qu'avant — rien de plus ;
//   ② collision (PT409) + la part lue à cette version : le rappel
//     app_state_eigen_schreiben_zeile avec p_basis = le TEXTE lu ; il passe →
//     pas d'erreur, la version rendue ;
//   ③ collision sans base (jamais lue, autre version, autre compte, base
//     ambiguë) : pas de rappel, la collision d'avant ;
//   ④ serveur sans la porte (PGRST202 / 42883 / 404) : la collision d'avant,
//     puis plus de rappel pendant 10 minutes, puis de nouveau ;
//   ⑤ porte AUS (PT409 sans hint) : comme ④ ; porte EIN et part changée
//     (hint eigen_teil) : la collision d'avant, sans pause ;
//   ⑥ toute autre erreur du rappel remonte telle quelle (jamais déguisée en
//     collision) ;
//   ⑦ après SA propre écriture réussie, la valeur envoyée est la base de la
//     version rendue ;
//   ⑧ sans mémoire (anciens appelants) : le comportement d'avant, à l'identique.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenGedaechtnis, eigenSchreiben } from "../../lib/kvEigen.js";
import { EIGEN_ZEILE_WIEDER_MS, _eigenZeileVergessen, basisMerken, basisNehmen } from "../../lib/kvEigenZeile.js";

const K = "state:ist";
const TEIL = JSON.stringify({ KW45_0_1_1: { von: "07:00", bis: "16:00" } });
const NEU = JSON.stringify({ KW45_0_1_1: { von: "07:30", bis: "16:00" } });
const KOLLISION = { data: null, status: 409, error: { code: "PT409", message: "Kollision: " + K } };

/** Un client dont chaque RPC répond par `antworten[name]` (fonction ou valeur). */
function klient(antworten) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name]; return typeof a === "function" ? a(args) : a || { data: null, status: 404, error: { code: "PGRST202", message: "not found" } }; } };
}
const namen = (c) => c.rufe.map((r) => r[0]);
const fang = (p) => p.then((r) => ({ ok: r }), (e) => ({ fehler: e }));

beforeEach(() => { _eigenZeileVergessen(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-10T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

describe("SC1 client · ① le chemin sans collision ne change pas", () => {
  it("un seul appel, l'ancien, avec p_key / p_wert / p_version", async () => {
    const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 });
    const c = klient({ app_state_eigen_schreiben: { data: { version: 6 }, error: null, status: 200 } });
    expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: m, konto: "konto" })).toEqual({ version: 6 });
    expect(c.rufe).toEqual([["app_state_eigen_schreiben", { p_key: K, p_wert: NEU, p_version: 5 }]]);
  });
});

describe("SC1 client · ② la clé a bougé, la part est en mémoire : le rappel", () => {
  it("PT409 → app_state_eigen_schreiben_zeile avec la part LUE, mot pour mot ; il passe : aucune erreur", async () => {
    const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 });
    const c = klient({ app_state_eigen_schreiben: KOLLISION, app_state_eigen_schreiben_zeile: { data: { version: 8, zeile: true }, error: null, status: 200 } });
    expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: m, konto: "konto" })).toEqual({ version: 8 });
    expect(c.rufe).toEqual([
      ["app_state_eigen_schreiben", { p_key: K, p_wert: NEU, p_version: 5 }],
      ["app_state_eigen_schreiben_zeile", { p_key: K, p_wert: NEU, p_version: 5, p_basis: TEIL }]]);
  });
  it("⑦ après l'écriture, la valeur envoyée est la base de la version rendue (deux gestes de suite, sans relire)", async () => {
    const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 });
    const c = klient({ app_state_eigen_schreiben: (a) => (a.p_version === 5 ? { data: { version: 6 }, error: null, status: 200 } : KOLLISION),
      app_state_eigen_schreiben_zeile: { data: { version: 9 }, error: null, status: 200 } });
    await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: m, konto: "konto" });
    expect(m.basis("konto", K, 6)).toBe(NEU);
    expect(m.basis("konto", K, 5)).toBeNull();
    const DRITT = JSON.stringify({ KW45_0_1_1: { von: "07:45", bis: "16:00" } });
    expect(await eigenSchreiben(c, K, DRITT, { da: true, v: 6 }, { merk: m, konto: "konto" })).toEqual({ version: 9 });
    expect(c.rufe[2]).toEqual(["app_state_eigen_schreiben_zeile", { p_key: K, p_wert: DRITT, p_version: 6, p_basis: NEU }]);
    expect(m.basis("konto", K, 9)).toBe(DRITT);
  });
});

describe("SC1 client · ③ pas de base : pas de rappel, la collision d'avant", () => {
  const faelle = {
    "jamais lue": () => eigenGedaechtnis(),
    "lue à une autre version": () => { const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 4 }); return m; },
    "lue par un autre compte": () => { const m = eigenGedaechtnis(); m.merken("autre", K, { value: TEIL, version: 5 }); return m; },
    "marquée lue sans texte": () => { const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 }); m.merken("konto", K); return m; },
    "oubliée": () => { const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 }); m.vergessen("konto", K); return m; },
    "ambiguë (deux lectures de la même version, deux textes)": () => { const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 }); m.merken("konto", K, { value: NEU, version: 5 }); m.merken("konto", K, { value: TEIL, version: 5 }); return m; },
  };
  for (const [nom, bau] of Object.entries(faelle)) {
    it(nom, async () => {
      const c = klient({ app_state_eigen_schreiben: KOLLISION, app_state_eigen_schreiben_zeile: { data: { version: 8 }, error: null, status: 200 } });
      const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: bau(), konto: "konto" }));
      expect(r.fehler && r.fehler.kollision).toBe(true);
      expect(r.fehler.message).toBe("Kollision: " + K);
      expect(namen(c)).toEqual(["app_state_eigen_schreiben"]);
    });
  }
  it("la mémoire « lu en part » (hat) reste celle d'avant", () => {
    const m = eigenGedaechtnis();
    m.merken("konto", K); expect(m.hat("konto", K)).toBe(true); expect(m.hat("autre", K)).toBe(false);
    m.merken("konto", K, { value: TEIL, version: 5 }); expect(m.hat("konto", K)).toBe(true);
    m.vergessen("konto", K); expect(m.hat("konto", K)).toBe(false); expect(m.basis("konto", K, 5)).toBeNull();
  });
  it("la même lecture deux fois (même version, même texte) n'est pas ambiguë ; une version neuve remplace", () => {
    const map = new Map();
    basisMerken(map, "k", { value: TEIL, version: 5 }); basisMerken(map, "k", { value: TEIL, version: "5" });
    expect(basisNehmen(map, "k", 5)).toBe(TEIL);
    basisMerken(map, "k", { value: NEU, version: 6 });
    expect(basisNehmen(map, "k", 5)).toBeNull(); expect(basisNehmen(map, "k", 6)).toBe(NEU);
    basisMerken(map, "k", { value: null, version: 7 }); expect(map.has("k")).toBe(false);
  });
});

describe("SC1 client · ④ ⑤ serveur sans la porte, porte AUS, porte EIN", () => {
  const mitBasis = () => { const m = eigenGedaechtnis(); m.merken("konto", K, { value: TEIL, version: 5 }); return m; };
  for (const [nom, antwort] of [
    ["PGRST202", { data: null, status: 404, error: { code: "PGRST202", message: "Could not find the function" } }],
    ["42883", { data: null, status: 400, error: { code: "42883", message: "function does not exist" } }],
    ["404 nu", { data: null, status: 404, error: { message: "Not Found" } }],
    ["porte AUS : PT409 sans hint", { data: null, status: 409, error: { code: "PT409", message: "Kollision: " + K } }],
  ]) {
    it(`${nom} : la collision d'avant ; plus de rappel pendant 10 minutes ; puis de nouveau`, async () => {
      const c = klient({ app_state_eigen_schreiben: KOLLISION, app_state_eigen_schreiben_zeile: antwort });
      const lauf = async () => { const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: mitBasis(), konto: "konto" })); expect(r.fehler && r.fehler.kollision, nom).toBe(true); expect(r.fehler.message).toBe("Kollision: " + K); };
      await lauf();
      expect(namen(c)).toEqual(["app_state_eigen_schreiben", "app_state_eigen_schreiben_zeile"]);
      await lauf();
      vi.advanceTimersByTime(EIGEN_ZEILE_WIEDER_MS - 1000);
      await lauf();
      expect(namen(c).filter((n) => n === "app_state_eigen_schreiben_zeile").length, "pause").toBe(1);
      vi.advanceTimersByTime(2000);
      await lauf();
      expect(namen(c).filter((n) => n === "app_state_eigen_schreiben_zeile").length, "nouvel essai").toBe(2);
    });
  }
  it("porte EIN, SA part a changé (hint eigen_teil) : la collision d'avant, SANS pause", async () => {
    const c = klient({ app_state_eigen_schreiben: KOLLISION, app_state_eigen_schreiben_zeile: { data: null, status: 409, error: { code: "PT409", message: "Kollision: " + K, hint: "eigen_teil" } } });
    for (let i = 0; i < 2; i++) {
      const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: mitBasis(), konto: "konto" }));
      expect(r.fehler.kollision).toBe(true);
      expect(r.fehler.message).toBe("Kollision: " + K);
    }
    expect(namen(c).filter((n) => n === "app_state_eigen_schreiben_zeile").length).toBe(2);
  });
  it("⑥ une autre erreur du rappel (droit 42501, réseau) remonte telle quelle, avec son statut — jamais une collision", async () => {
    for (const fehler of [{ code: "42501", message: "Keine Berechtigung" }, { message: "Failed to fetch" }]) {
      const c = klient({ app_state_eigen_schreiben: KOLLISION, app_state_eigen_schreiben_zeile: { data: null, status: fehler.code ? 403 : 0, error: fehler } });
      const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: mitBasis(), konto: "konto", mitStatus: (e, s) => Object.assign(new Error(e.message), { code: e.code, status: s }) }));
      expect(r.fehler.kollision).toBeUndefined();
      expect(r.fehler.message).toBe(fehler.message);
      expect(r.fehler.code).toBe(fehler.code);
    }
  });
});

describe("SC1 client · ⑧ sans mémoire : le comportement d'avant", () => {
  it("PT409 → collision, un seul appel ; 42501 → remonte ; succès → { version }", async () => {
    const c = klient({ app_state_eigen_schreiben: KOLLISION });
    const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }));
    expect(r.fehler.kollision).toBe(true); expect(namen(c)).toEqual(["app_state_eigen_schreiben"]);
    const d = klient({ app_state_eigen_schreiben: { data: null, status: 403, error: { code: "42501", message: "nein" } } });
    expect((await fang(eigenSchreiben(d, K, NEU, { da: true, v: 5 }))).fehler.code).toBe("42501");
    const e = klient({ app_state_eigen_schreiben: { data: { version: 6 }, error: null, status: 200 } });
    expect(await eigenSchreiben(e, K, NEU, null)).toEqual({ version: 6 });
    expect(e.rufe[0][1]).toEqual({ p_key: K, p_wert: NEU, p_version: null });
  });
});
