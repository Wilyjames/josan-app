// ============================================================
//  HF-IOS · 30.11.2026 — LE MODULE DE COMPATIBILITÉ, CHARGÉ EN TOUT PREMIER.
//
//  Ordre de la propriétaire : « certain utilisateur de iphone ont des probleme
//  avec les tankanfrage et le material anfrage … l app doit corriger toutes les
//  version de iphone et de safari. »
//
//  Cible : iOS / Safari ≥ 14. Ce fichier est le PREMIER import de src/main.jsx :
//  tout le reste de l'app (et les écrans chargés à la demande) trouve ces API.
//  Il ne remplace JAMAIS une API que le navigateur porte : chaque pose est
//  conditionnelle, non énumérable (un `for … in` sur un tableau ne la voit pas),
//  et ne jette rien à l'import.
//
//   · crypto.randomUUID          iOS 15.4  — via crypto.getRandomValues ; sans
//                                            crypto du tout, un repli Math.random
//                                            (jamais présenté comme getRandomValues)
//   · Object.hasOwn              iOS 15.4
//   · Array/String.prototype.at  iOS 15.4
//   · structuredClone            iOS 15.4  — repli simple (objets, tableaux, Date,
//                                            RegExp, Map, Set, cycles) ; une
//                                            fonction ou un symbole jette comme
//                                            l'original (DataCloneError)
//   · BroadcastChannel           iOS 15.4  — (18.12, COMPAT-IOS n° 2) @azure/msal-browser
//                                            (SharePoint) fait `new BroadcastChannel` sans
//                                            garde. Repli DANS la page : les canaux de même
//                                            nom se parlent, pas d'onglet à onglet (sur ces
//                                            vieux iPhone, la connexion d'un autre onglet
//                                            ne se propage pas ; elle ne jette plus)
//   · requestIdleCallback /      absent de Safari — repli setTimeout. Marqué
//     cancelIdleCallback                     `kompat` : lib/imLeerlauf.js garde
//                                            alors SON repli d'hier (300 ms).
//
//  Les expressions régulières à « lookbehind » (négatif ou positif, iOS 16.4) ne se
//  polyfillent pas : elles sont réécrites dans les sources, et un banc garde
//  qu'aucune ne revient (src/__tests__/hf-ios/).
// ============================================================

const G = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : {};

function poser(ziel, name, wert) {
  try {
    if (!ziel || typeof ziel[name] === "function") return false;
    Object.defineProperty(ziel, name, { value: wert, writable: true, configurable: true, enumerable: false });
    return true;
  } catch { return false; }
}

// ---------- crypto.randomUUID ----------
const HEX = []; for (let i = 0; i < 256; i++) HEX.push((i + 0x100).toString(16).slice(1));
/** Un UUID v4 à partir de 16 octets (les bits de version et de variante posés ici). */
export function uuidAusBytes(b) {
  const x = Array.from(b).slice(0, 16);
  x[6] = (x[6] & 0x0f) | 0x40;
  x[8] = (x[8] & 0x3f) | 0x80;
  const h = x.map((v) => HEX[v & 0xff]);
  return h.slice(0, 4).join("") + "-" + h.slice(4, 6).join("") + "-" + h.slice(6, 8).join("") + "-" + h.slice(8, 10).join("") + "-" + h.slice(10, 16).join("");
}
export function kompatRandomUUID() {
  const c = G.crypto;
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(b);   // appelé SUR crypto : Safari jette « Illegal invocation » sinon
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  return uuidAusBytes(b);
}

// ---------- Object.hasOwn ----------
export function kompatHasOwn(o, k) {
  if (o === null || o === undefined) throw new TypeError("Cannot convert undefined or null to object");
  return Object.prototype.hasOwnProperty.call(Object(o), k);
}

