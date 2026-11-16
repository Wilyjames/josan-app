// A.l-zero (11.11.2026) — le CONTRAT derrière la citation ③ de verwaltung-persistenz-die-lesung-die-nie-antwortete :
// « pendant un geste sSeriell étranger, la version garée n'est pas oubliée » (PR-dispo-c-08, l-storage 13 f76b7d550e,
// gardé par l-storage 14 a2b861544b : `if(!fremdImGeste)versionen.parken=key;if(!fremdImGeste)versionen.delete(key);`).
// pr-dispo-c-08 ② reste vert même sans la garde : à l'écriture, la version revient de zuletztBekannt. Ce banc lit
// donc la version que le magasin MONTRE pendant le geste (gelesenVersion, LN §6.3 « la révision qu'une page a lue ») :
// sans la garde, une relecture d'écran tombée la rend inconnue (null) au milieu d'un geste qui l'a pourtant lue.
// Rouge prouvé : la garde retirée de storage.js → ① rouge (null au lieu de { da: true, v: 1 }).
import { describe, it, expect, beforeEach, afterEach } from "vitest";

let tabelle; let echtesFenster;
const serveur = () => ({
  async get(key) { const r = tabelle.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
  async set(key, value, erwartung) {
    const r = tabelle.get(key);
    if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
    const v = (r ? r.version : 0) + 1; tabelle.set(key, { value, version: v }); return { version: v };
  },
});
const onglet = async () => { const m = await import("../storage.js?lzero=" + Math.random()); m.setDemo(false); return m; };
const KEY = "state:test-l-zero-geste";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => { tabelle = new Map(); echtesFenster = globalThis.window; globalThis.window = { storage: serveur() }; });
afterEach(() => { globalThis.window = echtesFenster; });

describe("geste sSeriell ouvert · relecture d'écran tombée", () => {
  it("① la version lue par le geste reste lisible pendant tout le geste", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet();
    let weiter; const lente = new Promise((r) => { weiter = r; });
    let mitten = "pas lu";
    const geste = a.sSeriell(KEY, async () => {
      const alt = await a.sGet(KEY, { liste: [] });
      await lente;
      mitten = a.gelesenVersion(KEY);
      await a.sSet(KEY, { liste: [...alt.liste, "von-A"] });
    });
    await warte(20);
    const echtGet = window.storage.get; window.storage.get = async () => { throw new TypeError("Failed to fetch"); };
    await a.sGet(KEY, { liste: [] });                 // relecture d'écran, tombée, pendant le geste
    window.storage.get = echtGet;
    weiter(); await geste;
    expect(mitten).toEqual({ da: true, v: 1 });
    expect(JSON.parse(tabelle.get(KEY).value).liste).toEqual(["basis", "von-A"]);
  });

  it("② hors geste, la même chute gare la version (le catch garde son rôle : pas de CAS sur une version inconnue)", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet();
    await a.sGet(KEY, { liste: [] });
    expect(a.gelesenVersion(KEY)).toEqual({ da: true, v: 1 });
    const echtGet = window.storage.get; window.storage.get = async () => { throw new TypeError("Failed to fetch"); };
    await a.sGet(KEY, { liste: [] });
    window.storage.get = echtGet;
    expect(a.gelesenVersion(KEY)).toBeNull();
  });
});

// lohn r02 « SAIN » cite `catch(e){if(istSitzungTot(e))sitzungTotMelden();gesteZurueck(echt,fremde);await einzeln(teil);continue;}`
// (storage.js, sGetViele ; gesteZurueck ajouté au train 32). Le contrat qu'il protège : la lecture groupée NE REJETTE JAMAIS.
// gesteZurueck est synchrone : echt = teil.map(…), fremde = echt.map(…) (même longueur), gesten est une Map du module.
describe("sGetViele · la lecture groupée tombée ne rejette jamais (gesteZurueck compris)", () => {
  const panne = (fehler) => { let n = 0; window.storage.getViele = async () => { n++; throw fehler; }; return () => n; };
  const K1 = "state:test-l-zero-v1", K2 = "state:test-l-zero-v2";
  beforeEach(() => {
    tabelle.set(K1, { value: JSON.stringify({ a: 1 }), version: 3 });
    tabelle.set(K2, { value: JSON.stringify({ b: 2 }), version: 4 });
  });

  for (const [nom, fehler] of [["réseau", new TypeError("Failed to fetch")], ["401", Object.assign(new Error("JWT expired"), { status: 401 })]]) {
    it(`③ panne ${nom} de getViele, hors geste ET dans un geste sSeriell ouvert : rend clé par clé, sans rejet`, async () => {
      const a = await onglet();
      const appels = panne(fehler);
      await expect(a.sGetViele([K1, K2], {})).resolves.toBeTruthy();
      let drinnen;
      await a.sSeriell(K1, async () => { drinnen = await a.sGetViele([K1, K2], {}); });
      expect(drinnen).toBeTruthy();
      expect(appels(), "la porte groupée a bien été prise (sinon ce banc ne prouve rien)").toBeGreaterThan(0);
    });
  }
});
