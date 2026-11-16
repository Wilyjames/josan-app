// ============================================================
//  15.11.2026 · HOTFIX LENTEUR — LA BASE DU DELTA DES TÊTES SURVIT À UN
//  RECHARGEMENT.
//
//  LE FAIT (prod, lecture seule) : à chaque démarrage à froid, la Disposition
//  télécharge la liste ENTIÈRE des têtes de documents (2,2 Mo). La porte delta
//  (LOT B2, `dokumente_koepfe_stand_seit`) ne rend que les fiches changées
//  depuis un `zug` — mais la base du delta ne vivait qu'en mémoire : un
//  rechargement la perdait, et la première lecture redevenait entière.
//
//  ICI : la base (`{ konto, zug, ids, liste }`, telle que kopfStand.js la
//  tient) est gardée sur l'appareil (IndexedDB), par compte. Au démarrage
//  suivant, kopfStand.js la reprend et envoie son zug : le serveur ne rend
//  que le delta. Le protocole ne change pas : un zug que le serveur ne
//  connaît pas, ou un delta qui ne colle pas (longueur, id inconnu), donne
//  la lecture entière, comme avant.
//
//  LES GARDES.
//   · Par compte : une base d'un autre compte n'est jamais rendue, et elle
//     est effacée à la lecture.
//   · Elle part avec la session : `kopfBasisVergessen()` est appelée aux
//     mêmes endroits que `spiegelVergessen()` (AuthGate) — S57, l'appareil
//     suivant repart nu.
//   · Elle vieillit : au-delà de trois jours, lecture entière.
//   · Sans IndexedDB (navigation privée, bancs sous node) : rien n'est gardé,
//     rien ne tombe, le chemin d'avant.
//  La liste des têtes est la même pour tout compte qui a le droit de lire
//  `state:dokumente` (la ligne passe ou ne passe pas sous la RLS) ; le
//  Mitarbeiter a sa propre porte et ne passe pas ici.
// ============================================================
const DB_NAME = "josan-kopf-basis";
const STORE = "basis";
const ZEILE = "state:dokumente";
export const KOPF_BASIS_MAX_ALTER_MS = 3 * 24 * 60 * 60 * 1000;
export const KOPF_BASIS_PAUSE_MS = 2500;

const anfrage = (r) => new Promise((ok, nein) => { r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
const fertig = (tx) => new Promise((ok, nein) => {
  tx.oncomplete = () => ok(); tx.onerror = () => nein(tx.error); tx.onabort = () => nein(tx.error || new Error("abort"));
});
function idbBackend() {
  if (typeof indexedDB === "undefined") return null;
  let db = null;
  const oeffnen = () => db || (db = new Promise((ok, nein) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { db = null; nein(r.error); };
  }));
  return {
    async lesen() { const d = await oeffnen(); return anfrage(d.transaction(STORE, "readonly").objectStore(STORE).get(ZEILE)); },
    async schreiben(wert) { const d = await oeffnen(); const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(wert, ZEILE); await fertig(tx); },
    async leeren() { const d = await oeffnen(); const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).clear(); await fertig(tx); },
  };
}
let backend;   // undefined = pas encore demandé ; null = pas de magasin
const magazin = () => { if (backend === undefined) { try { backend = idbBackend(); } catch { backend = null; } } return backend; };

let wartet = null;   // { basis, uhr } — la dernière base à garder (une écriture à la fois, la plus récente gagne)
//  Verdict du contrôle (15.11) : LA GÉNÉRATION. Chaque sortie (`kopfBasisVergessen`) la fait avancer. Une base
//  née d'une requête partie AVANT la sortie porte l'ancienne génération : elle n'est ni programmée, ni écrite.
let generation = 0;
export const kopfBasisGeneration = () => generation;

const brauchbar = (b, konto, jetzt) => !!b && typeof b === "object" && konto != null && b.konto === konto
  && Number.isInteger(b.zug) && b.zug >= 0
  && Array.isArray(b.ids) && Array.isArray(b.liste) && b.ids.length === b.liste.length
  && b.ids.every((x) => typeof x === "string")
  && typeof b.am === "number" && jetzt - b.am >= 0 && jetzt - b.am <= KOPF_BASIS_MAX_ALTER_MS;

/** La base gardée pour `konto`, ou `null`. Une base d'un autre compte, trop vieille ou illisible est effacée. */
export async function kopfBasisLaden(konto, jetzt = Date.now()) {
  const m = magazin();
  if (!m || konto == null) return null;
  try {
    const b = await m.lesen();
    if (b == null) return null;
    if (!brauchbar(b, konto, jetzt)) { try { await m.leeren(); } catch { /* tant pis */ } return null; }
    return { konto: b.konto, zug: b.zug, ids: b.ids, liste: b.liste };
  } catch { return null; }
}

/** Garde `basis` sur l'appareil, après une courte pause (la plus récente gagne). Ne jette jamais. */
export function kopfBasisMerken(basis, { pause = KOPF_BASIS_PAUSE_MS, jetzt = () => Date.now(), generation: gen = generation } = {}) {
  const m = magazin();
  if (!m || !basis || basis.konto == null || !Number.isInteger(basis.zug)) return false;
  if (gen !== generation) return false;   // née avant une sortie
  if (wartet) { clearTimeout(wartet.uhr); wartet = null; }
  const e = { basis, uhr: null };
  e.uhr = setTimeout(() => {
    if (wartet !== e) return;
    wartet = null;
    if (gen !== generation) return;   // une sortie a eu lieu depuis : rien ne s'écrit
    Promise.resolve().then(() => (gen !== generation ? null : m.schreiben({ konto: basis.konto, zug: basis.zug, ids: basis.ids, liste: basis.liste, am: jetzt() }))).catch(() => null);
  }, pause);
  wartet = e;
  return true;
}

/** La session part : rien ne reste sur l'appareil, et une écriture en attente ne part plus. */
export function kopfBasisVergessen() {
  generation += 1;
  if (wartet) { clearTimeout(wartet.uhr); wartet = null; }
  const m = magazin();
  if (!m) return Promise.resolve(false);
  return Promise.resolve().then(() => m.leeren()).then(() => true, () => false);
}

/** Pour les bancs : un magasin injecté (`{ lesen, schreiben, leeren }`), `null` = aucun, `undefined` = celui du navigateur. */
export function _kopfBasisBackend(b) { if (wartet) { clearTimeout(wartet.uhr); wartet = null; } backend = b; }
