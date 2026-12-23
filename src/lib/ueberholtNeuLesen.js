// ============================================================
//  MA-TELEFON 23.12.2026 — DÉJÀ CHANGÉ PAR QUELQU'UN D'AUTRE : L'ÉCRAN SE RELIT LUI-MÊME.
//  Clé `fix:ueberholt_neu_lesen_1223` (AUS). Fiche : docs/schalter/fix-ueberholt-neu-lesen-1223.md.
//
//  Vu au banc, à deux postes (Leistungsnachweis) : l'un accepte, l'autre refuse. La première décision tient, mais le second
//  lit « Inzwischen entschieden — bitte die Ansicht neu laden », sans bouton, devant un écran qui dit toujours « Eingereicht ».
//  Une cinquantaine de refus de la maison finissent ainsi. Sous la clé, un message de cette famille fait relire l'app
//  (la relecture entière du filet des 30 minutes) ; la phrase le dit au lieu de le demander. Pas la relecture par versions :
//  pour refuser, la porte vient de lire l'état frais, la version connue est donc déjà la dernière, et rien n'était relu.
//  Aucun refus n'est levé, rien n'est écrit. « … neu laden und erneut wählen » garde sa consigne : « … Bitte danach erneut wählen. »
//  Banc : __tests__/ueberholt-neu-lesen-1223.test.js
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const SCHALTER_UEBERHOLT = "fix:ueberholt_neu_lesen_1223";
const erlaubt = () => { try { return !!schalterAn(SCHALTER_UEBERHOLT); } catch { return false; } };
const RUHE_MS = 300;

export const istUeberholt = (t) => typeof t === "string" && /inzwischen|schneller|veraltet/i.test(t) && /neu (laden|ansehen|öffnen)/i.test(t);
const UND_ERNEUT = /\s*[;,.—–-]\s*bitte neu laden und (erneut [a-zäöüß]+)\s*\.?$/i;   // vu au banc : la même voiture donnée par deux postes
/** « … — bitte die Ansicht neu laden » → « …. Die Ansicht wird aktualisiert. » ; toute autre phrase, telle quelle. */
export const ueberholtSatz = (t) => t.replace(UND_ERNEUT, ". Die Ansicht wird aktualisiert. Bitte danach $1.").replace(/\s*[;,.—–-]\s*bitte (?:die (?:Ansicht|Liste|Seite) )?neu (?:laden|ansehen)\s*\.?$/i, ". Die Ansicht wird aktualisiert.");

let lesen = null, timer = null;
/** App.jsx : la relecture entière (`planifie({})`). Rend la fonction qui débranche. */
export function ueberholtAnschliessen(alles) { lesen = alles; return () => { if (lesen === alles) lesen = null; clearTimeout(timer); timer = null; }; }
/** Chaque message de l'app passe ici (App.jsx, toast) ; rend le texte à montrer. */
export function ueberholtMelden(msg, { an = erlaubt } = {}) {
  if (!istUeberholt(msg) || !lesen || !an()) return msg;
  if (!timer) timer = setTimeout(() => { timer = null; if (lesen) lesen(); }, RUHE_MS);
  return ueberholtSatz(msg);
}
