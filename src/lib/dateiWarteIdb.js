// ============================================================
//  L-REFUS-7 · ba04-6 (12.11.2026) — la porte IndexedDB de la file des
//  fichiers hors ligne (files.js). Native, SANS dépendance : idb-keyval n'est
//  pas dans package.json (il ne vient qu'avec tesseract.js), une file de prod
//  ne repose pas sur une dépendance de passage.
//  Base `josan-dateien`, magasin `warten`, clés = id du fichier.
//  `dateiWarteIdb()` rend { get, set, del, keys } en Promise, ou `null` quand
//  le navigateur n'a pas d'IndexedDB.
// ============================================================
const DB = "josan-dateien";
const STORE = "warten";

function anfrage(req) {
  return new Promise((ok, nein) => { req.onsuccess = () => ok(req.result); req.onerror = () => nein(req.error); });
}

export function dateiWarteIdb(idb = typeof indexedDB !== "undefined" ? indexedDB : null, name = DB) {
  if (!idb || typeof idb.open !== "function") return null;
  let offen = null;
  const db = () => {
    if (offen) return offen;
    offen = new Promise((ok, nein) => {
      const req = idb.open(name, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => nein(req.error);
      req.onblocked = () => nein(new Error("IndexedDB " + name + " blockiert"));
    });
    offen.catch(() => { offen = null; });   // un échec d'ouverture n'est pas retenu : le prochain appel retente
    return offen;
  };
  const mit = async (modus, fn) => {
    const d = await db();
    const tx = d.transaction(STORE, modus);
    const fertig = new Promise((ok, nein) => { tx.oncomplete = () => ok(); tx.onerror = () => nein(tx.error); tx.onabort = () => nein(tx.error || new Error("IndexedDB abgebrochen")); });
    const r = await anfrage(fn(tx.objectStore(STORE)));
    if (modus === "readwrite") await fertig;
    return r;
  };
  return {
    get: (id) => mit("readonly", (s) => s.get(String(id))),
    set: (id, v) => mit("readwrite", (s) => s.put(v, String(id))).then(() => undefined),
    del: (id) => mit("readwrite", (s) => s.delete(String(id))).then(() => undefined),
    keys: () => mit("readonly", (s) => s.getAllKeys()),
  };
}
