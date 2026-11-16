// ============================================================
//  LOT B (11.11.2026) — LE CLIENT TOLÉRANT (src/lib/kvEigen.js#eigenSchreiben,
//  src/lib/kvEigenEintrag.js). Le code part en production AVANT la migration.
//   ① clé hors des trois : exactement comme avant (l'ancienne porte seule) ;
//   ② une des trois + la part lue à cette version : UN appel, la porte neuve,
//     avec p_basis = le TEXTE lu ; « eintrag: true » → l'écran reste daté de la
//     version LUE avec l'envoi pour base (le geste suivant repasse par la fusion) ;
//   ③ sans base, sans version, clé demo: → l'ancienne porte seule ;
//   ④ serveur sans la porte (PGRST202 / 42883 / 404) : l'ancienne porte DANS LE
//     MÊME GESTE (il passe), puis plus d'essai pendant 10 minutes, puis de nouveau ;
//   ⑤ refus nommé (hint eigen_eintrag) : la collision, SANS le rappel du lot 1 ;
//     refus sans hint (interrupteur AUS) : le rappel du lot 1 suit, comme avant ;
//   ⑥ toute autre erreur remonte telle quelle (42501 jamais déguisé en collision).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenGedaechtnis, eigenSchreiben } from "../../lib/kvEigen.js";
import { _eigenZeileVergessen } from "../../lib/kvEigenZeile.js";
import { EIGEN_EINTRAG_SCHLUESSEL, EIGEN_EINTRAG_WIEDER_MS, _eigenEintragVergessen, eigenEintragRuf } from "../../lib/kvEigenEintrag.js";

const TEIL = JSON.stringify([{ id: "u-b0", name: "Bert Brandt", status: "beantragt" }]);
const NEU = JSON.stringify([{ id: "u-b0", name: "Bert Brandt", status: "beantragt" }, { id: "u-b2", name: "Bert Brandt", status: "beantragt" }]);
const ok = (data) => ({ data, error: null, status: 200 });
const kollision = (k, hint) => ({ data: null, status: 409, error: { code: "PT409", message: "Kollision: " + k, ...(hint ? { hint } : {}) } });
const FEHLT = { data: null, status: 404, error: { code: "PGRST202", message: "Could not find the function" } };

function klient(antworten) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name]; return typeof a === "function" ? a(args) : a || FEHLT; } };
}
const namen = (c) => c.rufe.map((r) => r[0].replace("app_state_eigen_", ""));
const fang = (p) => p.then((r) => ({ ok: r }), (e) => ({ fehler: e }));
const merk = (k, v = 5, text = TEIL) => { const m = eigenGedaechtnis(); m.merken("konto", k, { value: text, version: v }); return m; };

