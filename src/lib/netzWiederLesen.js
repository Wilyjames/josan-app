// ============================================================
//  MA-TELEFON 23.12.2026 — APRÈS UNE COUPURE, L'ÉCRAN RELIT CE QUI A CHANGÉ.
//  Clé `netz:wieder_lesen_1223` (AUS). Fiche : docs/schalter/netz-wieder-lesen-1223.md.
//
//  Mesuré au banc (Wochenplan ouvert au bureau, coupure de 8 s, un autre poste change la semaine) : au retour, l'ancien
//  état reste affiché, sans un mot, jusqu'au filet de deux minutes. Supabase ne rejoue pas les annonces manquées, et le
//  relevé des 20 s se tait dès que le canal est revenu. Le retour au premier plan, lui, relit déjà : d'abord les
//  versions, puis les seules clés changées (lib/versionsTout.js). Le retour du réseau prend le même chemin.
//
//  Deux signes : ① l'événement `online` ; ② le canal temps réel revenu d'un trou (tunnel où le navigateur se croit en
//  ligne). ② relit même si ① vient de le faire : ce qui a changé entre les deux n'a été annoncé à personne.
//  Aucune écriture. Onglet caché : `tick` ne fait rien, le retour au premier plan s'en charge.
//  Banc : __tests__/netz-wieder-lesen-1223.test.js
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { kanalZustand } from "./kanalstatus.js"; import { planAusGeraet } from "../data/repositories/planung.js";

export const SCHALTER_NETZ_WIEDER_LESEN = "netz:wieder_lesen_1223";
export const RUHE_MS = 1500, GIGUE_MS = 1500, KANAL_BLICK_MS = 5000;

/** `tick` : le tour de lib/versionsTout.js. Rend la fonction qui débranche tout. */
export function netzWiederLesen(tick, { fenster = typeof window === "undefined" ? null : window, an = () => schalterAn(SCHALTER_NETZ_WIEDER_LESEN),
  kanal = () => kanalZustand("app_state_rt"), zufall = Math.random } = {}) {
  if (!fenster || typeof fenster.addEventListener !== "function") return () => {};
  const erlaubt = () => { try { return !!an(); } catch { return false; } };
  let timer = null, seit = null;
  // Un court repos : la file part d'abord, le réseau se stabilise, et cent téléphones ne demandent pas à la même seconde.
  const bald = () => { if (timer || !erlaubt()) return; timer = setTimeout(() => { timer = null; Promise.resolve(tick({ sichtbar: true })).catch(() => {}); }, RUHE_MS + Math.floor(zufall() * GIGUE_MS)); };
  const blick = () => { let z; try { z = kanal(); } catch { return; }
    if (!z || z.status !== "SUBSCRIBED" || !z.seit || z.seit === seit) return;
    const zurueck = seit !== null; seit = z.seit; if (zurueck) bald(); };   // le premier abonnement n'est pas un retour
  fenster.addEventListener("online", bald); const uhr = setInterval(blick, KANAL_BLICK_MS); blick();
  return () => { fenster.removeEventListener("online", bald); clearInterval(uhr); if (timer) clearTimeout(timer); timer = null; };
}

// ============================================================
//  SANS CLÉ — LE BANDEAU « Keine Verbindung zum Server » RESTAIT APRÈS LE RETOUR DU RÉSEAU (mesuré : plus de 60 s, ancien
//  code compris). Il dit qu'une semaine affichée vient de la copie de l'appareil (`planAusGeraet`), ce qui est vrai tant que
//  personne ne la relit ; et au retour, personne ne la relisait. `relesen(clé)` : le chemin des annonces temps réel
//  (App.jsx, `planifie`), qui met l'écran à jour, garde la saisie en cours, et retire la marque quand le serveur a répondu.
//  Une relecture tombée est refaite toutes les 20 s, seulement en ligne et tant qu'une semaine manque.
// ============================================================
export const GERAET_NOCHMAL_MS = 20000;
export function geraeteKopienNachlesen(relesen, { fenster = typeof window === "undefined" ? null : window, geraet = planAusGeraet } = {}) {
  if (!fenster || typeof fenster.addEventListener !== "function") return () => {};
  let timer = null;
  const los = () => { if (fenster.navigator && fenster.navigator.onLine === false) return; for (const tag of geraet()) relesen({ key: "plan:week:" + tag }); };
  const bald = () => { if (!timer) timer = setTimeout(() => { timer = null; los(); }, RUHE_MS); };
  fenster.addEventListener("online", bald); const uhr = setInterval(los, GERAET_NOCHMAL_MS);
  return () => { fenster.removeEventListener("online", bald); clearInterval(uhr); if (timer) clearTimeout(timer); timer = null; };
}
