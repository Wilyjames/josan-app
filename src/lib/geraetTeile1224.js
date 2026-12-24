// ============================================================
//  SRV2-SCHNELL (24.12.2026) — WAS SICH FAST NIE ÄNDERT, BLEIBT AUF DEM GERÄT.
//  Der Katalog der Vorgänge und seine Autonomie (707 + 462 KB, in Produktion gemessen) reisten bei jeder Öffnung ganz. Der Server gibt sie in Stücken mit Fingerabdruck
//  (planspiel_buendel_teile_1224_lesen, 20261223667000) ; hier liegen die Stücke in IndexedDB, und beim nächsten Mal reist nur, was neu ist.
//   · Ein Stück gilt nur, wenn der Server JETZT, mit den Rechten dieser Person, genau diesen Fingerabdruck nennt : veraltet kann es nicht sein.
//   · Nur die großen Listen (Vorgänge, Anker). Gründe, Namen, Einstellungen und das eigene Profil kommen immer frisch und werden nie abgelegt.
//   · Je Konto : was einem anderen gehört, wird nie gegeben und beim Lesen gelöscht. Beim Abmelden geht alles (AuthGate ruft kopfBasisVergessen, das ruft teileVergessen).
//   · Ohne IndexedDB, oder wenn es hängt : wie bisher, alles vom Server.
// ============================================================
const DB_NAME = "josan-teile-1224", STORE = "teile", ALTER_MS = 14 * 86400000;
const anfrage = (r) => new Promise((ok, nein) => { r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
const fertig = (tx) => new Promise((ok, nein) => { tx.oncomplete = () => ok(); tx.onerror = () => nein(tx.error); tx.onabort = () => nein(tx.error || new Error("abort")); });
function idbLager() {
  if (typeof indexedDB === "undefined") return null; let db = null;
  const auf = () => db || (db = new Promise((ok, nein) => { const r = indexedDB.open(DB_NAME, 1); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); }; r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; nein(r.error); }; }));
  const tun = async (f) => { const tx = (await auf()).transaction(STORE, "readwrite"); f(tx.objectStore(STORE)); await fertig(tx); };
  return { async lesen(k) { return anfrage((await auf()).transaction(STORE, "readonly").objectStore(STORE).get(k)); }, schreiben: (k, w) => tun((s) => s.put(w, k)), leeren: () => tun((s) => s.clear()) };
}
let lager, generation = 0;
const magazin = () => { if (lager === undefined) { try { lager = idbLager(); } catch { lager = null; } } return lager; };

/** Die Stücke einer Lesung für dieses Konto : Map(Fingerabdruck → Text). Leer, wenn nichts da ist. */
export async function teileLaden(konto, f, jetzt = Date.now()) {
  const m = magazin(); if (!m || !konto) return new Map();
  try {
    const x = await m.lesen(f); if (!x) return new Map();
    if (x.konto !== konto || !Array.isArray(x.teile) || !(jetzt - x.am >= 0 && jetzt - x.am <= ALTER_MS)) { await m.leeren(); return new Map(); }
    return new Map(x.teile);
  } catch { return new Map(); }
}
/** Legt die Stücke ab ; nach einem Abmelden nichts mehr (`gen` : die Generation beim Losschicken). */
export async function teileMerken(konto, f, teile, gen = generation, jetzt = Date.now()) {
  const m = magazin(); if (!m || !konto || gen !== generation) return false;
  try { await m.schreiben(f, { konto, am: jetzt, teile: [...teile] }); return true; } catch { return false; }
}
export const teileGeneration = () => generation;
export function teileVergessen() { generation++; const m = magazin(); return m ? Promise.resolve().then(() => m.leeren()).then(() => true, () => false) : Promise.resolve(false); }
/** Für die Proben : ein Lager { lesen, schreiben, leeren }, null = keines, undefined = das des Browsers. */
export const _teileLager = (l) => { lager = l; };

/** Was buendel.js braucht ; `konto()` : das angemeldete Konto oder null. */
export const geraetTeile = (konto) => ({ konto, laden: teileLaden, merken: teileMerken, generation: teileGeneration });
