// ============================================================
//  28.10.2026 · EXT-31 · Audit P06 — LA FILE DES ÉCRITURES EN INDEXEDDB.
//  (Entscheid Koordinator #20, 19:58Z : en 3.5.5, derrière le Schalter
//  `outbox_idb`, ÉTEINT par défaut ; la sauvegarde `ausstand:schreiben:migriert`
//  reste une release ; rien n'est effacé.)
//
//  CE QUI CHANGE, SCHALTER ALLUMÉ. `ausstand:schreiben` était UN objet JSON
//  dans localStorage, réécrit EN ENTIER à chaque saisie (sérialisation
//  synchrone de toute la file). Ici : une entrée IndexedDB par clé ; une
//  saisie ne pose QUE les entrées qui ont changé, en UNE transaction.
//  La copie mémoire (`ausstandCache` de storage.js) reste la vérité de
//  l'onglet : la lecture reste synchrone, rien ne change pour les appelants.
//
//  DÉPOSÉ AVANT LE RÉSEAU. `depot()` rend la promesse de la transaction qui
//  porte l'état courant ; `sSet` l'attend avant d'envoyer (comme il attendait
//  hier le `localStorage.setItem`).
//
//  MIGRATION. Au premier départ allumé, les entrées de localStorage passent en
//  UNE transaction, sont relues et comparées ; SEULEMENT ensuite la clé
//  localStorage devient `ausstand:schreiben:migriert` (sauvegarde, pas
//  d'effacement). Retour au Schalter éteint : le chemin inverse (IndexedDB →
//  localStorage, vérifié, puis la base vidée), pour que le code d'aujourd'hui
//  retrouve ses saisies.
//
//  REPLI. IndexedDB absent ou en échec (navigation privée, quota, vieux
//  Safari) : la file repart en localStorage, ENTIÈRE, comme aujourd'hui.
//  Aucune saisie perdue ; dans le doute, elle existe deux fois.
// ============================================================

export const OUTBOX_SCHALTER = "v2:outbox_idb";   // "1" = allumé
export const OUTBOX_MARKE = "ausstand:outbox-idb";         // posé tant que la file vit en IndexedDB
export const SICHERUNG_SUFFIX = ":migriert";
const DB_NAME = "josan-outbox";
const STORE = "ausstand";

/** Le Schalter, lu UNE fois par onglet (une file ne change pas de maison en cours de route). */
let an = null;
export function outboxIdbAn() {
  if (an !== null) return an;
  try { an = typeof localStorage !== "undefined" && localStorage.getItem(OUTBOX_SCHALTER) === "1" && backendDa(); }
  catch { an = false; }
  return an;
}

// ---------- le backend : IndexedDB réel, remplaçable au banc ----------
const anfrage = (r) => new Promise((ok, nein) => { r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
const fertig = (tx) => new Promise((ok, nein) => {
  tx.oncomplete = () => ok(); tx.onerror = () => nein(tx.error); tx.onabort = () => nein(tx.error || new Error("abort"));
});
function idbBackend() {
  let db = null;
  const oeffnen = () => db || (db = new Promise((ok, nein) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { db = null; nein(r.error); };
  }));
  return {
    async alle() {
      const d = await oeffnen();
      const tx = d.transaction(STORE, "readonly"); const s = tx.objectStore(STORE);
      const [keys, werte] = await Promise.all([anfrage(s.getAllKeys()), anfrage(s.getAll())]);
      const o = {}; keys.forEach((k, i) => { o[k] = werte[i]; }); return o;
    },
    /** puts {clé: entrée} et dels [clé] : UNE transaction, tout ou rien. */
    async anwenden(puts, dels) {
      const d = await oeffnen();
      const tx = d.transaction(STORE, "readwrite"); const s = tx.objectStore(STORE);
      for (const [k, v] of Object.entries(puts)) s.put(v, k);
      for (const k of dels) s.delete(k);
      await fertig(tx);
    },
    async leeren() {
      const d = await oeffnen();
      const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).clear(); await fertig(tx);
    },
  };
}
let backendFabrik = () => idbBackend();
function backendDa() { return backendFabrik !== idbBackendFabrik || typeof indexedDB !== "undefined"; }
const idbBackendFabrik = backendFabrik;

