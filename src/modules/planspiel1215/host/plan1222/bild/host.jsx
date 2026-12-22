// PLANSPIEL 1222 · bild/ — le montage de la scène dans la ville (une seule racine React, gardée d'une lecture à l'autre).
import { createRoot } from "react-dom/client";
import Szene from "./Szene.jsx";
import { lesungBeobachten } from "./lesung.js";
import { STIL } from "./stil.js";

let WURZEL = null, PLATZ = null, FICHE = null;
export function planMontieren(app, dok = document) {
  const pl = dok.querySelector(".ps1215 .pl.pl-in-app"), buehne = pl && pl.querySelector(".pl-buehne");
  if (!buehne) return null;
  if (!dok.getElementById("p22-stil")) { const s = dok.createElement("style"); s.id = "p22-stil"; s.textContent = STIL; dok.head.appendChild(s); }
  lesungBeobachten(app);
  if (!PLATZ || !buehne.contains(PLATZ)) {
    if (WURZEL) { const w = WURZEL; WURZEL = null; setTimeout(() => w.unmount(), 0); }
    PLATZ = dok.createElement("div"); PLATZ.className = "p22-platz"; buehne.prepend(PLATZ);
    const seite = buehne.querySelector(".pl-seite"); FICHE = null;
    if (seite) { FICHE = dok.createElement("div"); FICHE.className = "p22-fiche-platz"; const blatt = seite.querySelector(".pl-blatt"); seite.insertBefore(FICHE, blatt || null); }
    pl.setAttribute("data-plan1222", "");
    const titel = pl.querySelector(".pl-titel b"); if (titel) titel.textContent = "Dein Betrieb auf einen Blick";   // il n'y a plus de « Stadt » à l'écran
    WURZEL = createRoot(PLATZ);
  }
  WURZEL.render(<Szene app={app} fichePlatz={FICHE} />);
  return PLATZ;
}
