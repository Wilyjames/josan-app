// ============================================================
//  03.11.2026 · PERF-0311 — KRAFTSTOFF / LOHN : MOINS DE LECTURES PAR GESTE,
//  LE CAS INTACT ; ONGLETS EN FILE ; REFUS DÉFINITIF DE LA PORTE DE LIGNE.
//
//  Hôte doublé (window.storage) qui COMPTE ses allers : get (valeur), kopf
//  (tête), set (CAS réel sur la version), et `stillSeit` (le canal temps réel
//  vivant et muet, ou non).
//   (d) Kraftstoff, Dispo : l'écran lit, le geste suit — AVANT : une tête par
//       geste ; APRÈS (Echtzeit muette) : 0 lecture ; Echtzeit qui a parlé ou
//       copie de plus de 15 s : la tête, comme avant ;
//   (d) Kraftstoff, Mitarbeiter (part) : AVANT une lecture pleine de la part
//       par geste ; APRÈS : 0 ;
//   (d) Lohn : `vmaRegelSetzen` (même règle) relisait state:lohnsaetze en
//       entier ; APRÈS : 0 ;
//   (c) un écrivain d'ailleurs que la Echtzeit n'a pas encore dit : le CAS
//       refuse, le geste relit EN ENTIER et rejoue — rien n'est écrasé ;
//   Zusatz ② deux onglets : les écritures d'une clé passent l'une après
//       l'autre (navigator.locks), sans collision contre soi-même ;
//   Zusatz ④ la porte de la ligne refuse (42501) : la saisie n'est plus
//       rejouée à chaque passage de la file (avant : « réseau », sans fin).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.setConfig({ testTimeout: 90_000, hookTimeout: 90_000 });

const FUEL = "state:fuelreq";
const LS_KEY = "state:lohnsaetze";

function host({ teil = [] } = {}) {
  const lager = new Map(); const spur = []; let uhr = 0; const w = { still: false, fremdVorSet: null };
  const am = () => new Date(Date.UTC(2026, 10, 3, 8, 0, uhr++)).toISOString();
  const setzen = (k, v) => { const alt = lager.get(k); lager.set(k, { value: typeof v === "string" ? v : JSON.stringify(v), version: (alt ? alt.version : 0) + 1, am: am() }); };
  const h = {
    async get(k) { spur.push("get:" + k); await Promise.resolve(); const r = lager.get(k); return r ? { value: r.value, version: r.version, am: teil.includes(k) ? undefined : r.am, da: true } : null; },
    async kopf(k) { spur.push("kopf:" + k); await Promise.resolve(); const r = lager.get(k); return r ? { version: r.version, am: r.am, da: !teil.includes(k) } : { version: null, am: null, da: false }; },
    async set(k, v, erw) {
      spur.push("set:" + k);
      if (w.fremdVorSet) { const f = w.fremdVorSet; w.fremdVorSet = null; f(); }
      await Promise.resolve();
      const r = lager.get(k);
      if (r && erw && erw.v != null && r.version !== erw.v) { const e = new Error("Kollision: " + k); e.kollision = true; throw e; }
      setzen(k, v); return { version: lager.get(k).version };
    },
    stillSeit() { return w.still; },
    alsTeilGelesen(k) { return teil.includes(k); }, teilSchluessel(k) { return teil.includes(k); },
    subscribe() { return () => {}; }, sitzungBeenden() {},
  };
  return { h, lager, spur, setzen, w };
}

const lagerVon = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
  key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
const fuel = () => ({ anfragen: [{ id: "a1", maId: "ma2", status: "eingereicht", createdAt: "2026-11-02T08:00:00Z" }], transaktionen: [], belege: [], bewegungen: [],
  chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: { schwelleProzent: 25 } });

let H, S;
async function laden(opt) {
  H = host(opt);
  H.setzen(FUEL, fuel());
  H.setzen("state:fuhrpark", { fahrzeuge: [], einstellungen: {} });
  H.setzen(LS_KEY, { vma: { aktiv: true, betrag: 14, gueltigAb: "2026-01-01" } });
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } });
  vi.stubGlobal("localStorage", lagerVon(new Map()));
  vi.stubGlobal("sessionStorage", lagerVon(new Map()));
  vi.stubGlobal("navigator", { onLine: true });
  vi.resetModules();
  S = await import("../../lib/storage.js");
  S.setDemo(false); window.storage = H.h;
}
const zaehle = (art, key) => H.spur.filter((x) => x === art + ":" + key).length;
const lesungen = (key) => zaehle("get", key) + zaehle("kopf", key);

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function kraftstoffGesten() {
  const K = await import("../../modules/kraftstoff/repository.js");
  await K.kraftstoffRepository.leitstand();             // l'écran
  H.spur.length = 0;
  await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: false });   // même état : la porte lit, n'écrit pas
  await K.kraftstoffRepository.verbrauchRegeln();
  return { K, lesen: lesungen(FUEL), voll: zaehle("get", FUEL) };
}

