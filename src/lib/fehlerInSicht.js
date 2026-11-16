// ============================================================
//  EXT-11 · 28.10.2026 — LE REFUS SE VOIT LÀ OÙ L'ON A APPUYÉ.
//
//  MESURÉ AU TÉLÉPHONE (390 × 844, `?dev=ma`, Anträge → Urlaub → « Senden »
//  à vide) : « ⚠ Bitte Datum wählen. » naît à 691..732 px, juste au-dessus
//  de la rangée de boutons ; or cette rangée est COLLANTE (`.modal>.m-actions`,
//  position:sticky, bottom:0) et commence à 708. La modale ne défile pas :
//  la moitié du message reste sous « Abbrechen », voilée, et le Mitarbeiter
//  ne lit pas pourquoi rien ne part (n°124 l'avait sorti de `alert()` pour
//  qu'il soit lu « à côté du bouton qui vient d'être refusé »).
//
//  CE QUE FAIT CE MODULE, ET RIEN DE PLUS : quand un message apparaît dans
//  une modale, il fait défiler LA MODALE (jamais la page) du nombre de pixels
//  dont la rangée collante le recouvre, ou le ramène s'il est passé au-dessus
//  du bord. Hors modale, ou déjà visible : il ne bouge rien. Aucune donnée,
//  aucune règle : la géométrie seule.
//
//  Module-feuille sans aucun import (n°98).
// ============================================================

/** Rend le décalage appliqué (px, positif = vers le bas), 0 si rien ne bouge. */
export function fehlerInSicht(el) {
  // Tout est DANS la fonction : un banc la rejoue telle quelle dans le navigateur.
  const LUFT = 8;
  if (!el || typeof el.closest !== "function" || typeof el.getBoundingClientRect !== "function") return 0;
  const box = el.closest(".modal");
  if (!box) return 0;
  const fuss = [...box.children].find((c) => c.classList && c.classList.contains("m-actions"));
  const r = el.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  const unten = fuss && fuss !== el && !fuss.contains(el) ? Math.min(fuss.getBoundingClientRect().top, b.bottom) : b.bottom;
  let d = 0;
  if (r.bottom > unten) d = Math.ceil(r.bottom - unten + LUFT);
  else if (r.top < b.top) d = -Math.ceil(b.top - r.top + LUFT);
  if (d) box.scrollTop += d;
  return d;
}