// ---------- l'état de l'onglet ----------
let backend = null;
let stand = {};            // clé → JSON de l'entrée, telle que la base la porte
let kette = Promise.resolve();
let geplant = null;        // la vidange en attente (une seule à la fois)
let modus = "aus";         // aus | start | idb | ls (repli)
let hooks = null;          // { lesen, setzen, lsSchreiben, key }

const ser = (v) => JSON.stringify(v);
const nimm = (fn) => { const p = kette.then(fn, fn); kette = p.then(() => {}, () => {}); return p; };

function zurLs(grund) {
  // REPLI : la file entière repart en localStorage, comme aujourd'hui.
  modus = "ls";
  try { hooks && hooks.lsSchreiben(hooks.lesen()); } catch { /* le quota dira le reste */ }
  try { console.warn("[outbox] IndexedDB indisponible, file en localStorage :", grund); } catch { /* sans console */ }
}

async function vidange() {
  geplant = null;
  if (modus !== "idb") return;
  const jetzt = hooks.lesen();
  const puts = {}; const dels = [];
  for (const [k, v] of Object.entries(jetzt)) { const s = ser(v); if (stand[k] !== s) puts[k] = v; }
  for (const k of Object.keys(stand)) if (!(k in jetzt)) dels.push(k);
  if (!Object.keys(puts).length && !dels.length) return;
  try {
    await backend.anwenden(puts, dels);
    for (const [k, v] of Object.entries(puts)) stand[k] = ser(v);
    for (const k of dels) delete stand[k];
  } catch (e) { zurLs(String((e && e.message) || e)); }
}

/** storage.js : la file a changé. Rend `true` si IndexedDB la prend en charge
 *  (la copie mémoire est à jour, le dépôt suit dans `depot()`), `false` si
 *  l'appelant doit écrire en localStorage (Schalter éteint, ou repli). */
export function outboxSchreiben() {
  // pendant le départ (`start`), la file s'écrit encore en localStorage : un
  // arrêt au milieu de la migration ne coûte rien
  if (modus !== "idb") return false;
  if (!geplant) geplant = nimm(vidange);
  return true;
}

/** La promesse du dépôt de l'état courant (vide si rien n'attend). */
export function outboxDepot() {
  return geplant || kette;
}

/** Démarre la file en IndexedDB (Schalter allumé) ou rapatrie une file
 *  restée en IndexedDB (Schalter éteint, marque présente). Appelé UNE fois,
 *  à la première lecture de la file. */
let bereit = Promise.resolve();
/** La file est-elle chargée ? (Schalter allumé : après la migration et la lecture de la base.) */
export function outboxBereit() { return bereit; }

export function outboxStarten(h) {
  hooks = h;
  if (outboxIdbAn()) {
    modus = "start";
    backend = backendFabrik();
    bereit = nimm(einziehen);
    return bereit;
  }
  let marke = null;
  try { marke = localStorage.getItem(OUTBOX_MARKE); } catch { /* sans stockage */ }
  if (marke && backendDa()) { backend = backendFabrik(); bereit = nimm(ausziehen); return bereit; }
  return null;
}