describe("(d) Kraftstoff — lectures réseau par geste", () => {
  it("Dispo : AVANT (Echtzeit inconnue) une tête par geste ; APRÈS (Echtzeit muette) 0", async () => {
    await laden();
    const vorher = await kraftstoffGesten();
    expect(vorher.voll).toBe(0);
    expect(vorher.lesen).toBe(2);           // une tête par geste
    await laden(); H.w.still = true;
    const nachher = await kraftstoffGesten();
    expect(nachher.lesen).toBe(0);
  });

  it("Mitarbeiter (part, sans `am`) : AVANT une lecture pleine de la part par geste ; APRÈS 0", async () => {
    await laden({ teil: [FUEL] });
    const K = await import("../../modules/kraftstoff/repository.js");
    await K.kraftstoffRepository.uebersicht("ma2"); H.spur.length = 0;
    await K.kraftstoffRepository.uebersicht("ma2"); await K.kraftstoffRepository.uebersicht("ma2");
    expect(zaehle("get", FUEL)).toBe(2);
    await laden({ teil: [FUEL] }); H.w.still = true;
    const K2 = await import("../../modules/kraftstoff/repository.js");
    await K2.kraftstoffRepository.uebersicht("ma2"); H.spur.length = 0;
    await K2.kraftstoffRepository.uebersicht("ma2"); await K2.kraftstoffRepository.uebersicht("ma2");
    expect(lesungen(FUEL)).toBe(0);
  });

  it("la Echtzeit a parlé (stillSeit faux) ou la copie a plus de 15 s : la tête, comme avant", async () => {
    await laden(); H.w.still = true;
    const K = await import("../../modules/kraftstoff/repository.js");
    await K.kraftstoffRepository.leitstand(); H.spur.length = 0;
    H.w.still = false;
    await K.kraftstoffRepository.leitstand();
    expect(H.spur).toEqual(["kopf:" + FUEL]);
    H.w.still = true;
    const echt = Date.now.bind(Date); const uhr = vi.spyOn(Date, "now").mockImplementation(() => echt() + 16_000);
    try { H.spur.length = 0; await K.kraftstoffRepository.leitstand(); } finally { uhr.mockRestore(); }
    expect(H.spur).toEqual(["kopf:" + FUEL]);
  });

  it("(c) écrivain d'ailleurs pas encore annoncé : le CAS refuse, le geste relit en entier et rejoue — rien n'est écrasé", async () => {
    await laden(); H.w.still = true;
    const K = await import("../../modules/kraftstoff/repository.js");
    await K.kraftstoffRepository.leitstand(); H.spur.length = 0;
    // juste avant notre écriture, l'autre navigateur écrit (la Echtzeit ne l'a pas encore dit)
    H.w.fremdVorSet = () => { const v = JSON.parse(H.lager.get(FUEL).value); v.konten = { ...v.konten, fremd: { x: 1 } }; H.setzen(FUEL, v); };
    await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true });
    expect(zaehle("set", FUEL)).toBe(2);           // refusé une fois, rejoué une fois
    expect(zaehle("get", FUEL)).toBe(1);           // le rejeu relit EN ENTIER (pas la copie)
    const ende = JSON.parse(H.lager.get(FUEL).value);
    expect(ende.konten.fremd).toEqual({ x: 1 });   // l'écriture de l'autre est gardée
    expect(ende.konten.ma2.aufrechnungFreigeschaltet).toBe(true);
  });
});

describe("(d) Lohn — vmaRegelSetzen relisait state:lohnsaetze", () => {
  it("AVANT : une lecture pleine par geste ; APRÈS (Echtzeit muette) : 0", async () => {
    const geste = async () => {
      const L = await import("../../modules/lohn/repository.js");
      await S.sGet(LS_KEY, null); H.spur.length = 0;   // l'écran Lohnsätze
      const r = await L.lohnRepository.vmaRegelSetzen({ regel: { aktiv: true, betrag: 14, gueltigAb: "2026-01-01" }, akteur: "Chefin", drole: "chefin" }).catch((e) => ({ fehler: e.message }));
      return { r, n: lesungen(LS_KEY) };
    };
    await laden();
    const vorher = await geste();
    expect(vorher.r.fehler).toBeUndefined();
    expect(vorher.r.unveraendert).toBe(true);
    expect(vorher.n).toBe(1);
    await laden(); H.w.still = true;
    const nachher = await geste();
    expect(nachher.r.unveraendert).toBe(true);
    expect(nachher.n).toBe(0);
  });
});

