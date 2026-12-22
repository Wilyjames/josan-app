// PLANSPIEL 1222 · bild/ — le montage de Plaetze.jsx dans la ville : la place de la fiche (à droite) et le bas de page.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Plaetze from "./Plaetze.jsx";

let WURZEL = null, UNTEN = null, FICHE = null;
/** La place de la fiche : en tête de l'onglet « Was ist das? », sous le titre et les onglets. La ville réécrit sa fiche à chaque
 *  peinture (p4-blatt.js, signal « stand ») : on remet la place, là où la lecture en était. */
function ficheAnlegen(s) {
  const f = document.createElement("div"); f.className = "p22-fiche"; FICHE = f;
  let halt = { id: null, oben: 0 }; const offen = () => { try { return window.PL.blatt.id(); } catch { return null; } };
  const setzen = () => {
    if (FICHE !== f) return;
    const i = s.querySelector(".pl-blatt .pl-blatt-i"), was = s.querySelector('.pl-reiter .an[data-reiter="was"]');
    if (!i || !was) { f.remove(); return; }
    if (i.firstChild !== f) { i.prepend(f); if (halt.id === offen()) i.scrollTop = halt.oben; }
  };
  s.addEventListener("scroll", (e) => { if (e.target.contains && e.target.contains(f)) halt = { id: offen(), oben: e.target.scrollTop }; }, true);
  if (window.PL && window.PL.auf) window.PL.auf("stand", setzen);
  setzen();
}
/** Pose les deux places (une fois par ville) ; `teile` : les morceaux qui dessinent. */
export function plaetzeMontieren(app, pl, { standVon, teile }) {
  if (UNTEN && pl.parentElement.contains(UNTEN)) return;
  if (WURZEL) { const w = WURZEL; setTimeout(() => w.unmount(), 0); }
  UNTEN = document.createElement("section"); UNTEN.className = "p22-unten"; UNTEN.setAttribute("aria-label", "Mehr zur Woche"); pl.after(UNTEN);
  const s = pl.querySelector(".pl-seite"); FICHE = null;
  if (s) ficheAnlegen(s);
  WURZEL = createRoot(UNTEN); WURZEL.render(createElement(Plaetze, { app, standVon, ficheDiv: FICHE, teile }));
}
