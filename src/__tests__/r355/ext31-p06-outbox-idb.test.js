// EXT-31 · 3.5.5 · Audit 26.10 P06 (Entscheid Koordinator #20, 28.10 19:58Z) —
// la file des écritures en IndexedDB, une entrée par clé, derrière le Schalter
// `v2:outbox_idb` (éteint par défaut). Éteint : localStorage, octet pour octet
// comme avant. Allumé : migration vérifiée, sauvegarde `:migriert` gardée,
// repli localStorage sans perte, dépôt avant le réseau.
import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

function stubLocalStorage(start = {}) {
  const m = new Map(Object.entries(start));
  const spur = [];   // [op, clé, valeur]
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { spur.push(["set", k, String(v)]); m.set(k, String(v)); },
    removeItem: (k) => { spur.push(["rm", k]); m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    _m: m, _spur: spur,
  };
}

/** Une base IndexedDB en mémoire : transaction tout-ou-rien, qui compte les octets. */
function fakeIdb(lager = new Map()) {
  const z = { tx: 0, putBytes: 0, puts: 0, fehler: null, geoeffnet: 0 };
  const fabrik = () => {
    z.geoeffnet++;
    return {
      async alle() { if (z.fehler === "alle") throw new Error("idb alle"); return Object.fromEntries([...lager].map(([k, v]) => [k, structuredClone(v)])); },
      async anwenden(puts, dels) {
        z.tx++;
        if (z.fehler === "anwenden") throw new Error("idb quota");   // rien n'est appliqué : tout ou rien
        for (const [k, v] of Object.entries(puts)) { lager.set(k, structuredClone(v)); z.puts++; z.putBytes += JSON.stringify(v).length; }
        for (const k of dels) lager.delete(k);
      },
      async leeren() { lager.clear(); },
    };
  };
  return { fabrik, lager, z };
}

function teamStore() {
  const lager = new Map();
  const st = {
    kontoId() { return null; },
    async get(k) { const v = lager.get(k); return v ? { value: v.value, version: v.version, da: true } : null; },
    async set(k, v) { const version = (lager.get(k)?.version || 0) + 1; lager.set(k, { value: v, version }); if (st.beimSet) st.beimSet(k); return { version }; },
    subscribe() { return () => {}; },
  };
  return st;
}

let S, O, ls, idb;
async function aufbauen({ schalter = false, lsStart = {}, idbLager, mitOutboxMock = false } = {}) {
  ls = stubLocalStorage({ ...lsStart, ...(schalter ? { "v2:outbox_idb": "1" } : {}) });
  ls._spur.length = 0;
  vi.stubGlobal("window", { storage: teamStore() });
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("indexedDB", new Proxy({}, { get() { throw new Error("indexedDB touché"); } }));
  vi.resetModules();
  if (mitOutboxMock) {
    // « aujourd'hui » : storage.js sans la file IndexedDB
    vi.doMock("../../lib/outboxIdb.js", () => ({
      outboxIdbAn: () => false, outboxSchreiben: () => false, outboxDepot: () => Promise.resolve(),
      outboxStarten: () => null, outboxBereit: () => Promise.resolve(),
    }));
  } else vi.doUnmock("../../lib/outboxIdb.js");
  idb = fakeIdb(idbLager);
  if (!mitOutboxMock) { O = await import("../../lib/outboxIdb.js"); O._outboxBanc({ fabrik: idb.fabrik }); }
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock("../../lib/outboxIdb.js"); vi.resetModules(); vi.restoreAllMocks(); });

const gross = (i) => ({ i, text: "x".repeat(2000) });
const eintraege = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`state:k${i}`, { json: JSON.stringify(gross(i)), grund: "netz", am: 1 }]));

async function szenario() {
  for (let i = 0; i < 20; i++) S.schreibungVormerken(`state:k${i}`, gross(i));
  await S.sSet("state:online", { a: 1 });
  S.schreibungVormerken("state:k3", gross(33));
  await new Promise((r) => setTimeout(r, 0));
}

describe("P06 — Schalter éteint : localStorage octet pour octet comme aujourd'hui", () => {
  it("même trace localStorage que storage.js sans la file IndexedDB ; IndexedDB jamais ouvert", async () => {
    await aufbauen({ mitOutboxMock: true });
    await szenario();
    const norm = (x) => JSON.stringify(x).replace(/\d{13}/g, "T");   // Date.now() : l'heure seule diffère
    const heute = ls._spur.map(norm);
    await aufbauen({ schalter: false });
    await szenario();
    const jetzt = ls._spur.map(norm);
    expect(jetzt.length).toBeGreaterThan(20);
    expect(jetzt).toEqual(heute);
    expect(idb.z.geoeffnet).toBe(0);
  });
});

