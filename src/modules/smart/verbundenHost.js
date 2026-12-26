// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — LA COQUE PRÊTE SA PORTE AU VOLET « VERBUNDEN ».
//
//  Six des huit hôtes n'avaient aucun chemin vers les autres écrans : le volet y montrait des lignes mortes. La coque
//  (App.jsx) pose ici, une fois, ce qu'elle a DÉJÀ : le monde de la file, le plan, les demandes, et `oeffneZiel`, sa seule
//  porte (qui juge les droits et les écrit au Verlauf). Aucune lecture ici. Sans coque (bancs, vue MA) : `null`.
// ============================================================
import { zielSetzen, ZIEL_EREIGNIS } from "../suche/ziel.js";
import { zielSetzen as fzZielSetzen, ZIEL_EREIGNIS as FZ_EREIGNIS } from "../fuhrpark/suche/ziel.js";
import { phaseCOeffnen, phaseCSchliessen, phaseCStand } from "../../lib/phasec.js";
import { verbundenEinsStil } from "./verbundenEinsStil.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { siehtAltAntrag } from "../antraege/logic.js";

let host = null, stilDa = false;
const hoerer = new Set();
const TEILE = ["file", "dossierAkte", "weeks", "stammdaten", "antraege", "unterweisungen", "drole", "allow"];

/** La coque : à chaque rendu, dans un effet. On ne réveille le volet que si une DONNÉE a changé, pas une fonction. */
export function verbundenHostSetzen(neu) {
  if (neu && !stilDa && zwillingEinsAn()) { stilDa = true; verbundenEinsStil(); }   // la feuille au démarrage : posée à l'ouverture, elle remettrait tout l'écran en style (1 s à CPU ×4)
  const alt = host;
  const gleich = !!alt && !!neu && TEILE.every((k) => alt[k] === neu[k]);
  if (gleich) { alt.oeffne = neu.oeffne; alt.view = neu.view; alt.frage = neu.frage; alt.dispoProfiles = neu.dispoProfiles; alt.ich = neu.ich; return; }
  host = neu ? { ...neu } : null;
  hoerer.forEach((f) => { try { f(); } catch (e) { console.warn("[verbunden] host", e); } });
}
export const verbundenHost = () => host;
export const verbundenHostAbo = (f) => { hoerer.add(f); return () => hoerer.delete(f); };

/** Le monde que la coque a lu, prêt pour `verbundenEins`. Les demandes passent par le droit de les voir. */
export function hostWelt(h = host) {
  if (!h) return {};
  const w = { ...(h.file || {}), file: h.file || null };
  if (h.dossierAkte) w.dossierAkte = h.dossierAkte;   // le dossier ouvert, gardé même quand son fait a quitté la file
  if (Array.isArray(h.weeks)) w.weeks = h.weeks;
  if (h.stammdaten) w.stammdaten = h.stammdaten;
  if (Array.isArray(h.unterweisungen)) w.unterweisungen = h.unterweisungen;
  if (Array.isArray(h.antraege)) w.antraege = h.antraege.filter((a) => a && siehtAltAntrag(h.drole, a.typ));
  return w;
}

/** Ce profil a-t-il cet écran ? Sans coque, aucun lien n'est offert. */
export const hostDarf = (view, h = host) => !!h && Array.isArray(h.allow) && h.allow.includes(view);

/** Ouvre l'endroit exact. `false` : la porte a refusé, ou il n'y en a pas. */
export function hostGeh(ziel, h = host, fenster = globalThis.window) {
  if (!h || !ziel) return false;
  if (ziel.akte) return phaseCOeffnen({ schirm: "akte", baustelleKey: ziel.akte }) !== false;
  if (typeof h.oeffne !== "function") return false;
  if (ziel.dossierId) { if (phaseCStand()) phaseCSchliessen(); return h.oeffne({ dossierId: ziel.dossierId }) !== false; }
  if (!ziel.view) return false;
  if (!hostDarf(ziel.view, h)) return h.oeffne({ view: ziel.view }) !== false;   // la coque refuse, et le dit
  const hier = h.view === ziel.view;
  if (phaseCStand()) phaseCSchliessen();
  if (ziel.such) zielSetzen(ziel.view, ziel.such, ziel.extra || null);
  if (ziel.fuhrpark) fzZielSetzen(ziel.view, ziel.fuhrpark);
  const { such, extra, fuhrpark, akte, ...rest } = ziel; void extra; void akte;
  if (h.oeffne(rest) === false) return false;
  if (hier && fenster && (such || fuhrpark)) fenster.dispatchEvent(new fenster.CustomEvent(such ? ZIEL_EREIGNIS : FZ_EREIGNIS));
  return true;
}
