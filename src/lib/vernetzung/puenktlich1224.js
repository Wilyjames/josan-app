// ============================================================
//  24.12.2026 · T5 lot 6d (COORD, 21:59) — « L'ÉCRAN DIT L'HEURE EXACTE ». Le serveur rend un ordre « faellig » à la minute (migration 20261224013500) ;
//  l'app ne passe que toutes les 5 min. Après chaque passage : UNE petite question (la fin du prochain délai de ces gestes, une date), et un seul
//  réveil, juste après cette minute-là. Aucun geste `puenktlich` enregistré (clé éteinte), ou fonction absente du serveur : rien, le passage d'avant.
// ============================================================
import { gestenAlle } from "./gesten.js";
import { TAKT_MS } from "./laufTakt1221.js";

/** Le tic passe au début de la minute suivante ; quelques secondes pour qu'il ait écrit. */
export const NACH_TIC_MS = 5000;
export function weckMs(bis, jetzt = Date.now()) {
  const t = Date.parse(bis); if (!Number.isFinite(t)) return null;
  const ms = (Math.floor(t / 60000) + 1) * 60000 + NACH_TIC_MS - jetzt;
  if (ms <= 0) return 60000;                         // le tic a manqué (exécuteurs éteints, serveur en retard) : la minute d'après, jamais en boucle serrée
  return ms <= TAKT_MS + NACH_TIC_MS ? ms : null;   // plus tard : le prochain passage reposera la question
}
let wecker = null;
const frage = async (gesten) => { const { supabase } = await import("../../supabase.js"); const { data, error } = await supabase.rpc("vernetzung_naechste_frist", { p_gesten: gesten }); return error ? null : data; };
export async function puenktlichWecken(los, { fragen = frage, jetzt = Date.now, gesten = gestenAlle } = {}) {
  const l = gesten().filter((g) => g.puenktlich).map((g) => g.id); if (!l.length) return null;
  const ms = await Promise.resolve().then(() => fragen(l)).then((bis) => weckMs(bis, jetzt()), () => null);
  if (wecker) clearTimeout(wecker); wecker = null;
  if (ms != null) wecker = setTimeout(() => { wecker = null; Promise.resolve(los()).catch(() => {}); }, ms);
  return ms;
}
/** Bancs seulement. */
export function _bancPuenktlichLeeren() { if (wecker) clearTimeout(wecker); wecker = null; }
