// ============================================================
//  perf:zwilling_vorrang_1219 (V2-MZ, 19.12.2026, ordre du Chef « Zwilling ultra rapide ») — les lectures de l'écran
//  « Mein digitaler Zwilling » passent DEVANT la vague du démarrage.
//  Cause (P, etat/P.md l.7/16) : ouvert dès le menu, l'écran attend 9,4–9,6 s ; sa lecture `tagesbericht_mein_zwilling_lesen`
//  fait la queue derrière toutes les lectures du démarrage, déjà confiées au navigateur (6 connexions par hôte en HTTP/1.1).
//  Une requête confiée au navigateur ne se rattrape plus : sous la clé, les lectures ORDINAIRES vers Supabase passent par
//  une file à nous, limitée au nombre de connexions (6 ; 12 dès qu'une réponse de l'hôte est venue en HTTP/2 ou 3) ; la file du
//  navigateur reste vide, et une lecture PRIORITAIRE (Mein Zwilling, auth) part tout de suite, sur la première connexion libre.
//  Garde-fous : une place est rendue après FRIST ms même si la réponse traîne ; une requête annulée (signal) pendant
//  l'attente sort de la file avec AbortError ; rien n'est lu, gardé ni modifié (mêmes requêtes, même ordre d'arrivée).
//  AUS (clé absente, illisible ou ≠ « an ») : chaque appel va au fetch d'origine, tel quel, synchrone — le code d'hier.
//  Installation : `vorrangInstallieren()` enveloppe `globalThis.fetch` (src/supabase.js le relit à CHAQUE requête,
//  `ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))`) ; aucune ligne de supabase.js n'est changée.
//  Aucune paie, aucun réseau propre, aucun lookbehind.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const VORRANG_SCHALTER = "perf:zwilling_vorrang_1219";
export const vorrangAn = () => { try { return schalterAn(VORRANG_SCHALTER) === true; } catch { return false; } };

/** Les lectures de l'écran Mein Zwilling (et l'auth : jamais derrière la vague). */
export const VORRANG_RPC = Object.freeze(["tagesbericht_mein_zwilling_lesen", "zwilling_mein_zwilling_profil_lesen", "zwilling_mein_zwilling_spiegeln"]);
const VORRANG = new RegExp(`/rest/v1/rpc/(${VORRANG_RPC.join("|")})(\\?|$)|/auth/v1/`);
const SUPABASE = /\/(rest|auth|storage|functions)\/v1\//;
export const FRIST = 10000;

const urlVon = (u) => { try { return typeof u === "string" ? u : u && typeof u.url === "string" ? u.url : String(u); } catch { return ""; } };
export const istVorrang = (u) => VORRANG.test(urlVon(u));
const istSupabase = (u) => SUPABASE.test(urlVon(u));

/** 6 connexions (HTTP/1.1) ; 12 dès qu'une ressource de l'hôte a répondu en h2/h3. */
export function grenzeAusLeistung(perf = typeof performance !== "undefined" ? performance : null) {
  try {
    const e = perf && typeof perf.getEntriesByType === "function" ? perf.getEntriesByType("resource") : [];
    return e.some((x) => SUPABASE.test(x.name || "") && /^h[23]/.test(x.nextHopProtocol || "")) ? 12 : 6;
  } catch { return 6; }
}

/**
 * L'enveloppe : (u, o) → Promise<Response>. `f` = le fetch d'origine.
 * Options (banc) : an, grenze (nombre ou fonction), frist (ms), uhr ({ setTimeout, clearTimeout }).
 */
export function vorrangFetch(f, { an = vorrangAn, grenze = grenzeAusLeistung, frist = FRIST, uhr = globalThis } = {}) {
  let laufend = 0; const warte = [];
  let h2 = false;
  const limit = () => { if (typeof grenze !== "function") return grenze; if (h2) return 12; const g = grenze(); if (g > 6) h2 = true; return g; };
  const weiter = () => {
    while (warte.length && laufend < limit()) { const w = warte.shift(); if (w.abgebrochen) continue; w.los(); }
  };
  const starten = (u, o) => {
    laufend += 1; let frei = false;
    const freigeben = () => { if (frei) return; frei = true; laufend -= 1; uhr.clearTimeout(t); weiter(); };
    const t = uhr.setTimeout(freigeben, frist);   // une réponse qui traîne ne bloque pas la file
    let p;
    try { p = f(u, o); } catch (e) { freigeben(); throw e; }
    if (p && typeof p.then === "function") p.then(freigeben, freigeben); else freigeben();
    return p;
  };
  return function vorrangHolen(u, o) {
    if (!an()) return f(u, o);                                   // AUS : le fetch d'hier, tel quel
    if (!istSupabase(u) || istVorrang(u)) return f(u, o);        // hors Supabase : intact ; prioritaire : tout de suite
    if (laufend < limit() && !warte.length) return starten(u, o);
    const signal = o && o.signal;
    return new Promise((ok, nein) => {
      const w = { abgebrochen: false, los: () => { if (signal) signal.removeEventListener("abort", ab); try { Promise.resolve(starten(u, o)).then(ok, nein); } catch (e) { nein(e); } } };
      const ab = () => { w.abgebrochen = true; const i = warte.indexOf(w); if (i >= 0) warte.splice(i, 1); nein(signal.reason !== undefined ? signal.reason : new DOMException("The operation was aborted.", "AbortError")); };
      if (signal) { if (signal.aborted) { ab(); return; } signal.addEventListener("abort", ab, { once: true }); }
      warte.push(w);
    });
  };
}

/** Enveloppe `globalThis.fetch` une seule fois (AUS : chaque appel va à l'original, tel quel). */
export function vorrangInstallieren(ziel = globalThis) {
  try {
    if (!ziel || typeof ziel.fetch !== "function" || ziel.fetch.__vorrang1219) return false;
    const original = ziel.fetch.bind(ziel);
    const neu = vorrangFetch(original);
    neu.__vorrang1219 = true;
    ziel.fetch = neu;
    return true;
  } catch { return false; }
}