describe("Zusatz ② — une clé, un écrivain à la fois entre onglets", () => {
  // Web Locks minimal, partagé par les deux « onglets » (même origine).
  function webLocks() {
    const queues = new Map();
    return { request(name, opt, cb) {
      const f = typeof opt === "function" ? opt : cb;
      const vorher = queues.get(name) || Promise.resolve();
      const lauf = vorher.then(() => f({ name }));
      queues.set(name, lauf.catch(() => {}));
      return lauf;
    } };
  }
  it("deux onglets, même clé, même version lue : sans verrou une collision ; avec verrou l'un après l'autre, aucune", async () => {
    const lauf = async (mitLocks) => {
      const locks = mitLocks ? webLocks() : null;
      const geteilt = host(); geteilt.setzen(LS_KEY, { n: 0 });
      const tabs = [];
      for (let i = 0; i < 2; i++) {
        vi.resetModules();
        vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } });
        vi.stubGlobal("localStorage", lagerVon(new Map()));
        vi.stubGlobal("sessionStorage", lagerVon(new Map()));
        vi.stubGlobal("navigator", mitLocks ? { onLine: true, locks } : { onLine: true });
        const T = await import("../../lib/storage.js"); T.setDemo(false); window.storage = geteilt.h;
        tabs.push(T);
      }
      let kollisionen = 0;
      const geste = (T, wer) => T.sSeriell(LS_KEY, async () => {
        const v = await T.sGet(LS_KEY, {});
        await new Promise((r) => setTimeout(r, 5));
        try { await T.sSet(LS_KEY, { n: (v.n || 0) + 1, wer }); } catch (e) { if (e.kollision) kollisionen++; throw e; }
      }, 1).catch(() => {});
      await Promise.all([geste(tabs[0], "A"), geste(tabs[1], "B")]);
      return { kollisionen, n: JSON.parse(geteilt.lager.get(LS_KEY).value).n };
    };
    const ohne = await lauf(false);
    expect(ohne.kollisionen).toBe(1);
    const mit = await lauf(true);
    expect(mit.kollisionen).toBe(0);
    expect(mit.n).toBe(2);
  });

  it("sans Web Locks : la fonction part tout de suite (le chemin d'avant)", async () => {
    vi.stubGlobal("navigator", { onLine: true });
    const { mitKvSperre } = await import("../../lib/kvSperre.js");
    let lief = false;
    const r = mitKvSperre("josan-kv:x", () => { lief = true; return 7; });
    expect(lief).toBe(true);
    expect(await r).toBe(7);
  });
});

describe("Zusatz ④ — la porte de la ligne refuse (42501) : plus de rejeu sans fin", () => {
  it("le refus n'est plus pris pour le réseau : un seul envoi, la saisie retenue avec son motif", async () => {
    await laden();
    const KEY = "state:material";
    H.setzen(KEY, { bewegungen: [] });
    let tuerAn = false, versuche = 0;
    H.h.set = async () => { throw new TypeError("Failed to fetch"); };   // hors ligne : la saisie va en file
    S.zeilenTuerSetzen({ domaene: "material_test", passt: (k) => k === KEY, an: () => tuerAn,
      nachsenden: async () => { versuche++; const e = new Error("Keine Berechtigung"); e.code = "42501"; e.status = 403; throw e; } });
    await S.sGet(KEY, {});
    await S.sSet(KEY, { bewegungen: [{ id: "b1" }] }).catch(() => {});
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toContain(KEY);
    tuerAn = true;
    for (let i = 0; i < 4; i++) await S.ausstandSenden();
    expect(versuche).toBe(1);
    // H2 · storage.js:888 (06.11.2026) : sans empreinte de droits connue, le refus n'est plus retenté —
    // il est mis de côté au Papierkorb (conservé, visible), avec son motif ; jamais renvoyé comme « netz ».
    const korb = JSON.parse(localStorage.getItem("ausstand:papierkorb") || "{}")[KEY];
    const e = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")[KEY] || (Array.isArray(korb) ? korb[korb.length - 1] : korb);
    expect(e && e.grund).toBe("verweigert");
  });
});
