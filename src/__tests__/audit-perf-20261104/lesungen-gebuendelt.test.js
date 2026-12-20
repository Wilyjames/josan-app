// ============================================================
//  04.11.2026 · AUD-X-003 / AUD-D17-008 / AUD-D07-G2-004 / AUD-D04-G2-003 /
//  AUD-D12-011 — les lectures d'un même instant partent en UNE lecture
//  groupée, une clef en vol n'est pas relue (lib/rohLesung.js, sGet).
//  Rouge sur la base : `lesenBuendeln` n'existe pas, chaque sGet fait son GET.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

function teamSpeicher(daten, { viele = true } = {}) {
  const z = { get: [], getViele: [], warten: null };
  const zeile = (k) => (daten.has(k) ? { value: daten.get(k), version: daten.v || 1, da: true } : null);
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.get.push(k); if (z.warten) await z.warten; return zeile(k); },
    ...(viele ? { async getViele(keys) { z.getViele.push([...keys]); if (z.warten) await z.warten; const o = {}; for (const k of keys) { const r = zeile(k); if (r) o[k] = r; } return o; } } : {}),
    async set(k, v) { daten.set(k, v); daten.v = (daten.v || 1) + 1; return { version: daten.v }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}
async function laden(daten, opt) {
  vi.resetModules();
  const z = teamSpeicher(daten, opt);
  const storage = await import("../../lib/storage.js"); storage.setDemo(false);
  return { z, storage };
}
const D = () => new Map([
  ["state:buerokonfig", JSON.stringify({ a: 1 })], ["state:nachweis", JSON.stringify({ b: 2 })],
  ["state:azkkorrektur", JSON.stringify({ c: 3 })], ["state:azkeinstellungen", JSON.stringify({ d: 4 })],
  ["state:erloeszuordnung", JSON.stringify({ e: 5 })], ["state:unterkunft:elmarke", JSON.stringify({ f: 6 })],
]);

