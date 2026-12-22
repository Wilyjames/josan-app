// ============================================================
//  C2-VITESSE P0 (22.12.2026) — perf:lesung_teilen_1222 : AU DÉMARRAGE, UNE MÊME CLÉ app_state N'EST LUE QU'UNE FOIS.
//  Interrupteur de BUILD `VITE_PERF_LESUNG_TEILEN_1222` (« an » seul), AUS par défaut : `lesungTeilenEinbauen` ne
//  touche à rien, `lesungTeilenLeeren` ne fait rien — le magasin d'hier, à l'identique.
//
//  Mesuré (banc scripts/c2-vitesse/app.mjs, h89, Chefin, téléphone simulé) : une session lit 256 clés app_state pour
//  173 clés distinctes — 83 relectures (32 %), dont 12 avant la Lage ; 8 partent pendant que la 1re est encore en vol,
//  38 moins de 2 s après sa réponse. Décision COORD2 (22.12 07:08Z), conditions écrites ici :
//   · FENÊTRE : le partage ne vaut que pendant le démarrage — FENSTER_MS (15 s) à partir du chargement de la page et
//     de chaque ouverture de session (INITIAL_SESSION, SIGNED_IN) ; ensuite il s'éteint (lecture d'hier) ;
//   · ÂGE : une réponse n'est reprise que si elle est EN VOL, ou reçue il y a au plus MAX_ALTER_MS (2 s) ;
//   · EFFACEMENT : toute écriture (toute requête au serveur qui n'est ni un GET ni une RPC `…_lesen`), tout événement
//     temps réel app_state, tout événement d'authentification — et une entrée ne sert que le compte ET le rôle
//     (dernier rôle connu, lib/letzteRolle.js) qui l'ont lue ; une lecture fraîche (`get(key, true)`) n'est jamais servie ;
//   · ERREURS : jamais partagées — une lecture partagée qui tombe est refaite par chaque demandeur, pour lui ;
//   · COPIES : chaque demandeur reçoit sa propre copie (structuredClone) : personne ne modifie la valeur d'un autre.
//  Le partage se fait CLÉ PAR CLÉ entre `get` et `getViele` (même forme de réponse par clé : {value, version, da…}).
//  Branché à la fin de src/supabase.js, autour des lectures brutes de window.storage (les enveloppes posées ensuite —
//  liesZeile, dateienSpeicher — passent par lui). App.jsx n'est pas touché.
// ============================================================

import { letzteRolleLesen } from "./letzteRolle.js";

export const LESUNG_TEILEN_SCHALTER = "VITE_PERF_LESUNG_TEILEN_1222";
export const FENSTER_MS = 15000;
export const MAX_ALTER_MS = 2000;

/** « an » seul. `env` : un objet (bancs) ; absent : l'environnement du build. */
// Lecture DIRECTE de la clé (remplacée au build par sa valeur) : l'objet import.meta.env n'entre jamais dans le paquet.
const BUILD_WERT = (() => { try { return import.meta.env.VITE_PERF_LESUNG_TEILEN_1222; } catch { return undefined; } })();
export function lesungTeilenAn(env) {
  const v = env === undefined ? BUILD_WERT : (env ? env[LESUNG_TEILEN_SCHALTER] : undefined);
  return String(v || "").toLowerCase() === "an";
}

const abbruchFehler = () => { try { return new DOMException("Abgebrochen", "AbortError"); } catch { const f = new Error("Abgebrochen"); f.name = "AbortError"; return f; } };
const kopie = (v) => (v == null || typeof v !== "object" ? v : (typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v))));

