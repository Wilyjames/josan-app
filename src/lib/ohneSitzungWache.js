// ============================================================
//  03.11.2026 · PERF-0311 Zusatz ③ — OHNE SITZUNG GEHT KEINE LESUNG HINAUS.
//
//  Audit Prod : 244 Antworten 401 je Tag auf `app_state` (und RPC) aus Tabs
//  ohne Sitzung (Rolle anon). Der Server lehnt jede davon ab — es gibt keine
//  Leserechte für anon, keine RPC ist für anon freigegeben. Der Fetch des
//  Clients (supabase.js) fragt hier vor jedem Request auf
//  `/rest/v1/app_state` oder `/rest/v1/rpc/` : trägt er KEIN Benutzer-Token
//  (kein Authorization-JWT mit `sub` — nur der veröffentlichte Schlüssel oder
//  ein anon-JWT), antwortet die Wache LOKAL mit demselben 401, den der Server
//  gäbe. Der Rest des Hauses liest ihn wie bisher (`istSitzungTot`) ; nichts
//  verlässt das Gerät. Mit Sitzung : unverändert (auch ein abgelaufenes
//  Token geht hinaus — der Server entscheidet, und `auth-js` erneuert).
//  12.11.2026 : JEDE Tabelle unter /rest/v1/ ist bewacht, AUSSER app_config —
//  sie hat ihre eigene Regel (data/sitzungsPoll.js, 07acb80b0).
//  Modul ohne Import (n°98). Banc : src/__tests__/perf-0311/.
// ============================================================

const BEWACHT = /\/rest\/v1\/(?!app_config(\?|\/|$))/;   // 12.11.2026 · M2 : tout /rest/v1/ (tables et rpc) sauf app_config (gardée par sitzungsPoll, PERF-0311 ③) — anon n'a de grant sur aucune table de public (revoke 20260827120000, 20261031123720) ; /auth/, /storage/, /functions/, /realtime/ jamais retenus ; bancs m2-rest-ohne-sitzung-1112, m2-notif-anon-1112

function kopfLesen(headers, name) {
  if (!headers) return null;
  try {
    if (typeof headers.get === "function") return headers.get(name);
    if (Array.isArray(headers)) { const e = headers.find(([k]) => String(k).toLowerCase() === name); return e ? e[1] : null; }
    for (const k of Object.keys(headers)) if (k.toLowerCase() === name) return headers[k];
  } catch { /* en-têtes illisibles : on ne juge pas */ }
  return null;
}

/** Trägt die Anfrage ein Benutzer-Token ? (JWT mit `sub`, Rolle nicht anon) */
export function hatBenutzerToken(headers) {
  const a = kopfLesen(headers, "authorization");
  if (typeof a !== "string") return false;
  const t = a.replace(/^Bearer\s+/i, "").trim();
  const teile = t.split(".");
  if (teile.length !== 3) return false;
  try {
    const b64 = teile[1].replace(/-/g, "+").replace(/_/g, "/");
    const roh = typeof atob === "function" ? atob(b64 + "===".slice((b64.length + 3) % 4)) : globalThis.Buffer.from(b64, "base64").toString("utf8");
    const p = JSON.parse(roh);
    return !!(p && p.sub && p.role !== "anon");
  } catch { return false; }
}

// T44.7 APPCONFIG-SANS-SESSION (16.11.2026, M6.ASM-41-42) — interrupteur `netz:app_config_wache`, AUS par défaut.
// EIN : app_config entre AUSSI sous la garde (plus aucun GET/PATCH app_config sans jeton d'utilisateur ne sort ;
// réponse 401 locale, la même que pour les autres tables). AUS : la règle d'avant, mot pour mot (app_config exclue).
// Lu SANS import (n°98) dans la mémoire des interrupteurs de l'appareil (`v2:schalter_gemerkt`, backendFlag.js
// GEMERKTE_SCHALTER) : la garde décide avant toute lecture de la carte, donc avant toute session. Fiche : docs/schalter/netz-app-config-wache.md
export const APPCONFIG_WACHE_SCHALTER = "netz:app_config_wache";
const BEWACHT_MIT_APPCONFIG = /\/rest\/v1\//;
export function appConfigWacheAn() {
  try { return typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem("v2:schalter_gemerkt") || "{}")[APPCONFIG_WACHE_SCHALTER] === "an"; } catch { return false; }
}

export function istBewacht(url, { appConfig = false } = {}) {
  try { return (appConfig ? BEWACHT_MIT_APPCONFIG : BEWACHT).test(String(url && url.url ? url.url : url)); } catch { return false; }
}

/** Le 401 que le serveur donnerait, sans le demander. */
export function ohneSitzungAntwort() {
  const body = JSON.stringify({ code: "PGRST301", message: "JWT fehlt — keine Sitzung (lokal abgewiesen, nicht gesendet)", details: null, hint: null });
  return new Response(body, { status: 401, statusText: "Unauthorized", headers: { "Content-Type": "application/json" } });
}

let abgewiesen = 0;
/** Banc : combien de requêtes la garde a retenues. */
export function ohneSitzungZaehler() { return abgewiesen; }

/** Enveloppe le `fetch` du client. `holen` rend le fetch réel À L'APPEL (les bancs le remplacent). */
export function ohneSitzungFetch(holen, { appConfigAn = appConfigWacheAn } = {}) {
  return function wachFetch(input, init) {
    const headers = (init && init.headers) || (input && typeof input === "object" && input.headers) || null;
    if (istBewacht(input, { appConfig: appConfigAn() }) && !hatBenutzerToken(headers)) { abgewiesen += 1; if (sitzungWartetAufNetz()) return Promise.reject(Object.assign(new TypeError("Failed to fetch (Sitzung noch nicht erneuert)"), { code: "ABORT_ERR" })); return Promise.resolve(ohneSitzungAntwort()); }
    const f = holen();
    return f(input, init);
  };
}

// 25.12.2026 · HOTFIX (netz:letzter_stand_1225, AUS) — « keine Sitzung » ou « pas encore renouvelée » ? Jeton échu et réseau
// coupé : auth-js rend `null`, la garde répondait 401, et l'app fermait la session d'une personne que personne n'avait refusée.
// Tant que la session est enregistrée sur l'appareil (un refus du serveur l'efface), c'est une panne de réseau, pas un 401.
export function sitzungWartetAufNetz() {
  try {
    if (typeof localStorage === "undefined" || JSON.parse(localStorage.getItem("v2:schalter_gemerkt") || "{}")["netz:letzter_stand_1225"] !== "an") return false;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ""; if (/^sb-.+-auth-token$/.test(k)) { const s = JSON.parse(localStorage.getItem(k) || "null"); if (s && s.refresh_token && s.user) return true; } }
  } catch { /* illisible : la règle d'avant */ }
  return false;
}
