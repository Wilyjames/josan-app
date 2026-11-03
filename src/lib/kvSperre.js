// ============================================================
//  03.11.2026 · PERF-0311 Zusatz ② — UNE CLÉ, UN ÉCRIVAIN À LA FOIS, ENTRE
//  LES ONGLETS DU MÊME NAVIGATEUR.
//
//  Audit collisions Prod : state:lohnsaetze 157 traces, state:kaskade_journal
//  89 — UN seul écrivain. Les files de storage.js (sSeriell, seriellSchreiben)
//  ne valent que dans UN onglet ; deux onglets (ou le rejeu de la file
//  partagée `ausstand:schreiben` lancé dans les deux) lisaient la même
//  version et l'un des deux se heurtait à l'autre — une collision contre
//  soi-même.
//
//  `mitKvSperre(name, fn)` passe `fn` sous le verrou Web Locks `name`
//  (navigator.locks, exclusif, même origine). Deux noms par clé, jamais pris
//  dans l'autre ordre (pas d'interblocage) :
//    · `josan-kv:<clé>`        — l'envoi au serveur (seriellSchreiben) ;
//    · `josan-kv-geste:<clé>`  — le geste entier lire→modifier→écrire (sSeriell),
//      qui prend ENSUITE `josan-kv:<clé>` par sSet.
//  L'attente est bornée (WARTE_MS) : au-delà, `fn` part sans verrou — le CAS
//  reste le juge, comme aujourd'hui. Sans Web Locks (vieux navigateur, Node,
//  bancs) : `fn` part tout de suite, comme avant. Module sans import (n°98).
// ============================================================
export const KV_SPERRE_WARTE_MS = 15000;

function webLocks() {
  try {
    const n = typeof navigator !== "undefined" ? navigator : null;
    return n && n.locks && typeof n.locks.request === "function" ? n.locks : null;
  } catch { return null; }
}

export function mitKvSperre(name, fn, { warteMs = KV_SPERRE_WARTE_MS } = {}) {
  const locks = webLocks();
  if (!locks) return fn();
  let ctrl = null;
  try { ctrl = typeof AbortController === "function" ? new AbortController() : null; } catch { ctrl = null; }
  const uhr = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch { /* rien */ } }, warteMs) : null;
  let lief = false;
  let p;
  try {
    p = locks.request(name, ctrl ? { mode: "exclusive", signal: ctrl.signal } : { mode: "exclusive" }, () => {
      if (uhr) clearTimeout(uhr);
      lief = true;
      return fn();
    });
  } catch { if (uhr) clearTimeout(uhr); return Promise.resolve().then(fn); }
  return Promise.resolve(p).catch((e) => {
    if (uhr) clearTimeout(uhr);
    if (!lief) return fn();     // verrou refusé ou attente dépassée : le CAS juge, comme avant
    throw e;
  });
}
