// « Frag Wily » · DEUX DÉTAILS DU LIEU. Wily est dans Team, pas sur « Heute » : ses portes mènent aux mêmes endroits, et l'accueil se montre avant le clavier.

/** Les portes de l'hôte, vues de Team : « Team öffnen » montre la liste des Chats (on y est déjà) ; un papier (`dokument`) s'affiche sur « Heute ». */
export const tuerenImTeam = (tueren, onListe) => ({ ...tueren, gehZu: (z) => {
  if (z && z.tab === "chat" && !z.bereich && !z.modal) { onListe(); return undefined; }
  if (z && z.dokument) tueren.gehZu({ tab: "heute" });
  return tueren.gehZu(z);
} });

/** Le menu de l'avatar pose le curseur dans le champ qu'il ouvre (josanOeffnen.js). Ici l'accueil se lit d'abord : tant que la personne n'a rien touché,
 *  le curseur ne reste pas, donc le clavier non plus. Au premier toucher, ou après `ms`, la règle s'en va. */
export function erstDerFinger(w, ms = 1500) {
  if (!w || !w.addEventListener) return undefined;
  const zurueck = (e) => { if (e.target && e.target.blur) e.target.blur(); }, ECHT = ["pointerdown", "touchstart", "keydown"];
  const weg = () => { clearTimeout(uhr); w.removeEventListener("focusin", zurueck); ECHT.forEach((h) => window.removeEventListener(h, weg, true)); };
  const uhr = setTimeout(weg, ms);
  w.addEventListener("focusin", zurueck); ECHT.forEach((h) => window.addEventListener(h, weg, { capture: true, passive: true }));
  return weg;
}
