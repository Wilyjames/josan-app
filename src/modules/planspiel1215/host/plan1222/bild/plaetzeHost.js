// PLANSPIEL 1222 · bild/ — le montage de Plaetze.jsx dans la ville : la place de la fiche (à droite) et le bas de page.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Plaetze from "./Plaetze.jsx";

let WURZEL = null, UNTEN = null, FICHE = null;
/** Pose les deux places (une fois par ville) ; `teile` : les morceaux qui dessinent. */
export function plaetzeMontieren(app, pl, { standVon, teile }) {
  if (UNTEN && pl.parentElement.contains(UNTEN)) return;
  if (WURZEL) { const w = WURZEL; setTimeout(() => w.unmount(), 0); }
  UNTEN = document.createElement("section"); UNTEN.className = "p22-unten"; UNTEN.setAttribute("aria-label", "Mehr zur Woche"); pl.after(UNTEN);
  const s = pl.querySelector(".pl-seite"); FICHE = null;
  if (s) { FICHE = document.createElement("div"); FICHE.className = "p22-fiche"; s.insertBefore(FICHE, s.querySelector(".pl-blatt")); }
  WURZEL = createRoot(UNTEN); WURZEL.render(createElement(Plaetze, { app, standVon, ficheDiv: FICHE, teile }));
}
