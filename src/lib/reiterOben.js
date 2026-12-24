// MA-TELEFON 23.12.2026 — un onglet du Mitarbeiter s'ouvre EN HAUT. La page est commune à tous les onglets : sans ceci, « Plan » ou
// « Stunden » s'ouvrait à la hauteur où l'on avait laissé l'écran d'avant (mesuré : 600 → 600), le haut hors de vue.
// Au bureau aussi (A3-PERSONAL 23.12, même mesure : 1500 → 1500 de « Stammdaten » à « Dokumente ») : la vue du menu est l'onglet.
// Effet de mise en page, avant les effets des écrans : un saut voulu vers une Schicht ou une carte passe après et garde le dernier mot.
import { useLayoutEffect, useRef } from "react";
export function useReiterOben(tab) {
  const vorher = useRef(tab);
  useLayoutEffect(() => {
    if (vorher.current === tab) return; vorher.current = tab;
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { /* sans fenêtre */ }
  }, [tab]);
}

// A1 24.12.2026 — pareil au bureau, à toutes les largeurs : « Anträge entscheiden » depuis la Lage ouvrait la page 3 000 px plus bas (mesuré : 977 → 3157 à 360, 280 → 3479 à 1440).
// « Zurück » rend la hauteur où l'on avait quitté la page. Un saut voulu (ancre, Kasten, Schicht) passe après et garde le dernier mot.
let zurueckAm = -Infinity, hoehe = 0;   // `hoehe` : la dernière hauteur AVANT que la page change (après, le navigateur l'a déjà déplacée)
const hoehen = new Map();
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("popstate", () => { zurueckAm = Date.now(); }, true);
  window.addEventListener("click", () => { zurueckAm = -Infinity; }, true);   // un clic juste après « Zurück » ouvre une page : en haut
  window.addEventListener("scroll", () => { hoehe = window.scrollY || 0; }, { passive: true });
}
const springen = (top) => { try { window.scrollTo({ top, behavior: "instant" }); } catch { /* sans fenêtre */ } };
/** La page se remplit en plusieurs temps, et le navigateur rend lui aussi SA hauteur, en glissant (mesuré à 360 : 688, puis 0) :
 *  on tient la nôtre 0,8 s une fois atteinte, au plus 2 s, et jamais contre la main de la personne. */
function zurueckZu(top) {
  const bis = Date.now() + 2000; let hand = false, da = 0;
  const h = () => { hand = true; }, arten = ["wheel", "touchstart", "keydown", "pointerdown"], weg = () => { for (const a of arten) window.removeEventListener(a, h); };
  for (const a of arten) window.addEventListener(a, h, { once: true, passive: true });
  const los = () => {
    if (hand || Date.now() > bis || (da && Date.now() - da > 800)) { weg(); return; }
    if (Math.abs((window.scrollY || 0) - top) > 1) springen(top);
    if (!da && Math.abs((window.scrollY || 0) - top) <= 1) da = Date.now();
    setTimeout(los, 16);
  };
  los();
}
export function seiteWechseln(von, nach, jetzt = Date.now()) {
  hoehen.set(von, hoehe);
  if (jetzt - zurueckAm > 1000) { hoehe = 0; springen(0); } else if (hoehen.has(nach)) zurueckZu(hoehen.get(nach));
}
export function useSeiteOben(view) {
  const vorher = useRef(view);
  useLayoutEffect(() => { if (vorher.current === view) return; const von = vorher.current; vorher.current = view; seiteWechseln(von, view); }, [view]);
}