beforeEach(() => { _eigenZeileVergessen(); _eigenEintragVergessen(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

describe("LOT B client · ① hors des trois clés, rien ne change", () => {
  it("state:ist : un seul appel, l'ancien", async () => {
    const c = klient({ app_state_eigen_schreiben: ok({ version: 6 }) });
    expect(await eigenSchreiben(c, "state:ist", NEU, { da: true, v: 5 }, { merk: merk("state:ist"), konto: "konto" })).toEqual({ version: 6 });
    expect(c.rufe).toEqual([["app_state_eigen_schreiben", { p_key: "state:ist", p_wert: NEU, p_version: 5 }]]);
  });
  it("les trois clés, et elles seules", () => {
    expect([...EIGEN_EINTRAG_SCHLUESSEL]).toEqual(["state:fuelreq", "state:antraege", "state:sonstige_antraege"]);
  });
});

for (const K of EIGEN_EINTRAG_SCHLUESSEL) {
  describe(`LOT B client · ${K}`, () => {
    it("② base connue : UN appel, la porte neuve, avec la part LUE mot pour mot", async () => {
      const c = klient({ app_state_eigen_schreiben_eintrag: ok({ version: 6 }) });
      const m = merk(K);
      expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: m, konto: "konto" })).toEqual({ version: 6 });
      expect(c.rufe).toEqual([["app_state_eigen_schreiben_eintrag", { p_key: K, p_wert: NEU, p_version: 5, p_basis: TEIL }]]);
      expect(m.basis("konto", K, 6), "l'envoi est la base de la version rendue").toBe(NEU);
    });
    it("② écrit dans la part de MAINTENANT (eintrag: true) : l'écran reste daté de la version LUE, l'envoi est sa base — le geste suivant repasse par la fusion", async () => {
      const c = klient({ app_state_eigen_schreiben_eintrag: ok({ version: 9, eintrag: true }) });
      const m = merk(K);
      expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: m, konto: "konto" })).toEqual({ version: 5 });
      expect(m.basis("konto", K, 5)).toBe(NEU);
      expect(m.basis("konto", K, 9)).toBeNull();
      const NEU2 = JSON.stringify([...JSON.parse(NEU), { id: "u-b3" }]);
      await eigenSchreiben(c, K, NEU2, { da: true, v: 5 }, { merk: m, konto: "konto" });
      expect(c.rufe[1]).toEqual(["app_state_eigen_schreiben_eintrag", { p_key: K, p_wert: NEU2, p_version: 5, p_basis: NEU }]);
    });
    it("③ sans base (autre version, jamais lue, sans mémoire), sans version : l'ancienne porte seule", async () => {
      for (const [m, erw] of [[merk(K, 4), { da: true, v: 5 }], [eigenGedaechtnis(), { da: true, v: 5 }], [null, { da: true, v: 5 }], [merk(K), null]]) {
        const c = klient({ app_state_eigen_schreiben: ok({ version: 6 }), app_state_eigen_schreiben_eintrag: ok({ version: 6 }) });
        await eigenSchreiben(c, K, NEU, erw, m ? { merk: m, konto: "konto" } : {});
        expect(namen(c)).toEqual(["schreiben"]);
      }
    });
    it("④ serveur sans la porte : l'ancienne dans le même geste (il passe) ; 10 minutes sans nouvel essai ; puis de nouveau", async () => {
      for (const fehlt of [FEHLT, { data: null, status: 400, error: { code: "42883", message: "function does not exist" } }]) {
        _eigenEintragVergessen();
        const c = klient({ app_state_eigen_schreiben: ok({ version: 6 }), app_state_eigen_schreiben_eintrag: fehlt });
        expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" })).toEqual({ version: 6 });
        expect(namen(c)).toEqual(["schreiben_eintrag", "schreiben"]);
        expect(c.rufe[1][1]).toEqual({ p_key: K, p_wert: NEU, p_version: 5 });
        await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" });
        expect(namen(c)).toEqual(["schreiben_eintrag", "schreiben", "schreiben"]);
        vi.setSystemTime(Date.now() + EIGEN_EINTRAG_WIEDER_MS + 1000);
        await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" });
        expect(namen(c).slice(3)).toEqual(["schreiben_eintrag", "schreiben"]);
      }
    });
    it("⑤ refus NOMMÉ (une de ses demandes a bougé) : la collision, sans rappel du lot 1", async () => {
      const c = klient({ app_state_eigen_schreiben_eintrag: kollision(K, "eigen_eintrag"), app_state_eigen_schreiben_zeile: ok({ version: 7 }) });
      const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" }));
      expect(r.fehler && r.fehler.kollision).toBe(true);
      expect(r.fehler.message).toBe("Kollision: " + K);
      expect(namen(c)).toEqual(["schreiben_eintrag"]);
    });
    it("⑤ refus sans hint (interrupteur AUS : la porte neuve EST l'ancienne) : le rappel du lot 1 suit, comme avant", async () => {
      const c = klient({ app_state_eigen_schreiben_eintrag: kollision(K), app_state_eigen_schreiben_zeile: ok({ version: 7, zeile: true }) });
      expect(await eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" })).toEqual({ version: 7 });
      expect(namen(c)).toEqual(["schreiben_eintrag", "schreiben_zeile"]);
      const c2 = klient({ app_state_eigen_schreiben_eintrag: kollision(K), app_state_eigen_schreiben_zeile: kollision(K) });
      const r = await fang(eigenSchreiben(c2, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto" }));
      expect(r.fehler && r.fehler.kollision).toBe(true);
    });
    it("⑥ un refus de droit (42501) remonte tel quel, avec son statut — jamais une collision", async () => {
      const c = klient({ app_state_eigen_schreiben_eintrag: { data: null, status: 403, error: { code: "42501", message: "nicht deine Zeile" } } });
      const r = await fang(eigenSchreiben(c, K, NEU, { da: true, v: 5 }, { merk: merk(K), konto: "konto", mitStatus: (e, s) => Object.assign(new Error(e.message), { code: e.code, status: s }) }));
      expect(r.fehler).toMatchObject({ code: "42501", status: 403 });
      expect(r.fehler.kollision).toBeUndefined();
      expect(namen(c)).toEqual(["schreiben_eintrag"]);
    });
  });
}

describe("LOT B client · ③ la démo reste sur le chemin d'aujourd'hui", () => {
  it("demo:state:antraege → l'ancienne porte", async () => {
    const c = klient({ app_state_eigen_schreiben: ok({ version: 2 }) });
    await eigenEintragRuf(c, "demo:state:antraege", NEU, 1, TEIL);
    expect(namen(c)).toEqual(["schreiben"]);
  });
});
