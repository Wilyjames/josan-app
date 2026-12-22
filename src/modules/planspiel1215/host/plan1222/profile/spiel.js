// PLANSPIEL · PLAN 1222 · profile/spiel.js — ce que la main a choisi dans le plan B : onglet, ligne, module, absences JOUÉES. Mémoire de
// l'écran seulement : rien n'est écrit, rien n'est gardé après fermeture de la page.
import { useSyncExternalStore } from "react";
const LEER = Object.freeze({ reiter: "profile", zeile: null, modul: null, domaene: null, suche: "", nurProfil: null, nurModul: null, mehr: 1, spiel: null, funktionen: null });
let WERT = LEER; const HOERER = new Set();
export const spielStand = () => WERT;
export function spielSetzen(neu) { WERT = Object.freeze({ ...WERT, ...neu }); for (const f of [...HOERER]) { try { f(); } catch (e) { console.error(e); } } return WERT; }
export const spielLeeren = () => { WERT = LEER; };
export function abwesendUmschalten(profil) {
  const l = (WERT.spiel && WERT.spiel.abwesend) || [], neu = l.includes(profil) ? l.filter((p) => p !== profil) : [...l, profil];
  return spielSetzen({ spiel: neu.length ? Object.freeze({ abwesend: Object.freeze(neu) }) : null });
}
const hoeren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
export const useSpiel = () => useSyncExternalStore(hoeren, spielStand, spielStand);
/** Ouvre le plan B sur un module, une ligne ou un profil (lien depuis un autre morceau ou depuis un écran de l'app). */
export const planBOeffnen = (ziel) => spielSetzen(ziel.modul ? { reiter: "module", modul: ziel.modul } : ziel.zeile ? { reiter: "zeilen", zeile: ziel.zeile } : { reiter: ziel.reiter || "profile" });
