// ============================================================
//  LAUF 4 · banc · LE MAGASIN D'ÉQUIPE, SIMULÉ (05.11.2026)
// ------------------------------------------------------------
//  En démo, le magasin ne tient pas de version (src/lib/storage.js : `if(DEMO)`
//  sort avant `window.storage.set(key, json, version)`) : la colonne STALE
//  VERSION/CAS ne pouvait que se déclarer injouable (271 cellules). Ce module
//  donne au banc un SERVEUR À VERSIONS en mémoire, qui se comporte comme le
//  `window.storage` de l'équipe (src/supabase.js) sur ce qui compte ici :
//    · `get` rend { value, version } ;
//    · `set(key, json, erwartung)` refuse « Kollision: <key> » (avec
//      `kollision: true` et `serverStand`) quand la version attendue n'est
//      plus celle du serveur, et sinon avance la version.
//  Le magasin de la maison (storage.js) tourne alors en MODE ÉQUIPE, avec sa
//  vraie file, sa vraie reprise sur collision et sa vraie relecture.
//
//  LE PIÈGE (`falle`) : « un autre appareil a écrit entre ma lecture et mon
//  écriture ». À la PREMIÈRE écriture d'une clé piégée, le serveur pose
//  d'abord la valeur de l'autre appareil (version + 1). L'écriture de
//  l'onglet, préparée sur l'ancienne version, tombe donc en collision.
//
//  AUCUNE REQUÊTE NE SORT : `fetch` est remplacé, le temps de l'essai, par
//  une fonction qui refuse. Les variables Supabase de l'environnement ne
//  servent jamais au banc.
// ============================================================
import { MEM, setDemo, kontoWerteVergessen, spiegelVergessen } from "../../../../src/lib/storage.js";

const kopie = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

function localStorageNeu() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    clear: () => m.clear(),
  };
}

/**
 * Allume le mode équipe sur un serveur semé de `mem` (une version 1 par clé).
 * `falle` : { schluessel: Set<string>, wert: { [key]: valeur } } — la valeur
 * de l'autre appareil, posée juste avant la première écriture de la clé.
 * Rend { server, aus, stats }.
 */
export function teamAn(mem, falle = null) {
  const server = new Map();
  for (const [k, v] of Object.entries(mem || {})) if (v !== undefined) server.set(k, { value: JSON.stringify(v), version: 1 });
  const stats = { kollisionen: 0, falleGezogen: [], schreibungen: 0 };
  const offen = falle ? new Set(falle.schluessel) : new Set();
  const storage = {
    async get(key) { const z = server.get(key); return z ? { key, value: z.value, version: z.version } : null; },
    async set(key, value, erwartung) {
      // L'AUTRE ONGLET ÉCRIT TOUT D'UN COUP : à la première écriture d'une de
      // ses clés, le serveur reçoit TOUTES ses clés (pas seulement celle que
      // je touche) — sinon ses écritures sur les autres clés n'existeraient
      // jamais, et le contrôle les dirait perdues à tort.
      if (offen.has(key)) {
        stats.falleGezogen.push(key);
        for (const x of offen) {
          const z0 = server.get(x);
          const w = falle.wert[x];
          if (w === undefined) server.delete(x);
          else server.set(x, { value: JSON.stringify(w), version: (z0 ? z0.version : 0) + 1 });
        }
        offen.clear();
      }
      const z = server.get(key);
      const cur = z ? z.version : null;
      const ev = erwartung && erwartung.v != null ? erwartung.v : null;
      if (z && ev !== cur) {
        stats.kollisionen++;
        const e = new Error("Kollision: " + key);
        e.kollision = true;
        e.serverStand = { value: z.value, version: z.version };
        throw e;
      }
      const v = (cur || 0) + 1;
      server.set(key, { value, version: v });
      stats.schreibungen++;
      return { version: v };
    },
    async delete(key) { server.delete(key); return {}; },
    async list(prefix = "") { return { keys: [...server.keys()].filter((k) => k.startsWith(prefix)) }; },
  };
  const alt = {
    hatWindow: Object.prototype.hasOwnProperty.call(globalThis, "window"),
    window: globalThis.window,
    hatLs: Object.prototype.hasOwnProperty.call(globalThis, "localStorage"),
    localStorage: globalThis.localStorage,
    fetch: globalThis.fetch,
    mem: kopie({ ...MEM }),
  };
  globalThis.fetch = async () => { throw new Error("banc : aucune requête réseau en mode équipe simulé"); };
  if (!globalThis.window) globalThis.window = globalThis;
  globalThis.window.storage = storage;
  try { Object.defineProperty(globalThis, "localStorage", { value: localStorageNeu(), configurable: true, writable: true }); } catch { /* garde l'existant */ }
  // Le serveur fait foi : la mémoire de l'onglet repart vide, sans version connue.
  for (const k of Object.keys(MEM)) delete MEM[k];
  kontoWerteVergessen();
  try { spiegelVergessen(); } catch { /* miroir absent */ }
  setDemo(false);

  /** L'autre onglet n'a croisé aucune de mes écritures : il écrit après moi. */
  function falleNachholen() {
    for (const x of offen) {
      const z0 = server.get(x); const w = falle.wert[x];
      if (w === undefined) server.delete(x);
      else server.set(x, { value: JSON.stringify(w), version: (z0 ? z0.version : 0) + 1 });
    }
    offen.clear();
  }

  async function aus() {
    setDemo(true);
    kontoWerteVergessen();
    try { spiegelVergessen(); } catch { /* idem */ }
    try { delete globalThis.window.storage; } catch { globalThis.window.storage = undefined; }
    if (!alt.hatWindow) { try { delete globalThis.window; } catch { /* rien */ } } else globalThis.window = alt.window;
    if (alt.hatLs) { try { Object.defineProperty(globalThis, "localStorage", { value: alt.localStorage, configurable: true, writable: true }); } catch { /* rien */ } }
    else { try { delete globalThis.localStorage; } catch { /* rien */ } }
    globalThis.fetch = alt.fetch;
    for (const k of Object.keys(MEM)) delete MEM[k];
    Object.assign(MEM, alt.mem);
  }
  return { server, aus, stats, falleNachholen };
}

/** L'état du serveur, sous la forme de `MEM` (valeurs relues). */
export function serverAlsMem(server) {
  const mem = {};
  for (const [k, z] of server) { try { mem[k] = JSON.parse(z.value); } catch { mem[k] = z.value; } }
  return mem;
}

/** Laisse partir la file du magasin (écritures en série, reprises). */
export async function fileLeeren(tours = 40) {
  for (let i = 0; i < tours; i++) await new Promise((r) => setTimeout(r, 0));
}
