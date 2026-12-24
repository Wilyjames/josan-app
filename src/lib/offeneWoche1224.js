// 24.12.2026 · A4 — FEUILLETER LE PLAN NE RÈGLE RIEN. Mesuré au banc (Chefin, aucune panne) : passer à la semaine suivante fermait au serveur,
// pour tout le monde, huit vrais faits de cette semaine (« LN fehlt », « Rücklauf zu prüfen », « Abwesenheit ungeklärt »). Ces règles se
// calculent sur la semaine OUVERTE à l'écran ; ce que ce navigateur ne redit plus, le serveur le ferme. Quand la semaine ouverte n'est pas
// celle d'aujourd'hui, ces règles ne sont donc pas mesurées : rien ne se ferme, rien ne s'ouvre. L'écran, lui, montre toujours sa semaine.
let FREMD = false;
/** L'hôte dit quelle semaine est ouverte. `heuteIndex` : la place de la semaine d'aujourd'hui dans `weeks` (-1 : elle n'existe pas, comme hier). */
export function offeneWocheMelden(week, weeks, heuteIndex) {
  const heute = Array.isArray(weeks) && heuteIndex >= 0 ? weeks[heuteIndex] : null;
  FREMD = !!(week && heute && week !== heute && week.tag !== heute.tag);
}
export const fremdeWocheOffen = () => FREMD;
/** Les sources calculées sur la semaine ouverte (App.jsx menueWeltBau, ln/menueQuellen.js, hooks/useQmQuellen.js, GfCockpit). */
export const WOCHEN_QUELLEN = Object.freeze(["problemSchichten", "bestaetigungOffen", "lnFehlt", "abwesenheitOffen", "fahrtNachPlanaenderung", "unterkunftFehlt", "einweisungFehlt",
  "rechnungFehlt", "lnLeistungOhneNachweis", "lnAbgelehnt2x", "lnScanOhneZuordnung", "lnFreigabeOhneEmpfaenger", "lnUnterschriftFehlt", "lnRuecklaufZuPruefen", "lnZuordnungAbweichung", "lnKorrekturAngefordert"]);
/** Le monde à publier : sans ces sources quand une autre semaine est ouverte, sinon le même objet. */
export function weltZumMelden(welt) {
  if (!FREMD || !welt || typeof welt !== "object") return welt;
  const w = { ...welt }; for (const k of WOCHEN_QUELLEN) delete w[k];
  return w;
}