// ---------- Array / String .at ----------
export function kompatAt(i) {
  if (this === null || this === undefined) throw new TypeError("Array.prototype.at called on null or undefined");
  const o = Object(this);
  const len = Math.min(Math.max(Math.trunc(Number(o.length)) || 0, 0), Number.MAX_SAFE_INTEGER);
  let n = Math.trunc(Number(i)) || 0;
  if (n === -Infinity) return undefined;
  if (n < 0) n += len;
  if (n < 0 || n >= len) return undefined;
  return o[n];
}
export function kompatStringAt(i) {
  if (this === null || this === undefined) throw new TypeError("String.prototype.at called on null or undefined");
  const s = String(this);
  let n = Math.trunc(Number(i)) || 0;
  if (n === -Infinity) return undefined;
  if (n < 0) n += s.length;
  if (n < 0 || n >= s.length) return undefined;
  return s.charAt(n);
}

// ---------- structuredClone (repli simple) ----------
function klonFehler(was) {
  let e;
  try { e = new DOMException(was + " could not be cloned.", "DataCloneError"); } catch { e = new Error(was + " could not be cloned."); e.name = "DataCloneError"; }
  return e;
}
export function kompatStructuredClone(wert) {
  if (arguments.length === 0) throw new TypeError("structuredClone: 1 argument required");
  const gesehen = new Map();
  const tief = (v) => {
    if (typeof v === "function") throw klonFehler(String(v).slice(0, 40));
    if (typeof v === "symbol") throw klonFehler("Symbol");
    if (v === null || typeof v !== "object") return v;
    if (gesehen.has(v)) return gesehen.get(v);
    const tag = Object.prototype.toString.call(v);
    let k;
    if (tag === "[object Date]") { k = new Date(v.getTime()); gesehen.set(v, k); return k; }
    if (tag === "[object RegExp]") { k = new RegExp(v.source, v.flags); gesehen.set(v, k); return k; }
    if (tag === "[object Boolean]") { k = Object(Boolean.prototype.valueOf.call(v)); gesehen.set(v, k); return k; }
    if (tag === "[object Number]") { k = Object(Number.prototype.valueOf.call(v)); gesehen.set(v, k); return k; }
    if (tag === "[object String]") { k = Object(String.prototype.valueOf.call(v)); gesehen.set(v, k); return k; }
    if (tag === "[object ArrayBuffer]") { k = v.slice(0); gesehen.set(v, k); return k; }
    if (ArrayBuffer.isView && ArrayBuffer.isView(v)) {
      const puffer = tief(v.buffer);
      k = tag === "[object DataView]" ? new DataView(puffer, v.byteOffset, v.byteLength) : new v.constructor(puffer, v.byteOffset, v.length);
      gesehen.set(v, k); return k;
    }
    if (tag === "[object Map]") { k = new Map(); gesehen.set(v, k); v.forEach((w, s) => k.set(tief(s), tief(w))); return k; }
    if (tag === "[object Set]") { k = new Set(); gesehen.set(v, k); v.forEach((w) => k.add(tief(w))); return k; }
    if (typeof Blob !== "undefined" && v instanceof Blob) { gesehen.set(v, v); return v; }   // un Blob est immuable : le partager vaut copie
    if (tag === "[object Error]") { k = new Error(v.message); k.name = v.name; if ("stack" in v) k.stack = v.stack; gesehen.set(v, k); return k; }
    if (Array.isArray(v)) { k = new Array(v.length); gesehen.set(v, k); for (let i = 0; i < v.length; i++) if (i in v) k[i] = tief(v[i]); return k; }
    if (tag !== "[object Object]" && tag !== "[object Arguments]") throw klonFehler(tag);
    k = {}; gesehen.set(v, k);
    for (const s of Object.keys(v)) k[s] = tief(v[s]);
    return k;
  };
  return tief(wert);
}

// ---------- requestIdleCallback / cancelIdleCallback ----------
export function kompatRequestIdleCallback(cb, opt) {
  const start = Date.now();
  void opt;
  return setTimeout(() => {
    cb({ didTimeout: false, timeRemaining: () => Math.max(0, 50 - (Date.now() - start)) });
  }, 1);
}
kompatRequestIdleCallback.kompat = true;
export function kompatCancelIdleCallback(id) { clearTimeout(id); }
kompatCancelIdleCallback.kompat = true;

