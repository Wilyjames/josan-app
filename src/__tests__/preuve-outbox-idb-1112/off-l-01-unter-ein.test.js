// ============================================================
//  PREUVE outbox_idb SOUS EIN (M2.t-urgent, 12.11.2026, ordre M2 16:08Z) — en local, sur la prod
//  c502a3e5b3. L'interrupteur `v2:outbox_idb` reste AUS au 35 (décision M2 14:30Z) : ce banc PROUVE
//  seulement ce qu'il ferait. DONNÉES INVENTÉES, aucun réseau, aucun navigateur.
//  Même scénario que le banc rouge PR-off-l-01 (m2/p-off-l-1112 @135cc50cde, profils-1111/
//  off-l-01-file-quadratique.rouge.test.js) : 60 saisies hors ligne de 180 caractères, puis le retour du
//  réseau et le rejeu. On compte des OCTETS et des APPELS (localStorage ET la base), aucune borne de temps.
//   ⓪ témoin : tout part, la file est vide, la base est vide ;
//   ①②③ les trois règles du banc off-l-01, sur localStorage, schalter allumé ;
//   ④ la base : nombre de transactions et octets posés LINÉAIRES (≤ 2 transactions et ≤ 3× la file par entrée) ;
//   ⑤ BASCULE AUS → EIN avec une file pleine en localStorage : rien n'est perdu, tout part, la sauvegarde
//     `:migriert` garde la file d'avant (le risque nommé par M2 : « perdre des pointages pendant la bascule »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
// vitest filtre la console : PREUVE_OUT=<fichier> y écrit les mesures.
const notieren = (s) => { if (process.env.PREUVE_OUT) fs.appendFileSync(process.env.PREUVE_OUT, s + "\n"); };

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const AUSSTAND = "ausstand:schreiben";
const N = 60;

function umgebung({ an = true, lsStart = {} } = {}) {
  const lager = new Map(); const server = new Map(); const idb = new Map();
  const zustand = { offline: false };
  const z = { get: 0, getOctets: 0, set: 0, setOctets: 0, tx: 0, puts: 0, putOctets: 0, dels: 0 };
  for (const [k, v] of Object.entries(lsStart)) lager.set(k, String(v));
  if (an) lager.set("v2:outbox_idb", "1");
  vi.stubGlobal("localStorage", {
    getItem: (k) => { const v = lager.has(k) ? lager.get(k) : null; if (k === AUSSTAND) { z.get++; z.getOctets += v ? v.length : 0; } return v; },
    setItem: (k, v) => { if (k === AUSSTAND) { z.set++; z.setOctets += String(v).length; } lager.set(k, String(v)); },
    removeItem: (k) => lager.delete(k),
    key: (i) => [...lager.keys()][i] ?? null,
    get length() { return lager.size; },
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      kontoId: () => "konto-banc",
      async get(k) { if (zustand.offline) throw new Error("kein Netz"); return server.has(k) ? { value: server.get(k) } : null; },
      async set(k, v) { if (zustand.offline) throw new Error("kein Netz"); server.set(k, v); },
    },
  });
  const fabrik = () => ({
    async alle() { return Object.fromEntries([...idb].map(([k, v]) => [k, structuredClone(v)])); },
    async anwenden(puts, dels) {
      z.tx++;
      for (const [k, v] of Object.entries(puts)) { z.puts++; z.putOctets += JSON.stringify(v).length; idb.set(k, structuredClone(v)); }
      for (const k of dels) { z.dels++; idb.delete(k); }
    },
    async leeren() { idb.clear(); },
  });
  return { lager, server, idb, zustand, z, fabrik };
}

