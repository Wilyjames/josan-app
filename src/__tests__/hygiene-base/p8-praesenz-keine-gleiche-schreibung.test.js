// ============================================================
//  HYGIÈNE BASE · POINT 8 (8-analyse §3.3, prio 8) — « plan:praesenz:* réécrit
//  à l'identique ». Ce banc MESURE la porte du client, battement après
//  battement, avec une horloge simulée :
//   ① aucune écriture de `plan:praesenz:<tag>` n'écrit la valeur déjà là ;
//   ② un Kasten ouvert 30 min (battement 30 s, comme App.jsx) écrit au plus
//     une fois par minute (TTL 90 s, saut tant qu'il reste > 30 s) ;
//   ③ un onglet SANS Kasten, ou un Kasten refermé, n'écrit plus rien ;
//   ④ une session échue d'un collègue part en UNE écriture, pas une par
//     battement.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const spur = [];
const modus = { zeile: false };
vi.mock("../../lib/schreibZeile.js", async (orig) => {
  const echt = await orig();
  return { ...echt, zeileSchreibenAn: (d) => (d === "praesenz" ? modus.zeile : echt.zeileSchreibenAn(d)) };
});
vi.mock("../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async () => null };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    // En prod (mode équipe), sGet rend une COPIE à chaque appel (planung.js:1678 s'y fie) ;
    // la doublure DEMO rend l'objet de MEM par référence. On rend la copie, comme la prod.
    sGet: async (k, fb) => { const v = await echt.sGet(k, fb); return v && typeof v === "object" ? structuredClone(v) : v; },
    sSet: (k, v, ...r) => {
      if (String(k).startsWith("plan:praesenz:")) {
        spur.push({ vorher: JSON.stringify(echt.MEM[k] === undefined ? null : echt.MEM[k]), nachher: JSON.stringify(v) });
      }
      return echt.sSet(k, v, ...r);
    },
  };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { planungRepository, praesenzKey, _kastenOffenLeeren, sitzungsKennung } = await import("../../data/repositories/planung.js");

const TAG = "02.11-08.11.26";
let uhr = Date.parse("2026-11-04T08:00:00Z");
const schlag = async (kasten) => { await planungRepository.praesenzSetzen(TAG, kasten); await planungRepository.praesenzLesen(TAG); uhr += 30000; };
const gleiche = () => spur.filter((s) => s.vorher === s.nachher).length;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test Disponent", drole: "master" });
  _kastenOffenLeeren();
  spur.length = 0;
  modus.zeile = false;
  uhr = Date.parse("2026-11-04T08:00:00Z");
  vi.spyOn(Date, "now").mockImplementation(() => uhr);
});
afterEach(() => { vi.restoreAllMocks(); });

for (const zeile of [false, true]) describe(`HYGIÈNE BASE · 8 — mode ${zeile ? "zeile (U3, prod)" : "KV"} — la présence n'écrit jamais deux fois la même chose`, () => {
  beforeEach(() => { modus.zeile = zeile; });
  it("① + ② : 30 min de Kasten ouvert → aucune écriture identique, au plus une par minute", async () => {
    for (let i = 0; i < 60; i++) await schlag("Nordstrecke");
    expect(gleiche()).toBe(0);
    expect(spur.length).toBeGreaterThan(0);
    expect(spur.length).toBeLessThanOrEqual(31);
  });

  it("③ : sans Kasten, puis Kasten refermé → plus aucune écriture", async () => {
    for (let i = 0; i < 20; i++) await schlag("");
    expect(spur.length).toBe(0);
    await schlag("Nordstrecke");
    await schlag("");
    const n = spur.length;
    for (let i = 0; i < 20; i++) await schlag("");
    expect(spur.length).toBe(n);
    expect(gleiche()).toBe(0);
    expect(MEM[praesenzKey(TAG)]).toEqual({});
  });

  it("④ : la session échue d'un collègue part au premier battement, puis plus jamais", async () => {
    MEM[praesenzKey(TAG)] = { "sz-collegue": { name: "Kollege", kasten: "Süd", seit: "x", bis: uhr - 1 } };
    await schlag("Nordstrecke");
    // KV : une écriture. zeile : ① ma ligne, ② le ménage (planung.js praesenzSchreiben) — deux valeurs DIFFÉRENTES.
    expect(spur.length).toBe(zeile ? 2 : 1);
    expect(Object.keys(MEM[praesenzKey(TAG)])).toEqual([sitzungsKennung()]);
    for (let i = 0; i < 10; i++) await schlag("Nordstrecke");
    expect(gleiche()).toBe(0);
  });

  it("⑤ : le départ (pagehide puis démontage, deux fois) n'écrit qu'une fois", async () => {
    await schlag("Nordstrecke");
    const n = spur.length;
    await planungRepository.praesenzVerlassen(TAG);
    await planungRepository.praesenzVerlassen(TAG);
    expect(spur.length).toBe(n + 1);   // aucune session échue : ② n'a rien à faire, même en zeile
    expect(gleiche()).toBe(0);
  });
});
