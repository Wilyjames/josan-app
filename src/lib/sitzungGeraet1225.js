// ============================================================
//  25.12.2026 · HOTFIX (netz:letzter_stand_1225, AUS) — SANS RÉSEAU, PAS DE PAGE DE CONNEXION.
//  Mesuré : jeton d'une heure échu, réseau coupé ou très lent → « Anmelden » après 26 à 46 s, alors que la session est
//  toujours sur l'appareil et que rien ne l'a refusée. auth-js rend `null` pour « je n'ai pas pu demander ».
//
//  Ici : la session enregistrée fait foi tant que le serveur ne l'a pas refusée. Un refus l'efface du magasin (auth-js) et
//  envoie SIGNED_OUT : la porte se ferme alors comme avant. L'inactivité (sitzungStartTor) juge aussi cette session-là.
// ============================================================
import { netzSchalterAn } from "../data/netzTot.js";

export const SITZUNG_GEDULD_MS = 3000;
const an = () => netzSchalterAn("netz:letzter_stand_1225");

/** La session enregistrée, ou null (aucune, refusée, ou interrupteur AUS). */
export function sitzungVomGeraet(auth) {
  if (!an()) return null;
  try {
    const s = JSON.parse(auth.storage.getItem(auth.storageKey) || "null");
    return s && s.refresh_token && s.user && s.user.id ? s : null;
  } catch { return null; }
}

/** `auth.getSession()`, sans jamais prendre un silence ou une panne pour une déconnexion. */
export async function sitzungLesen(auth, geduld = SITZUNG_GEDULD_MS) {
  const frage = auth.getSession();
  if (!an()) return frage;
  let uhr = null;
  const still = new Promise((ok) => { uhr = setTimeout(() => ok(null), geduld); });
  let a = null, fehler = null;
  try { a = await Promise.race([frage, still]); } catch (e) { fehler = e; } finally { clearTimeout(uhr); }
  if (a && a.data && a.data.session) return a;
  const s = sitzungVomGeraet(auth);
  if (s) erneuern(auth); if (s) return { data: { session: s }, error: null };
  if (fehler) throw fehler;
  return a || frage;
}

// ---- die Erneuerung nachholen ----
// Nach einem Fehlschlag fragt auth-js 60 s lang nicht mehr (REFRESH_FAILURE_COOLDOWN_MS) : das Netz ist längst zurück, und die App steht
// noch ohne Zugang da. Hier wird in Abständen neu gefragt, einer zur Zeit, und gleich bei « online ». Gelingt es, liest die App alles
// nach, wie nach jeder Rückkehr des Netzes.
export const ERNEUERN_MS = Object.freeze([5000, 10000, 20000, 30000]);
let laeuft = null;
function erneuern(auth) {
  if (laeuft || typeof window === "undefined") return;
  let n = 0, uhr = null;
  const ende = () => { clearTimeout(uhr); window.removeEventListener("online", gleich); laeuft = null; };
  const planen = (ms) => { clearTimeout(uhr); uhr = setTimeout(versuch, ms); };
  const versuch = async () => {
    const nr = laeuft; if (!sitzungVomGeraet(auth)) return ende();   // abgemeldet oder vom Server abgelehnt
    if (navigator.onLine !== false && document.visibilityState !== "hidden") {
      try {
        auth.lastRefreshFailure = null;
        const r = await auth.getSession(); if (laeuft !== nr) return undefined;
        if (r && r.data && r.data.session) { ende(); window.dispatchEvent(new Event("online")); return undefined; }
      } catch { /* noch nicht */ }
    }
    return planen(ERNEUERN_MS[Math.min(n++, ERNEUERN_MS.length - 1)]);
  };
  const gleich = () => planen(500);
  laeuft = {}; window.addEventListener("online", gleich); planen(ERNEUERN_MS[0]);
}
