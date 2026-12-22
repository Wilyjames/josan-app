// VILLE-FRISTEN — QUI VOIT QUOI : les droits d'écran de l'app (`ansicht.…`, role_permissions par lib/rechte.js), jamais une liste à nous.
// Un profil qui n'a pas l'écran d'une source ne voit pas ses options ; le bouton « … öffnen » va au premier écran qu'il a vraiment.
import { hatRecht, rechteLaden } from "../../../../../lib/rechte.js";

const darf = (view, profil, recht) => { try { return !!profil && recht(`ansicht.${view}`, profil) === true; } catch { return false; } };
/** source de lesen.js → les écrans qui la montrent (un suffit). Le Wochenplan et ce qu'il dit déjà (Abwesenheit, Zusage) : tout profil du Planspiel. */
export const SICHT = Object.freeze({ unterkunft: ["unterkunft"], fuhrpark: ["fzwartung", "fzliste"], nachweise: ["dokumente", "stamm"] });
export const verborgenFuer = (profil, recht = hatRecht) => Object.keys(SICHT).filter((k) => !SICHT[k].some((v) => darf(v, profil, recht)));

const WEGE = { plan: [["plan", "Wochenplan"]], unbest: [["unbest", "Bestätigungen"], ["plan", "Wochenplan"]], unterkunft: [["unterkunft", "Unterkunft"]],
  fuhrpark: [["fzwartung", "Fuhrpark"], ["fzliste", "Fuhrpark"]], verwaltung: [["dokumente", "Dokumente"], ["stamm", "Stammdaten"]] };
/** → { ziel, wort } ou null (aucun de ces écrans pour ce profil : pas de bouton). */
export function wegFuer(z, profil, recht = hatRecht) {
  const w = z && z.ansicht && (WEGE[z.ansicht.view] || []).find(([v]) => darf(v, profil, recht));
  return w ? { ziel: { ...z.ansicht, view: w[0] }, wort: w[1] } : null;
}

/** Les droits relus au serveur (lecture seule, le chemin de l'app). Sans réponse en 5 s : erreur, l'app garde les siens et le serveur juge l'écriture. */
export async function rechteNeuLesen(warten = 5000) {
  const { supabase } = await import("../../../../../supabase.js"); let uhr = 0;
  try { await Promise.race([rechteLaden(supabase), new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error("keine Antwort")), warten); })]); } finally { clearTimeout(uhr); }
}