let U;
beforeEach(() => { vi.resetModules(); vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function laden(fabrik) {
  const O = await import("../../lib/outboxIdb.js"); O._outboxBanc({ fabrik });
  const S = await import("../../lib/storage.js"); S.setDemo?.(false);
  return { O, S };
}
const nullen = () => Object.assign(U.z, { get: 0, getOctets: 0, set: 0, setOctets: 0, tx: 0, puts: 0, putOctets: 0, dels: 0 });

async function rejeuEin() {
  U = umgebung({ an: true });
  const { O, S } = await laden(U.fabrik);
  S.ausstehendeSchreibungen(); await O.outboxBereit();
  U.zustand.offline = true;
  for (let i = 0; i < N; i++) await S.sSet("state:offl-banc-" + i, { nr: i, text: "x".repeat(180) });
  await O.outboxDepot();
  const wartend = S.ausstehendeSchreibungen().length;
  const datei = JSON.stringify(Object.fromEntries(U.idb)).length;
  U.zustand.offline = false; nullen();
  const r = await S.ausstandSenden(); await O.outboxDepot();
  return { O, S, r, wartend, datei, z: { ...U.z } };
}

describe("PREUVE outbox_idb EIN · rejeu de 60 saisies hors ligne", () => {
  it("⓪ témoin : la file vit en base, les 60 entrées partent, file et base vides", async () => {
    const { O, S, r, wartend } = await rejeuEin();
    expect(O.outboxZustand().modus).toBe("idb");
    expect(wartend).toBe(N);
    expect(r.gesendet).toBe(N);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    expect(U.server.size).toBe(N);
    expect([...U.idb.keys()]).toEqual([]);
  });

  it("①②③ règles du banc off-l-01 sur localStorage : ≤ 3× la file écrite, < N réécritures, ≤ 10× relue", async () => {
    const { datei, z } = await rejeuEin();
    notieren(`[preuve outbox_idb] N=${N} · file ${datei} o · localStorage : écrit ${z.setOctets} o en ${z.set} setItem, relu ${z.getOctets} o en ${z.get} getItem`);
    expect(z.setOctets).toBeLessThanOrEqual(3 * datei);
    expect(z.set).toBeLessThan(N);
    expect(z.getOctets).toBeLessThanOrEqual(10 * datei);
  });

  it("④ la base : transactions et octets posés linéaires (≤ 2 tx et ≤ 3× la file par entrée partie)", async () => {
    const { datei, z } = await rejeuEin();
    notieren(`[preuve outbox_idb] base : ${z.tx} transactions, ${z.puts} puts (${z.putOctets} o), ${z.dels} dels, pour une file de ${datei} o`);
    expect(z.tx).toBeLessThanOrEqual(2 * N);
    expect(z.putOctets).toBeLessThanOrEqual(3 * datei);
    expect(z.dels).toBe(N);
  });

  it("⑤ BASCULE AUS → EIN avec 60 saisies en localStorage : rien n'est perdu, tout part, la sauvegarde :migriert reste", async () => {
    // 1) interrupteur ÉTEINT : 60 saisies hors ligne, la file est en localStorage
    U = umgebung({ an: false });
    let { S } = await laden(U.fabrik);
    U.zustand.offline = true;
    for (let i = 0; i < N; i++) await S.sSet("state:bascule-" + i, { nr: i, text: "y".repeat(180) });
    const avant = U.lager.get(AUSSTAND);
    expect(Object.keys(JSON.parse(avant)).length).toBe(N);
    // 2) l'app redémarre avec l'interrupteur ALLUMÉ (même disque, même serveur, réseau revenu)
    vi.resetModules(); vi.unstubAllGlobals();
    const disque = Object.fromEntries(U.lager); const serveur = U.server;
    U = umgebung({ an: true, lsStart: disque }); for (const [k, v] of serveur) U.server.set(k, v);
    const g = await laden(U.fabrik); S = g.S;
    S.ausstehendeSchreibungen(); await g.O.outboxBereit();
    expect(g.O.outboxZustand().modus).toBe("idb");
    expect(S.ausstehendeSchreibungen().length, "les 60 saisies d'avant la bascule sont dans la file").toBe(N);
    expect(U.lager.get(AUSSTAND + ":migriert"), "sauvegarde de la file d'avant").toBe(avant);
    const r = await S.ausstandSenden(); await g.O.outboxDepot();
    expect(r.gesendet).toBe(N);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    for (let i = 0; i < N; i++) { const w = U.server.get("state:bascule-" + i); expect(typeof w === "string" ? JSON.parse(w) : w, `saisie ${i} arrivée`).toEqual({ nr: i, text: "y".repeat(180) }); }
  });
});
