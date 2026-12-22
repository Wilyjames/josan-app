// ============================================================
//  K4 · 22.12.2026 — DU TÉLÉPHONE AU BUREAU, SANS ROUVRIR : tant qu'un bâtiment est ouvert, il écoute les sonnettes que l'app a DÉJÀ
//  (canal app_state_rt : « la clé K a changé », sans la valeur ; et les écritures de cette même fenêtre) et relit la source touchée.
//  Aucun canal neuf. Une relecture au plus par 2 s ; onglet caché : au retour. Canal pas vivant : une relecture par minute (le filet de la ville).
//  Ce qui ne passe pas par app_state (LN per E-Mail, Bautagebuch, Verbandbuch) se relit à la prochaine ouverture.
// ============================================================
import { aufSchreiben } from "../../../../../lib/storage.js";
import { kanalZustand } from "../../../../../lib/kanalstatus.js";
import { belegeVergessen, quelleVon } from "./lesen.js";

export const FENSTER_MS = 2000, FILET_MS = 60000;
const ohne = () => {};
export const PORTEN = Object.freeze({
  kanal: (f) => { const s = typeof window !== "undefined" ? window.storage : null; return s && typeof s.subscribe === "function" ? s.subscribe((c) => f(c && c.key)) : ohne; },
  eigene: (f) => aufSchreiben(f),
  lebt: () => { const z = kanalZustand("app_state_rt"); return !!z && z.status === "SUBSCRIBED"; },
  sichtbar: () => typeof document === "undefined" || !document.hidden,
  zurueck: (f) => { if (typeof document === "undefined") return ohne; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); },
  planen: (f, ms) => setTimeout(f, ms), abbrechen: (t) => clearTimeout(t),
});

/** Écoute ; `neu()` est appelé quand une source des Belege a changé (déjà oubliée du tampon). Rend la fonction d'arrêt. */
export function belegeHoeren(neu, porten = {}) {
  const P = { ...PORTEN, ...porten }, offen = new Set(); let t = null, filet = null, an = true;
  const los = () => { t = null; if (!an || !offen.size || !P.sichtbar()) return; belegeVergessen([...offen]); offen.clear(); neu(); };
  const klingel = (key) => { const q = quelleVon(key); if (!q || !an) return; offen.add(q); if (t === null) t = P.planen(los, FENSTER_MS); };
  const runde = () => { if (!an) return; filet = P.planen(runde, FILET_MS); if (P.lebt() || !P.sichtbar()) return; belegeVergessen(); neu(); };
  const weg = [P.kanal(klingel), P.eigene(klingel), P.zurueck(() => { if (offen.size && t === null) los(); })];
  filet = P.planen(runde, FILET_MS);
  return () => { an = false; if (t !== null) P.abbrechen(t); if (filet !== null) P.abbrechen(filet); weg.forEach((f) => { try { if (typeof f === "function") f(); } catch { /* déjà parti */ } }); };
}