const lsLesen = () => { try { return localStorage.getItem(hooks.key); } catch { return null; } };
async function einziehen() {
  let ls = lsLesen();
  try {
    // ① la migration : tout en une transaction, relu, comparé
    // Quand localStorage porte la file, elle est ENTIÈRE (premier départ, ou
    // après un repli qui l'y a réécrite toute) : une entrée que seule la base
    // porte encore est déjà réglée, la rejouer renverrait une vieille valeur.
    // 30.10.2026 · K3-FIX-GPT-RETEST (GPT P06) : pendant ces `await`, l'onglet
    // écrit encore en localStorage (`start`). On recommence tant que
    // localStorage a bougé ; la sauvegarde et le retrait qui suivent sont
    // synchrones, sur le stand que la base vient de prendre.
    for (let runde = 0; ls != null && runde < 20; runde++) {
      let alt = {};
      try { alt = JSON.parse(ls) || {}; } catch { alt = {}; }
      const vorher = await backend.alle();
      const veraltet = Object.keys(vorher).filter((k) => !(k in alt));
      if (veraltet.length) { try { console.info("[outbox] entrées réglées retirées de la base :", veraltet.length); } catch { /* sans console */ } }
      await backend.anwenden(alt, veraltet);
      const zurueck = await backend.alle();
      for (const [k, v] of Object.entries(alt)) if (ser(zurueck[k]) !== ser(v)) throw new Error("migration: " + k + " relu différent");
      const danach = lsLesen();
      if (danach === ls) break;
      ls = danach;
    }
    if (ls != null && lsLesen() !== ls) throw new Error("migration: localStorage bouge encore");
    if (ls != null) {
      // sauvegarde, jamais d'effacement : une release, décision F2
      let ziel = hooks.key + SICHERUNG_SUFFIX;
      try { if (localStorage.getItem(ziel) != null) ziel += ":" + Date.now(); localStorage.setItem(ziel, ls); localStorage.removeItem(hooks.key); }
      catch (e) { throw new Error("sauvegarde: " + String((e && e.message) || e), { cause: e }); }
    }
    try { localStorage.setItem(OUTBOX_MARKE, "1"); } catch { /* la marque manque : le retour éteint lira localStorage */ }
    // ② l'état de la base, et ce que l'onglet a saisi pendant l'ouverture
    const basis = await backend.alle();
    stand = {}; for (const [k, v] of Object.entries(basis)) stand[k] = ser(v);
    const onglet = hooks.lesen();
    hooks.setzen({ ...basis, ...onglet });   // une saisie de cet onglet est plus neuve
    modus = "idb";
    await vidange();
    // l-revue-c 11.11 (R24-04) : une saisie pendant l'attente de ② (encore `start`) a réécrit la clé
    // localStorage. Rien ne la retirait : au départ suivant, prise pour « la file ENTIÈRE », elle faisait
    // retirer de la base les saisies faites après. Si la base porte tout ce qu'elle contient, elle part
    // en sauvegarde (jamais d'effacement, décision F2) ; sinon elle reste (dans le doute, deux fois).
    const spaet = modus === "idb" ? lsLesen() : null;
    if (spaet != null) {
      let f = null; try { f = JSON.parse(spaet); } catch { f = null; }
      if (f && typeof f === "object" && Object.entries(f).every(([k, v]) => stand[k] === ser(v))) {
        let ziel = hooks.key + SICHERUNG_SUFFIX;
        try { if (localStorage.getItem(ziel) != null) ziel += ":" + Date.now(); localStorage.setItem(ziel, spaet); localStorage.removeItem(hooks.key); }
        catch { /* la clé reste : la file y est entière, rien n'est perdu */ }
      }
    }
  } catch (e) {
    // rien n'a été retiré de localStorage avant la relecture : la file y est entière
    zurLs(String((e && e.message) || e));
  }
}

async function ausziehen() {
  try {
    const basis = await backend.alle();
    const onglet = hooks.lesen();
    const zusammen = { ...basis, ...onglet };
    if (Object.keys(basis).length) {
      if (!hooks.lsSchreiben(zusammen)) return;          // quota : la base garde tout, on réessaiera
      hooks.setzen(zusammen);
      const relu = JSON.parse(localStorage.getItem(hooks.key) || "{}");
      for (const k of Object.keys(basis)) if (!(k in relu)) return;   // pas relu : on ne vide rien
    }
    await backend.leeren();
    localStorage.removeItem(OUTBOX_MARKE);
  } catch { /* la base garde la file ; prochain départ */ }
}

/** Diagnostic (banc, loupe). */
export function outboxZustand() { return { modus, eintraege: Object.keys(stand).length }; }

/** BANC SEULEMENT : un backend en mémoire, et l'état remis à zéro. */
export function _outboxBanc({ fabrik = null, schalter = null } = {}) {
  backendFabrik = fabrik || idbBackendFabrik;
  an = schalter; backend = null; bereit = Promise.resolve(); stand = {}; kette = Promise.resolve(); geplant = null; modus = "aus"; hooks = null;
}
