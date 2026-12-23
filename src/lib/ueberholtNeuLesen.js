// ============================================================
//  MA-TELEFON 23.12.2026 — DÉJÀ CHANGÉ PAR QUELQU'UN D'AUTRE : L'ÉCRAN SE RELIT LUI-MÊME.
//  Clé `fix:ueberholt_neu_lesen_1223` (AUS). Fiche : docs/schalter/fix-ueberholt-neu-lesen-1223.md.
//
//  Vu au banc, à deux postes (Leistungsnachweis) : l'un accepte, l'autre refuse. La première décision tient, mais le second
//  lit « Inzwischen entschieden — bitte die Ansicht neu laden », sans bouton, devant un écran qui dit toujours « Eingereicht ».
//  Une cinquantaine de refus de la maison finissent ainsi. Sous la clé, un message de cette famille fait relire ce qui a
//  changé (lib/versionsTout.js) et les requêtes de l'écran ouvert ; la phrase le dit au lieu de le demander.
//  Aucun refus n'est levé, rien n'est écrit. Un message à la suite plus longue (« … und erneut wählen ») garde ses mots.
//  Banc : __tests__/ueberholt-neu-lesen-1223.test.js
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { queryClient } from "../data/queryClient.js";

export const SCHALTER_UEBERHOLT = "fix:ueberholt_neu_lesen_1223";
const erlaubt = () => { try { return !!schalterAn(SCHALTER_UEBERHOLT); } catch { return false; } };
const RUHE_MS = 300;

export const istUeberholt = (t) => typeof t === "string" && /inzwischen|schneller|veraltet/i.test(t) && /neu (laden|ansehen|öffnen)/i.test(t);
/** « … — bitte die Ansicht neu laden » → « …. Die Ansicht wird aktualisiert. » ; toute autre phrase, telle quelle. */
export const ueberholtSatz = (t) => t.replace(/\s*[;,.—–-]\s*bitte (?:die (?:Ansicht|Liste|Seite) )?neu (?:laden|ansehen)\s*\.?$/i, ". Die Ansicht wird aktualisiert.");

let lesen = null, timer = null;
/** App.jsx : le tour des versions. Rend la fonction qui débranche. */
export function ueberholtAnschliessen(tick) { lesen = tick; return () => { if (lesen === tick) lesen = null; clearTimeout(timer); timer = null; }; }
/** Chaque message de l'app passe ici (App.jsx, toast) ; rend le texte à montrer. */
export function ueberholtMelden(msg, { an = erlaubt, client = queryClient } = {}) {
  if (!istUeberholt(msg) || !lesen || !an()) return msg;
  if (!timer) timer = setTimeout(() => { timer = null; const f = lesen; if (!f) return; Promise.resolve(f({ sichtbar: true })).catch(() => {}); client.invalidateQueries({ refetchType: "active" }).catch(() => {}); }, RUHE_MS);
  return ueberholtSatz(msg);
}