/** La mémoire du partage (pure, l'horloge et le compte injectés). */
export function teilSpeicher({ jetzt = () => Date.now(), konto = () => null, fensterMs = FENSTER_MS, maxAlterMs = MAX_ALTER_MS } = {}) {
  const eintraege = new Map();   // clé → { konto, p (promesse de la réponse brute, rejet possible), fertigAm, ok, wert }
  let offenBis = jetzt() + fensterMs;
  const zahlen = { geteilt: 0, gelesen: 0, geleert: 0 };
  const offen = () => jetzt() <= offenBis;
  const leeren = () => { if (eintraege.size) zahlen.geleert++; eintraege.clear(); };
  const oeffnen = () => { leeren(); offenBis = jetzt() + fensterMs; };
  /** L'entrée utilisable pour `key`, ou null. */
  const nehmbar = (key) => {
    if (!offen()) return null;
    const e = eintraege.get(key);
    if (!e || e.konto !== konto()) return null;
    if (e.fertigAm == null) return e;                                  // en vol
    if (!e.ok) return null;                                            // une erreur ne se partage pas
    return jetzt() - e.fertigAm <= maxAlterMs ? e : null;              // toute fraîche
  };
  /** Enregistre une lecture partie pour `key` ; `p` rend la réponse brute de la clé (objet ou null). */
  const merken = (key, p) => {
    if (!offen()) return;
    const e = { konto: konto(), p, fertigAm: null, ok: false, wert: undefined };
    eintraege.set(key, e);
    p.then((w) => { e.ok = true; e.wert = kopie(w); e.fertigAm = jetzt(); }, () => { e.fertigAm = jetzt(); if (eintraege.get(key) === e) eintraege.delete(key); });
  };
  /** La valeur partagée (une copie), ou un rejet : le demandeur relit alors pour lui. */
  const holen = async (e, signal) => {
    if (signal && signal.aborted) throw abbruchFehler();
    if (signal) await new Promise((ok, nein) => { const weg = () => nein(abbruchFehler()); signal.addEventListener("abort", weg, { once: true }); const fertig = () => { signal.removeEventListener("abort", weg); ok(); }; e.p.then(fertig, fertig); });
    await e.p; zahlen.geteilt++; return kopie(e.wert);
  };
  return { nehmbar, merken, holen, leeren, oeffnen, offen, zahlen, groesse: () => eintraege.size };
}

