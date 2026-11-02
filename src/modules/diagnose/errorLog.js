// ============================================================
//  Diagnose — Fehler-/Ereignis-Log (CORRECTION 3, Cockpit Santé).
//  Petite file d'erreurs en mémoire + miroir localStorage, alimentée par
//  window.onerror et window.onunhandledrejection. Sert l'écran
//  « System-Health / Diagnose » (nur Administrator) :
//    · (a) erreurs/bugs remontés en direct (JS + promesses rejetées),
//    · (e) résumé (Zusammenfassung) de ce même journal.
//  Aucune dépendance React → testable sans DOM. Toutes les entrées sont
//  bornées (ring buffer) pour ne jamais faire gonfler le stockage.
// ============================================================

import { DEMO } from "../../lib/storage.js";

export const DIAG_KEY = "diag:errors";
export const DIAG_MAX = 50; // borne dure du journal (ring buffer)

// Buffer en mémoire = source de vérité pendant la session.
let _buffer = [];
let _installed = false;

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "e-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

function ls() {
  try {
    return (typeof localStorage !== "undefined") ? localStorage : null;
  } catch { return null; }
}

function persist() {
  // Mode DÉMO = banc de recette : le journal reste EN MÉMOIRE, jamais écrit
  // dans le vrai localStorage (même contrat d'isolation que sSet/storage.js).
  if (DEMO) return;
  const s = ls();
  if (!s) return;
  try { s.setItem(DIAG_KEY, JSON.stringify(_buffer.slice(0, DIAG_MAX))); } catch { /* Quota / privé */ }
}

/** Recharge le journal depuis localStorage (idempotent).
 *
 *  S108-7 (BUGS-947) — LA DEMO MONTRAIT LE JOURNAL D ERREURS DE LA PRODUCTION.
 *  `persist` et `pushFehler` ne touchent PAS le vrai `localStorage` en demo
 *  (`if (DEMO) return`, deux fois au-dessus) : la demo n ecrit donc rien. Mais
 *  cette lecture-ci, elle, allait chercher la clef reelle `diag:errors` : une
 *  session de demonstration affichait les erreurs REELLES de la maison, et le
 *  monde de demonstration cessait d etre un monde a part. La demo lit donc ce
 *  qu elle a elle-meme en memoire, rien d autre — le pendant exact des deux
 *  gardes d ecriture. */
export function ladeDiagnose() {
  if (DEMO) return _buffer;
  const s = ls();
  if (!s) return _buffer;
  try {
    const raw = s.getItem(DIAG_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) _buffer = arr.slice(0, DIAG_MAX);
    }
  } catch { /* JSON cassé → on ignore */ }
  return _buffer;
}

/** Normalise + ajoute une entrée en tête. Renvoie l'entrée créée. */
export function pushFehler({ typ = "fehler", kategorie = "manuell", message = "", quelle = "", stack = "" } = {}) {
  const eintrag = {
    id: uid(),
    ts: new Date().toISOString(),
    typ: typ === "warnung" ? "warnung" : "fehler",
    kategorie: String(kategorie || "manuell"),
    message: String(message || "").slice(0, 500),
    quelle: String(quelle || "").slice(0, 300),
    stack: String(stack || "").slice(0, 2000),
  };
  _buffer.unshift(eintrag);
  if (_buffer.length > DIAG_MAX) _buffer.length = DIAG_MAX;
  persist();
  sageEs();
  return eintrag;
}

// ------------------------------------------------------------
//  S108-4 (BUGS-947) — QUI LIT CE JOURNAL NE SAVAIT PAS QU IL AVAIT BOUGE.
//  L ecran de diagnostic le relisait sur un compteur qu il fait monter
//  lui-meme (« neu pruefen ») : une erreur capturee PENDANT qu il est ouvert
//  restait invisible, alors que c est l ecran qu on ouvre pour la voir, en
//  reproduisant la panne. Le journal nomme donc ses lecteurs et les previent.
//  Un abonne qui leve n emporte pas l ecriture : le journal est deja ecrit.
// ------------------------------------------------------------
const horcher = new Set();
/** S abonner aux arrivees du journal. Rend la fonction de retrait. */
export function aufFehler(fn) {
  if (typeof fn !== "function") return () => {};
  horcher.add(fn);
  return () => horcher.delete(fn);
}
function sageEs() {
  for (const fn of [...horcher]) {
    try { fn(); } catch { /* un lecteur casse n emporte pas le journal */ }
  }
}

/** Journal courant (le plus récent d'abord). */
export function getFehler() {
  return _buffer.slice();
}

/** Vide le journal (mémoire + miroir). */
export function clearFehler() {
  _buffer = [];
  sageEs();
  if (DEMO) return; // démo : ne touche pas le vrai localStorage
  const s = ls();
  if (s) { try { s.removeItem(DIAG_KEY); } catch { /* ignore */ } }
}

/** Installe la capture globale window.onerror + unhandledrejection.
 *  Idempotent : n'attache qu'une fois. Retourne une fonction de retrait. */
export function installFehlerCapture(win) {
  const w = win || (typeof window !== "undefined" ? window : null);
  if (!w || _installed) return () => {};
  _installed = true;
  ladeDiagnose();

  const onError = (ev) => {
    try {
      const msg = (ev && (ev.message || (ev.error && ev.error.message))) || "Unbekannter Fehler";
      const src = ev && ev.filename
        ? `${ev.filename}:${ev.lineno || 0}:${ev.colno || 0}`
        : (ev && ev.error && ev.error.name) || "";
      pushFehler({ typ: "fehler", kategorie: "js", message: msg, quelle: src, stack: ev && ev.error && ev.error.stack });
    } catch { /* la capture ne doit jamais casser l'app */ }
  };
  const onRejection = (ev) => {
    try {
      const r = ev && ev.reason;
      const msg = (r && (r.message || String(r))) || "Unbehandelte Promise-Ablehnung";
      pushFehler({ typ: "fehler", kategorie: "promise", message: msg, quelle: "unhandledrejection", stack: r && r.stack });
    } catch { /* idem */ }
  };

  w.addEventListener("error", onError);
  w.addEventListener("unhandledrejection", onRejection);
  return () => {
    w.removeEventListener("error", onError);
    w.removeEventListener("unhandledrejection", onRejection);
    _installed = false;
  };
}

// ---------- Démo : rendre l'écran NON vide ----------
// Seede exactement (Wortlaut de la tâche) : 1 warning mémoire + 2 anomalies.
export function seedeDemoDiagnose() {
  _buffer = [];
  pushFehler({
    typ: "warnung", kategorie: "speicher",
    message: "Lokaler Speicher fast voll (Demo) — Upload-Dateien freigeben empfohlen.",
    quelle: "Speicher-Wächter",
  });
  pushFehler({
    typ: "fehler", kategorie: "js",
    message: "TypeError: Cannot read properties of undefined (reading 'blocks')",
    quelle: "Cockpit.jsx:1042:18",
    stack: "at Cockpit (Cockpit.jsx:1042)\n  at renderWithHooks",
  });
  pushFehler({
    typ: "fehler", kategorie: "promise",
    message: "NetworkError: Excel-Import konnte nicht geladen werden (Timeout).",
    quelle: "unhandledrejection",
  });
  return getFehler();
}
