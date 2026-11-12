// ============================================================
//  09.11.2026 · KOMM-12 · lot ④ — « Weiterleiten » et « Kopieren » d'un message, côté Dispo (le propriétaire : « toutes les
//  fonctions d'une messagerie sauf l'appel »). Sans migration : le message transféré part par le chemin d'envoi
//  NORMAL du fil choisi, sous MON nom ; sa première ligne est la marque « ↪ Weitergeleitet », que la bulle affiche
//  comme une étiquette (et que tout autre lecteur voit comme une ligne de texte — rien ne se perd).
// ============================================================
export const WEITER_MARKE = "↪ Weitergeleitet";
export const WEITER_MAX = 5;

/** Le texte d'un message à copier ou transférer : son titre et son texte, sans la marque d'un transfert précédent. */
export function weiterQuelle(roh) {
  if (!roh || roh.zurueckgezogen || roh.zurueckgezogen_am) return "";
  const t = roh.titel && roh.text && roh.titel !== roh.text ? roh.titel + "\n" + roh.text : (roh.titel || roh.text || "");
  return weiterLesen(String(t)).text.trim();
}
export const weiterText = (text) => WEITER_MARKE + "\n" + String(text || "").trim();
/** { weiter, text } : la marque reconnue en tête, et le texte sans elle. */
export function weiterLesen(text) {
  const t = String(text || "");
  return t.startsWith(WEITER_MARKE + "\n") ? { weiter: true, text: t.slice(WEITER_MARKE.length + 1) } : { weiter: false, text: t };
}
/** Les fils où l'on peut transférer : Ganzes Team, Alle (si j'y écris), les groupes Team, les collègues de la Dispo.
 *  Pas les fils archivés par le serveur, pas les fils des Mitarbeiter ni des chantiers (chemins d'envoi à part). */
export function weiterZiele(zeilen, { alleDarf = false, ohne = "" } = {}) {
  return (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.id && z.id !== ohne && !(z.archiviert && !z.persoenlich)
    && (z.id === "team" || (z.id === "alle" && alleDarf) || z.id.startsWith("g:") || z.id.startsWith("dm:")));
}
