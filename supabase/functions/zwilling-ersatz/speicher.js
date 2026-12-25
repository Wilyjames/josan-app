// T5 · L'ERSATZ ÉCRIT PAR LE SERVEUR (25.12.2026, ZWILLING-SMART-3) — LE MAGASIN EN MÉMOIRE que la chaîne « Ersatz » de l'app (src/lib/ketten/repository.js) reçoit
// ici à la place du navigateur : elle tourne telle quelle, et tout ce qu'elle voulait écrire reste dans ce fichier. Rien ne part : la base écrit ensuite, en une fois.
import { schalterAn, readFromKarte } from "../../../src/lib/schalterKarte.js";
let werte = {}, spur = [], woche = null;
export function speicherSetzen(o) { werte = { ...o }; spur = []; woche = null; }
export const speicherStand = () => ({ werte, spur, woche });
export const sGet = async (k, fb = null) => (werte[k] === undefined ? fb : werte[k]);
export const sSet = async (k, v) => { werte[k] = v; return true; };
export const seriellesRepository = (_k, r) => r;
export const aufSchreiben = () => {};
export const queryClient = { invalidateQueries() {} };
export { schalterAn, readFromKarte };
export const logEreignis = async (e) => { spur.push(e); return e; };
export const ohneWarten = async (l) => { await l; };
export const akteurPerson = (a) => (typeof a === "string" && a.trim() ? a.trim() : null);
export const verlaufAkteur = () => null;
export const abwesenheitTor = { liste: async () => werte["state:antraege"] };
/** La porte du plan : elle garde la semaine demandée, elle ne l'écrit pas. */
export const planungRepository = { writeWeekZusammengefuehrt: async (_tag, w) => { woche = w; return { gespeichert: true, zusammengefuehrt: false, woche: w, konflikte: [] }; } };
/** « Voit-il sa Schicht ? » ne sert qu'à l'étape 2 de la chaîne (la demande), que le serveur ne fait pas. */
export const zelleBestaetigbar = () => null;
