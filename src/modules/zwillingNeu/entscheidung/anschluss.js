// ZWILLING NACH PLANSPIEL 1223 · Z3 : les petites pièces de Anschluss.jsx (l'heure de Berlin, le profil de la session, l'endroit exact de l'app).
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { berlin } from "../../planspielFassung/direkt/kontext.js";
import { handFenster } from "../../planspiel1215/host/plan1222/hand/fenster.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { ABLAGE } from "../../planspielFassung/geste/vertrag.js";
import { zielAusGeste } from "../kern/liste.js";

export const zeitText = (t) => { const ms = typeof t === "number" ? t : Date.parse(t); if (!Number.isFinite(ms)) return ""; const { tag, uhr } = berlin(ms); return `${tag.split("-").reverse().join(".")}, ${uhr} Uhr`; };
export const profilJetzt = () => { const a = verlaufAkteur(); return (a && a.drole) || null; };
/** L'app ne prête son plan à la feuille « Übernehmen » que dans la vue « Mein digitaler Zwilling » (App.jsx, handFensterMelden). */
export const imMeinZwilling = (w = globalThis.window) => { try { return /^\/mein_zwilling(\/|$)/.test(w.location.pathname) && !!handFenster(); } catch { return false; } };
/** Ailleurs : le chemin de la page pleine du Planspiel (geste/vertrag.js). Le choix est déposé, « Mein digitaler Zwilling » s'ouvre et le prend UNE fois ; la feuille fermée, l'app revient où la personne était. false : rien n'est déposé. */
export function uebergeben(geste, w = window, jetzt = Date.now()) {
  try { w.sessionStorage.setItem(ABLAGE, JSON.stringify({ am: jetzt, geste, zurueck: (w.location && w.location.pathname) || null })); w.history.pushState(w.history.state, "", "/mein_zwilling"); w.dispatchEvent(new w.PopStateEvent("popstate", { state: null })); return true; }
  catch { try { w.sessionStorage.removeItem(ABLAGE); } catch { /* pas de mémoire : rien n'y est */ } return false; }
}
/** Un lien du Planspiel → l'endroit exact de l'app ; un Kasten du Wochenplan s'ouvre dans sa semaine. */
export function zielOeffnen(z, wt, fenster = imMeinZwilling() ? handFenster() : null, w = globalThis.window) {
  const q = zielAusGeste(z); if (!q) return false;
  if (!fenster || typeof fenster.ziel !== "function") return gesteOeffnen({ pfad: q.pfad }, w, () => null) === "";   // hors de cette vue : par l'adresse, l'app juge le droit
  const k = /kasten-(\d+)$/.exec(q.pfad || "");
  return fenster.ziel(k ? { view: q.view, weekTag: wt, bi: Number(k[1]) } : { view: q.view }) !== false;
}
/** Le droit aux montants d'aujourd'hui, celui de la ville. Profil inconnu : non. */
export const geldSicht = (profil) => { try { return ichVon(profil).geld === true; } catch { return false; } };
