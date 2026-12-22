// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · fallZiel.js — du Wochenplan à la ville et retour, avec la même semaine et la même Schicht (10.1).
//  Très petit : seule partie du paquet que l'app charge hors du Planspiel (Warum.jsx, PlanspielTor.jsx). L'adresse porte tout :
//  `?v2fall=<le cas>&stadt=1` ouvre l'onglet Planspiel sur ce cas ; le chemin du retour reste en mémoire de l'onglet.
//  Clé planspiel:ville_modi_1222 AUS : aucun bouton, l'onglet de départ d'hier.
// ============================================================
import { villeModiAn } from "./tor.js";
import { planspielAn, PLANSPIEL_PROFILE } from "../../schalter.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";

const FALL = "v2fall", STADT = "stadt", VIEW = "/mein_zwilling";
const fensterStd = () => (typeof window !== "undefined" ? window : null);
let HER = null;   // l'écran d'où la personne est venue : { pfad, link }

/** L'adresse du moment demande-t-elle un cas dans la ville ? */
export function stadtFallDa(f = fensterStd()) { try { const q = new URLSearchParams(f.location.search); return villeModiAn() && q.has(FALL) && q.get(STADT) === "1"; } catch { return false; } }
/** Ce compte voit-il la ville ? */
export const stadtFallAn = (akteur = verlaufAkteur()) => villeModiAn() && planspielAn() && !!akteur && PLANSPIEL_PROFILE.includes(akteur.drole);
/** Le cas est ouvert : l'adresse redevient celle de l'écran. */
export function stadtFallVergessen(f = fensterStd()) {
  try { const u = new URL(f.location.href); u.searchParams.delete(FALL); u.searchParams.delete(STADT); f.history.replaceState(f.history.state, "", `${u.pathname}${u.search}${u.hash}`); } catch { /* l'adresse reste */ }
}
function gehen(f, adresse) { f.history.pushState(f.history.state, "", adresse); f.dispatchEvent(new f.PopStateEvent("popstate", { state: null })); }
/** Depuis un écran de l'app : ce cas dans la ville. L'adresse quittée garde le cas, pour le Retour du navigateur aussi. */
export function inDieStadt(link, f = fensterStd()) {
  if (!link || !f) return false;
  const p = `${f.location.pathname}?${FALL}=${encodeURIComponent(link)}`; HER = { pfad: p, link };
  f.history.replaceState(f.history.state, "", p); gehen(f, `${VIEW}?${FALL}=${encodeURIComponent(link)}&${STADT}=1`); return true;
}
/** Le chemin du retour, tant que le cas ouvert est celui d'où l'on vient. */
export const herkunft = () => HER;
export function herkunftVergessen() { HER = null; }
export function zurueckZumPlan(f = fensterStd()) { if (!HER || !f) return false; const p = HER.pfad; HER = null; gehen(f, p); return true; }