describe("P06 — Schalter allumé : une entrée par clé", () => {
  it("VORHER (Schalter éteint) : la 21e saisie réécrit la file ENTIÈRE en localStorage", async () => {
    await aufbauen({ schalter: false });
    for (let i = 0; i < 20; i++) S.schreibungVormerken(`state:k${i}`, gross(i));
    const n = ls._spur.length;
    S.schreibungVormerken("state:k20", gross(20));
    const bytes = ls._spur.slice(n).filter((x) => x[1] === "ausstand:schreiben").reduce((a, x) => a + x[2].length, 0);
    console.log("[EXT-31 P06] vorher Bytes 21e saisie:", bytes);
    expect(bytes).toBeGreaterThan(40_000);
  });

  it("21e saisie avec 20 en attente : octets écrits ≈ UNE entrée, pas la file entière", async () => {
    await aufbauen({ schalter: true });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    for (let i = 0; i < 20; i++) S.schreibungVormerken(`state:k${i}`, gross(i));
    await O.outboxDepot();
    const vorher = { bytes: idb.z.putBytes, ls: ls._spur.filter((x) => x[1] === "ausstand:schreiben").length };
    S.schreibungVormerken("state:k20", gross(20));
    await O.outboxDepot();
    const bytes = idb.z.putBytes - vorher.bytes;
    console.log("[EXT-31 P06] nachher Bytes 21e saisie:", bytes);
    expect(bytes).toBeLessThan(2600);   // une entrée (~2,1 Ko) ; la file entière en ferait ~44 Ko
    expect(ls._spur.filter((x) => x[1] === "ausstand:schreiben").length).toBe(vorher.ls);
    expect(S.ausstehendeSchreibungen().length).toBe(21);
  });

  it("déposé en IndexedDB AVANT le réseau", async () => {
    await aufbauen({ schalter: true });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    let imVol = null;
    window.storage.beimSet = (k) => { if (k === "state:y") imVol = idb.lager.has("state:y"); };
    await S.sSet("state:y", { a: 2 });
    expect(imVol).toBe(true);
    await O.outboxDepot();
    expect(idb.lager.has("state:y")).toBe(false);   // réponse reçue : retirée de la file
  });
});

describe("P06 — migration, sauvegarde, repli, arrêt au milieu, retour", () => {
  it("migration : n entrées passent, relues ; `ausstand:schreiben:migriert` garde l'original ; rien d'effacé", async () => {
    const alt = JSON.stringify(eintraege(5));
    await aufbauen({ schalter: true, lsStart: { "ausstand:schreiben": alt } });
    expect(S.ausstehendeSchreibungen().length).toBe(5);
    await O.outboxBereit();
    expect([...idb.lager.keys()].sort()).toEqual(Object.keys(eintraege(5)).sort());
    expect(ls.getItem("ausstand:schreiben")).toBeNull();
    expect(ls.getItem("ausstand:schreiben:migriert")).toBe(alt);
    expect(ls.getItem("ausstand:outbox-idb")).toBe("1");
    expect(S.ausstehendeSchreibungen().length).toBe(5);
  });

  it("repli : IndexedDB refuse → la file entière en localStorage, 0 perte", async () => {
    await aufbauen({ schalter: true });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    for (let i = 0; i < 3; i++) S.schreibungVormerken(`state:k${i}`, gross(i));
    await O.outboxDepot();
    idb.z.fehler = "anwenden";
    S.schreibungVormerken("state:k9", gross(9));
    await O.outboxDepot();
    const imLs = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(imLs).sort()).toEqual(["state:k0", "state:k1", "state:k2", "state:k9"]);
    S.schreibungVormerken("state:k10", gross(10));   // ensuite : localStorage, comme aujourd'hui
    expect(Object.keys(JSON.parse(ls.getItem("ausstand:schreiben")))).toContain("state:k10");
  });

  it("arrêt au milieu de la migration : localStorage intact ; au départ suivant, tout passe une fois", async () => {
    const alt = JSON.stringify(eintraege(4));
    const lager = new Map();
    await aufbauen({ schalter: true, lsStart: { "ausstand:schreiben": alt }, idbLager: lager });
    idb.z.fehler = "anwenden";
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    expect(ls.getItem("ausstand:schreiben")).toBe(alt);
    expect(ls.getItem("ausstand:schreiben:migriert")).toBeNull();
    expect(lager.size).toBe(0);
    await aufbauen({ schalter: true, lsStart: { "ausstand:schreiben": alt }, idbLager: lager });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    expect(lager.size).toBe(4);
    expect(S.ausstehendeSchreibungen().length).toBe(4);
  });

  it("Schalter rallumé après un repli : une entrée déjà réglée que seule la base garde ne revient pas", async () => {
    const lager = new Map([["state:alt", { json: "\"vieux\"", grund: "netz", am: 1 }]]);
    await aufbauen({ schalter: true, lsStart: { "ausstand:schreiben": JSON.stringify(eintraege(2)) }, idbLager: lager });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    expect(lager.has("state:alt")).toBe(false);
    expect(S.ausstehendeSchreibungen().length).toBe(2);
  });

  it("Schalter éteint ensuite : la file revient en localStorage, puis la base est vidée", async () => {
    const lager = new Map(Object.entries(eintraege(3)));
    await aufbauen({ schalter: false, lsStart: { "ausstand:outbox-idb": "1" }, idbLager: lager });
    S.ausstehendeSchreibungen();
    await O.outboxBereit();
    await new Promise((r) => setTimeout(r, 0));
    expect(Object.keys(JSON.parse(ls.getItem("ausstand:schreiben"))).length).toBe(3);
    expect(S.ausstehendeSchreibungen().length).toBe(3);
    expect(lager.size).toBe(0);
    expect(ls.getItem("ausstand:outbox-idb")).toBeNull();
  });
});