// ---------- BroadcastChannel (repli dans la page) ----------
const KANAELE = new Map();   // nom → instances ouvertes
function kanalFehler() {
  try { return new DOMException("BroadcastChannel is closed.", "InvalidStateError"); } catch { const e = new Error("BroadcastChannel is closed."); e.name = "InvalidStateError"; return e; }
}
/** Comme l'original : `postMessage` va (en différé, copié) aux AUTRES canaux ouverts du même nom, jamais à soi-même. */
export function KompatBroadcastChannel(name) {
  if (!(this instanceof KompatBroadcastChannel)) throw new TypeError("Failed to construct 'BroadcastChannel': Please use the 'new' operator.");
  if (arguments.length === 0) throw new TypeError("Failed to construct 'BroadcastChannel': 1 argument required.");
  this.name = String(name);
  this.onmessage = null;
  this.onmessageerror = null;
  this._hoerer = [];
  this._zu = false;
  if (!KANAELE.has(this.name)) KANAELE.set(this.name, new Set());
  KANAELE.get(this.name).add(this);
}
KompatBroadcastChannel.prototype.postMessage = function (data) {
  if (this._zu) throw kanalFehler();
  const kopie = kompatStructuredClone(data);
  const ziele = [...(KANAELE.get(this.name) || [])].filter((k) => k !== this);
  setTimeout(() => {
    for (const k of ziele) {
      if (k._zu) continue;
      const ev = { type: "message", data: kompatStructuredClone(kopie), target: k, currentTarget: k };
      if (typeof k.onmessage === "function") { try { k.onmessage.call(k, ev); } catch (e) { setTimeout(() => { throw e; }, 0); } }
      for (const h of k._hoerer.slice()) { try { (typeof h === "function" ? h : h.handleEvent).call(typeof h === "function" ? k : h, ev); } catch (e) { setTimeout(() => { throw e; }, 0); } }
    }
  }, 0);
};
KompatBroadcastChannel.prototype.close = function () {
  this._zu = true;
  const set = KANAELE.get(this.name);
  if (set) { set.delete(this); if (!set.size) KANAELE.delete(this.name); }
};
KompatBroadcastChannel.prototype.addEventListener = function (typ, h) {
  if (typ === "message" && h && !this._hoerer.includes(h)) this._hoerer.push(h);
};
KompatBroadcastChannel.prototype.removeEventListener = function (typ, h) {
  if (typ === "message") this._hoerer = this._hoerer.filter((x) => x !== h);
};
KompatBroadcastChannel.prototype.dispatchEvent = function () { return true; };
KompatBroadcastChannel.kompat = true;

/** Pose ce qui manque sur `ziel` (globalThis par défaut). Rend la liste de ce qui a été posé. */
export function kompatInstallieren(ziel = G) {
  const gesetzt = [];
  try {
    if (ziel.crypto && typeof ziel.crypto === "object") {
      if (poser(ziel.crypto, "randomUUID", kompatRandomUUID)) gesetzt.push("crypto.randomUUID");
    } else if (!ziel.crypto) {
      try { Object.defineProperty(ziel, "crypto", { value: { randomUUID: kompatRandomUUID }, writable: true, configurable: true }); gesetzt.push("crypto"); } catch { /* lecture seule */ }
    }
  } catch { /* crypto inaccessible */ }
  if (poser(Object, "hasOwn", kompatHasOwn)) gesetzt.push("Object.hasOwn");
  if (poser(Array.prototype, "at", kompatAt)) gesetzt.push("Array.prototype.at");
  if (poser(String.prototype, "at", kompatStringAt)) gesetzt.push("String.prototype.at");
  if (poser(ziel, "structuredClone", kompatStructuredClone)) gesetzt.push("structuredClone");
  if (poser(ziel, "requestIdleCallback", kompatRequestIdleCallback)) gesetzt.push("requestIdleCallback");
  if (poser(ziel, "cancelIdleCallback", kompatCancelIdleCallback)) gesetzt.push("cancelIdleCallback");
  if (poser(ziel, "BroadcastChannel", KompatBroadcastChannel)) gesetzt.push("BroadcastChannel");
  return gesetzt;
}

export const KOMPAT_GESETZT = kompatInstallieren();
