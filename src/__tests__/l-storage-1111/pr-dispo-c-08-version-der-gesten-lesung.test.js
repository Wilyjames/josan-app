// PR-dispo-c-08 (M2.p-dispo-c, BLOQUANT) — la version attendue par l'écriture d'un geste `sSeriell`
// est celle de la LECTURE DU GESTE, pas celle de la dernière relecture d'écran de l'onglet.
// Faux window.storage à version par ligne (forme de interaktion.kollision-cas.test.js), un onglet = une instance.
import { describe, it, expect, beforeEach, afterEach } from "vitest";

let tabelle; let echtesFenster; let setVersionen;
function serveur() {
  return {
    async get(key) { const r = tabelle.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erwartung) {
      setVersionen.push(erwartung && erwartung.da ? erwartung.v : null);
      const r = tabelle.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
      }
      const v = (r ? r.version : 0) + 1; tabelle.set(key, { value, version: v }); return { version: v };
    },
  };
}
const onglet = async () => { const m = await import("../../lib/storage.js?dispoc08=" + Math.random()); m.setDemo(false); return m; };
const KEY = "state:test-dispo-c-08";
const roh = () => JSON.parse(tabelle.get(KEY).value).liste;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => { tabelle = new Map(); setVersionen = []; echtesFenster = globalThis.window; globalThis.window = { storage: serveur() }; });
afterEach(() => { globalThis.window = echtesFenster; });

describe("PR-dispo-c-08 — relecture d'écran pendant un geste", () => {
  it("① geste A lent, B écrit, l'écran de A relit : les deux lignes survivent (CAS refusé puis rejoué)", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet(); const b = await onglet();
    let weiter; const lente = new Promise((r) => { weiter = r; });
    let laeufe = 0;
    const geste = a.sSeriell(KEY, async () => {
      laeufe++; const alt = await a.sGet(KEY, { liste: [] });
      if (laeufe === 1) await lente;
      await a.sSet(KEY, { liste: [...alt.liste, "von-A"] });
    });
    await warte(20);
    const vorB = await b.sGet(KEY, { liste: [] }); await b.sSet(KEY, { liste: [...vorB.liste, "von-B"] });
    await a.sGet(KEY, { liste: [] });                // relecture de l'écran de A (temps réel)
    weiter(); await geste;
    expect({ liste: roh().slice().sort(), laeufe, erste: setVersionen[1] }).toEqual({ liste: ["basis", "von-A", "von-B"], laeufe: 2, erste: 1 });
  });

  it("② la relecture qui TOMBE pendant le geste n'efface pas sa version (pas d'écriture aveugle)", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet(); const b = await onglet();
    let weiter; const lente = new Promise((r) => { weiter = r; });
    let laeufe = 0;
    const geste = a.sSeriell(KEY, async () => {
      laeufe++; const alt = await a.sGet(KEY, { liste: [] });
      if (laeufe === 1) await lente;
      await a.sSet(KEY, { liste: [...alt.liste, "von-A"] });
    });
    await warte(20);
    const vorB = await b.sGet(KEY, { liste: [] }); await b.sSet(KEY, { liste: [...vorB.liste, "von-B"] });
    const echtGet = window.storage.get; window.storage.get = async () => { throw new TypeError("Failed to fetch"); };
    await a.sGet(KEY, { liste: [] });                // relecture tombée
    window.storage.get = echtGet;
    weiter(); await geste;
    expect(roh().slice().sort()).toEqual(["basis", "von-A", "von-B"]);
  });

  it("③ sans relecture, un geste passe du premier coup sur la version qu'il a lue ; après lui, la relecture fraîche reprend la main", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet();
    await a.sSeriell(KEY, async () => { const alt = await a.sGet(KEY, { liste: [] }); await a.sSet(KEY, { liste: [...alt.liste, "x"] }); });
    expect(setVersionen).toEqual([1]);
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis", "x", "fremd"] }), version: 5 });
    await a.sGet(KEY, { liste: [] });
    await a.sSet(KEY, { liste: ["basis", "x", "fremd", "y"] });
    expect({ v: setVersionen[1], liste: roh() }).toEqual({ v: 5, liste: ["basis", "x", "fremd", "y"] });
  });
});
