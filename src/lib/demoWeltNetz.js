// ============================================================
//  08.11.2026 · FIX-TANK (point 0, BLOQUE LE STAGING) — LE MONDE DE DÉMO NE JOINT JAMAIS UNE BASE RÉELLE.
//
//  En DEV, le monde « palette » (?dev=ma&welt=palette, ou demo=ma) appelait le projet Supabase de PRODUCTION :
//  `plan_wochen` (index du plan, data/repositories/planung.js, sur Tank) et `schulungen` (lib/eigene-unterweisungen.js,
//  sur le Profil, qui restait bloqué sur « Unterweisungen … wird geladen » quand la base ne répondait pas). La garde
//  ohneSitzungWache ne retient que app_state et les RPC : les autres tables partaient.
//
//  Cette garde se pose sur le fetch du client (supabase.js) : en monde palette, aucune requête ne quitte l'appareil.
//  Elle répond LOCALEMENT par un refus 400 (code DEMO_WELT) : chaque appelant lit déjà `error` et retombe sur le
//  magasin de démo. Pas un rejet façon réseau coupé : postgrest-js rejoue ceux-là 3 fois (1 s, 2 s, 4 s), et le
//  Profil restait 7 s sur « wird geladen ». Ni 401 (lu comme session morte), ni 403/5xx (refus de droit, rejoué).
//  Partout ailleurs (prod, staging, bancs, autre monde), elle passe la main sans rien changer.
//  Module-feuille sans import (n°98). Bancs : src/__tests__/fix-tank/demo-welt-netz.test.js et
//  scripts/fix-tank/netz-palette.cjs (navigateur : tout hôte autre que 127.0.0.1 → ROUGE).
// ============================================================

/** Le monde de démo palette est-il actif ? DEV seulement, et ?dev=ma (ou demo=ma) avec welt=palette. */
export function demoWeltOhneNetz(dev = !!(import.meta.env && import.meta.env.DEV), suche = typeof location !== "undefined" ? location.search : null) {
  if (!dev || suche == null) return false;
  try {
    const q = new URLSearchParams(suche || "");
    return (q.get("dev") === "ma" || q.get("demo") === "ma") && q.get("welt") === "palette";
  } catch { return false; }
}

/** 09.11 (APRÈS-A, ordre de A) : le harnais DEV (?dev=… ou ?demo=…, tout monde) n'a pas de session réelle non plus. */
export function harnischOhneNetz(dev = !!(import.meta.env && import.meta.env.DEV), suche = typeof location !== "undefined" ? location.search : null) {
  if (!dev || suche == null) return false;
  try { const q = new URLSearchParams(suche || ""); return !!(q.get("dev") || q.get("demo")); } catch { return false; }
}

/** Les appelants de tables (plan_wochen, schulungen) se taisent en DEMO (storage.js, passé par l'appelant : module-feuille),
 *  dans le harnais DEV et dans le monde palette. Prod, staging et comptes réels : false, rien ne change. */
export function demoOhneNetz(demo = false) { return !!demo || demoWeltOhneNetz() || harnischOhneNetz(); }

/** AUDIT FONCTIONS 09.11 ⑤ (B, ordre de A ak5u) : « en démo, aucune requête réseau sortante ». Le harnais DEV
 *  (?dev=…/?demo=…, TOUT monde : palette MA, komm Dispo…) se tait comme le monde palette — fetch du client,
 *  temps réel (supabase.js) et services de carte (lib/geo.js). Prod, staging, bancs sans ?dev : false. */
export function netzGesperrt() { return demoWeltOhneNetz() || harnischOhneNetz(); }

let retenues = 0;
/** Banc : combien de requêtes la garde a retenues. */
export function demoWeltZaehler() { return retenues; }

/** Le refus local, celui d'aucun serveur. */
export function demoWeltAntwort(url) {
  const body = JSON.stringify({ code: "DEMO_WELT", message: `Demo-Welt palette: keine Verbindung zur Datenbank (${String(url).split("?")[0]})`, details: null, hint: null });
  return new Response(body, { status: 400, statusText: "Demo-Welt", headers: { "Content-Type": "application/json" } });
}

/** Enveloppe un fetch : en monde palette ET dans le harnais DEV (⑤ 09.11), il refuse localement, sans rien envoyer. `aktiv` est relu à chaque appel. */
export function demoWeltFetch(f, aktiv = netzGesperrt) {
  return function demoWeltWache(input, init) {
    if (aktiv()) {
      retenues += 1;
      if (typeof window !== "undefined") window.__DEMO_WELT_RETENUES__ = (window.__DEMO_WELT_RETENUES__ || 0) + 1;   // le banc navigateur le lit
      return Promise.resolve(demoWeltAntwort(input && input.url ? input.url : input));
    }
    return f(input, init);
  };
}