describe("AUD-X-003 · lectures groupées et partagées", () => {
  it("Cockpit : cinq clefs lues au même instant → UNE lecture groupée, mêmes valeurs, versions connues", async () => {
    const { z, storage } = await laden(D());
    storage.lesenBuendeln(true);
    const keys = ["state:buerokonfig", "state:nachweis", "state:azkkorrektur", "state:azkeinstellungen", "state:erloeszuordnung"];
    const werte = await Promise.all(keys.map((k) => storage.sGet(k, {})));
    expect(werte).toEqual([{ a: 1 }, { b: 2 }, { c: 3 }, { d: 4 }, { e: 5 }]);
    expect(z.get, "aucun GET un par un").toEqual([]);
    expect(z.getViele).toEqual([keys]);
    for (const k of keys) expect(storage.gelesenVersion(k)).toEqual({ da: true, v: 1 });
  });

  it("Disposition : la même clef demandée six fois → lue une fois ; chaque appelant a sa copie", async () => {
    const { z, storage } = await laden(D());
    storage.lesenBuendeln(true);
    const r = await Promise.all(Array.from({ length: 6 }, () => storage.sGet("state:unterkunft:elmarke", {})));
    expect(z.get.length + z.getViele.length).toBe(1);
    r[0].f = 99;
    expect(r[1].f, "pas d'objet partagé entre appelants").toBe(6);
  });

  it("une clef partie et pas revenue est partagée, sauf après une écriture locale ou une annonce du temps réel", async () => {
    const daten = D();
    const { z, storage } = await laden(daten);
    storage.lesenBuendeln(true);
    let los; z.warten = new Promise((r) => { los = r; });
    const a = storage.sGet("state:nachweis", {});
    await new Promise((r) => setTimeout(r, 5));          // la lecture est partie
    const b = storage.sGet("state:nachweis", {});         // en vol → partagée
    await new Promise((r) => setTimeout(r, 5));
    expect(z.get.length + z.getViele.length).toBe(1);
    storage.leseImFlugVergessen("state:nachweis");        // annonce du temps réel
    const c = storage.sGet("state:nachweis", {});
    await new Promise((r) => setTimeout(r, 5));
    expect(z.get.length + z.getViele.length, "l'annonce relance la lecture").toBe(2);
    los(); z.warten = null;
    await Promise.all([a, b, c]);
    // écriture locale pendant le vol : la lecture d'avant ne sert pas l'appelant d'après
    let los2; z.warten = new Promise((r) => { los2 = r; });
    const d = storage.sGet("state:nachweis", {});
    await new Promise((r) => setTimeout(r, 5));
    z.warten = null;
    await storage.sSet("state:nachweis", { b: 3 }).catch(() => undefined);
    const vorher = z.get.length + z.getViele.length;
    const e = storage.sGet("state:nachweis", {});
    await new Promise((r) => setTimeout(r, 5));
    expect(z.get.length + z.getViele.length, "après l'écriture, une lecture neuve").toBeGreaterThan(vorher);
    los2();
    await Promise.all([d, e]);
  });

  it("la lecture groupée tombe → chaque clef repart seule", async () => {
    const { z, storage } = await laden(D());
    storage.lesenBuendeln(true);
    globalThis.window.storage.getViele = async (ks) => { z.getViele.push(ks); throw new Error("réseau"); };
    const w = await Promise.all([storage.sGet("state:nachweis", {}), storage.sGet("state:buerokonfig", {})]);
    expect(w).toEqual([{ b: 2 }, { a: 1 }]);
    expect(z.getViele.length).toBe(1);
    expect([...z.get].sort()).toEqual(["state:buerokonfig", "state:nachweis"]);
  });

  it("éteint (défaut) ou sans getViele : le chemin d'avant, un GET par appel", async () => {
    const { z, storage } = await laden(D());
    await Promise.all([storage.sGet("state:nachweis", {}), storage.sGet("state:nachweis", {})]);
    expect(z.get).toEqual(["state:nachweis", "state:nachweis"]);
    const b = await laden(D(), { viele: false });
    b.storage.lesenBuendeln(true);
    await Promise.all([b.storage.sGet("state:nachweis", {}), b.storage.sGet("state:buerokonfig", {})]);
    expect(b.z.get.length).toBe(2);
  });

  it("main.jsx l'allume, App.jsx oublie la lecture en vol d'une clef annoncée", async () => {
    const { readFileSync } = await import("node:fs");
    const MAIN = readFileSync(new URL("../../main.jsx", import.meta.url), "utf8");
    const APP = readFileSync(globalThis.process.env.AUD_APPJSX || new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(MAIN).toContain('import { lesenBuendeln } from "./lib/storage.js"; lesenBuendeln(true);');
    expect(APP).toContain("aufnehmen:change=>{leseImFlugVergessen(change&&change.key);rafale.add(change);}");
  });
});

describe("AUD-D17-008 · une collision ne relit plus toutes les requêtes", () => {
  it("App.jsx invalide les lecteurs de la clé refusée (repli total seulement sans lecteur connu)", async () => {
    const { readFileSync } = await import("node:fs");
    const APP = readFileSync(globalThis.process.env.AUD_APPJSX || new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const z = APP.split("\n");
    const i = z.findIndex((l) => l.includes('tt("Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert.")'));
    expect(i).toBeGreaterThan(0);
    expect(z[i + 1]).toContain("{const inv=invalidierungFuer({keys:[key]});if(!inv.queryKeys.length)queryClient.invalidateQueries();else for(const qk of inv.queryKeys)queryClient.invalidateQueries({queryKey:qk});}");
    const { invalidierungFuer } = await import("../../lib/echtzeitAbgleich.js");
    const inv = invalidierungFuer({ keys: ["state:unterkunft:elmarke"] });
    expect(inv.alle).toBe(false);
    // AUD (train 8, 04.11.2026) : la carte régénérée (scripts/echtzeit-karte.mjs) connaît maintenant aussi les lecteurs Anträge et Verwaltung de la marque ; la garantie reste : seulement les lecteurs, jamais tout.
    expect(inv.queryKeys).toContainEqual(["unterkunft"]);
    // rot-g 10.12 (carte régénérée) : + ["zwilling-ma"] — « Mein digitaler Zwilling » (a6333d31d4, 08.12, zwillingMa/quellen.js)
    // importe unterkunft/repository.js pour ses lectures locales ; un lecteur NOMMÉ de plus, toujours pas la relecture totale.
    expect(inv.alle).toBe(false);
    expect(inv.queryKeys.length).toBeLessThan(6);
  });
});

describe("AUD-D10-307 · le nombre des Pflicht-Dokumente compté une fois par instant", () => {
  it("deux sondages simultanés → un seul dokumente_offene_pflicht_zaehlen ; après la réponse, un nouveau", async () => {
    vi.resetModules();
    const { serverZaehlen } = await import("../../lib/dokument/serverZaehler.js");
    const aufrufe = [];
    const rpc = async (name) => { aufrufe.push(name); await new Promise((r) => setTimeout(r, 5)); return { data: { n: 3 }, error: null }; };
    const [a, b] = await Promise.all([serverZaehlen("offenePflicht", { rpc, nurZahl: true }), serverZaehlen("offenePflicht", { rpc, nurZahl: true })]);
    expect([a, b]).toEqual([3, 3]);
    expect(aufrufe).toEqual(["dokumente_offene_pflicht_zaehlen"]);
    await serverZaehlen("offenePflicht", { rpc, nurZahl: true });
    expect(aufrufe.length, "pas un cache : la lecture suivante repart").toBe(2);
  });
});
