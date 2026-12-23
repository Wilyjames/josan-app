// MA-1 · 23.12.2026 — state:anwesen pas lu (téléphone neuf, panne) : l'app ne sait pas si l'équipe a déjà noté l'arrivée. Après le début de la Schicht,
// « Ich bin vor Ort » écrirait une arrivée trop tardive : on demande d'abord de relire. Avant le début, le geste reste offert.
import { leseFehlerFuer, zustandNeuLesen } from "../../lib/leseFehler.js";
export const PRAESENZ_FEHLT = "Nicht geladen, ob dein Team dich schon „vor Ort“ gemeldet hat.";
export const praesenzUngelesen = (anwesen) => !!leseFehlerFuer(["state:anwesen"]) && !Object.keys(anwesen || {}).length;
/** VRAI = ne pas offrir « Ich bin vor Ort » maintenant. */
export function praesenzUnklar(anwesen, startIso, jetzt = new Date()) { const s = startIso ? new Date(startIso).getTime() : NaN; return Number.isFinite(s) && s <= jetzt.getTime() && praesenzUngelesen(anwesen); }
export const praesenzNeuLesen = () => zustandNeuLesen(["state:anwesen"]);