/** Une requête du client Supabase écrit-elle ? (tout sauf GET/HEAD et les RPC `…_lesen`) */
export function schreibtAnfrage(url, opts) {
  const m = String((opts && opts.method) || "GET").toUpperCase();
  if (m === "GET" || m === "HEAD") return false;
  let pfad = ""; try { pfad = new URL(String(url)).pathname; } catch { pfad = String(url || ""); }
  const rpc = /\/rpc\/([^/?#]+)/.exec(pfad);
  return !(m === "POST" && rpc && /_lesen$/.test(rpc[1]));
}

const signalAus = (opts) => (opts && typeof opts === "object" && opts.signal) || null;

let aktiv = null;   // la mémoire posée par lesungTeilenEinbauen (AN seulement)

/** Efface le partage (écriture, temps réel, authentification). AUS : ne fait rien. */
export function lesungTeilenLeeren() { if (aktiv) aktiv.leeren(); }
/** Pour les bancs et le banc Chromium : les compteurs (null sous AUS). */
export function lesungTeilenZahlen() { return aktiv ? { ...aktiv.zahlen } : null; }

/**
 * Pose le partage autour de `speicher.get` / `speicher.getViele` (window.storage), observe les écritures sur
 * `supabase.rest.fetch` et l'authentification. AUS (`an` faux) : rien, et rend null.
 */
export function lesungTeilenEinbauen({ speicher, supabase = null, konto = () => null, rolle = letzteRolleLesen, an = lesungTeilenAn(), jetzt = () => Date.now() } = {}) {
  if (!an || !speicher || typeof speicher.get !== "function") return null;
  // Une entrée ne sert que le MÊME compte dans le MÊME rôle : la clé de partage les porte tous deux.
  const wer = () => { let r = null; try { r = rolle ? rolle() : null; } catch { r = null; } return String(konto() || "") + "|" + String(r || ""); };
  const t = teilSpeicher({ jetzt, konto: wer });
  aktiv = t;
  const getRoh = speicher.get, vieleRoh = speicher.getViele;
  speicher.get = async function get(key, ...rest) {
    const frisch = !!rest[0];                         // lecture FRAÎCHE demandée (avant une écriture) : jamais servie du partage
    const sig = signalAus(rest[1]);
    const e = frisch ? null : t.nehmbar(key);
    if (e) { try { return await t.holen(e, sig); } catch (f) { if (f && f.name === "AbortError") throw f; /* erreur : relue pour soi */ } }
    t.zahlen.gelesen++;
    const p = Promise.resolve().then(() => getRoh.call(this, key, ...rest));
    t.merken(key, p.then((z) => (z == null ? null : z)));
    return p;
  };
  if (typeof vieleRoh === "function") speicher.getViele = async function getViele(keys, ...rest) {
    const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))];
    const geteilt = [], selbst = [];
    const sig = signalAus(rest[0]);
    for (const k of liste) { const e = t.nehmbar(k); if (e) geteilt.push([k, e]); else selbst.push(k); }
    if (!geteilt.length) {   // rien à reprendre : l'appel d'hier, tel quel (mêmes clés, même ordre)
      t.zahlen.gelesen += liste.length;
      const p = Promise.resolve().then(() => vieleRoh.call(this, keys, ...rest));
      for (const k of liste) t.merken(k, p.then((r) => (r && r[k]) || null));
      return p;
    }
    const aus = {};
    const eigen = selbst.length ? Promise.resolve().then(() => vieleRoh.call(this, selbst, ...rest)) : Promise.resolve({});
    if (selbst.length) { t.zahlen.gelesen += selbst.length; for (const k of selbst) t.merken(k, eigen.then((r) => (r && r[k]) || null)); }
    const nachgeholt = [];
    await Promise.all(geteilt.map(async ([k, e]) => { try { const z = await t.holen(e, sig); if (z) aus[k] = z; } catch (f) { if (f && f.name === "AbortError") throw f; nachgeholt.push(k); } }));
    const r = await eigen;
    for (const [k, z] of Object.entries(r || {})) aus[k] = z;
    if (nachgeholt.length) { const r2 = await vieleRoh.call(this, nachgeholt, ...rest); for (const [k, z] of Object.entries(r2 || {})) aus[k] = z; }
    return aus;
  };
  // Écritures par le magasin lui-même (son client d'intention n'est pas `supabase`) et fin de session : effacent.
  for (const name of ["set", "sitzungBeenden"]) {
    const roh = speicher[name];
    if (typeof roh === "function") speicher[name] = function (...a) { t.leeren(); try { return roh.apply(this, a); } finally { t.leeren(); } };
  }
  if (supabase && supabase.functions && typeof supabase.functions.invoke === "function") {   // une fonction serveur peut écrire
    const inv = supabase.functions.invoke.bind(supabase.functions);
    supabase.functions.invoke = (...a) => { t.leeren(); return inv(...a); };
  }
  if (supabase && supabase.rest && typeof supabase.rest.fetch === "function") {
    const f = supabase.rest.fetch;
    supabase.rest.fetch = (u, o) => { if (schreibtAnfrage(u, o)) t.leeren(); return f(u, o); };
  }
  let offenFuer;   // le compte pour lequel la fenêtre du démarrage a été ouverte
  try {
    if (supabase && supabase.auth && typeof supabase.auth.onAuthStateChange === "function") supabase.auth.onAuthStateChange((ereignis, s) => {
      // Seule une ARRIVÉE de compte (1re session, autre compte) rouvre la fenêtre ; SIGNED_IN répété (retour
      // d'onglet, jeton) pour le même compte efface sans rouvrir : le partage ne dure pas au-delà du démarrage.
      const id = (s && s.user && s.user.id) || null;
      if ((ereignis === "INITIAL_SESSION" || ereignis === "SIGNED_IN") && id !== offenFuer) { offenFuer = id; t.oeffnen(); }
      else { if (ereignis === "SIGNED_OUT") offenFuer = undefined; t.leeren(); }
    });
  } catch { /* sans auth (double de banc) : la fenêtre du chargement seule */ }
  return t;
}
