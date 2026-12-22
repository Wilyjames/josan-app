// PLANSPIEL 1222 · bild/ — le montage de la scène dans la ville (une seule racine React, gardée d'une lecture à l'autre).
import { createRoot } from "react-dom/client";
import Szene from "./Szene.jsx";
import { lesungBeobachten, lesungMelden } from "./lesung.js";
import { STIL } from "./stil.js";

let WURZEL = null, PLATZ = null, FICHE = null, RAHMEN = null;
const stilSetzen = (dok) => { if (dok.getElementById("p22-stil")) return; const s = dok.createElement("style"); s.id = "p22-stil"; s.textContent = STIL; dok.head.appendChild(s); };
const zeichnen = (app) => WURZEL.render(<Szene app={app} fichePlatz={FICHE} />);
function platzNeu(dok) {
  if (WURZEL) { const w = WURZEL; setTimeout(() => w.unmount(), 0); }
  PLATZ = dok.createElement("div"); PLATZ.className = "p22-platz"; WURZEL = createRoot(PLATZ); FICHE = null;
}
const rahmenWeg = () => { if (!RAHMEN) return; RAHMEN.halter.style.removeProperty("display"); RAHMEN.el.remove(); RAHMEN = null; };

/** La scène avant la ville : un cadre provisoire devant `halter` (caché tant que la ville démarre). Se résout une fois peinte. */
export function planVorabMontieren(halter, app, dok = document) {
  if (!halter.parentNode || halter.querySelector(".pl")) return null;
  stilSetzen(dok); lesungBeobachten(app); rahmenWeg(); platzNeu(dok);
  const el = dok.createElement("div"); el.className = "ps1215 p22-vorab"; el.innerHTML = '<div class="pl pl-in-app" data-plan1222=""><main class="pl-buehne"></main></div>';
  el.querySelector("main").appendChild(PLATZ); halter.parentNode.insertBefore(el, halter); halter.style.display = "none"; RAHMEN = { el, halter };
  zeichnen(app);
  return new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 0))); });
}

export function planMontieren(app, dok = document) {
  const pl = dok.querySelector(".ps1215:not(.p22-vorab) .pl.pl-in-app"), buehne = pl && pl.querySelector(".pl-buehne");
  if (!buehne) { rahmenWeg(); return null; }
  stilSetzen(dok); lesungBeobachten(app);
  if (!PLATZ || !buehne.contains(PLATZ)) {
    if (!PLATZ || !RAHMEN) platzNeu(dok);   // sinon : la même racine, déplacée (l'état choisi pendant le démarrage est gardé)
    buehne.prepend(PLATZ);
    const seite = buehne.querySelector(".pl-seite"); FICHE = null;
    if (seite) { FICHE = dok.createElement("div"); FICHE.className = "p22-fiche-platz"; const blatt = seite.querySelector(".pl-blatt"); seite.insertBefore(FICHE, blatt || null); }
    pl.setAttribute("data-plan1222", "");
    const titel = pl.querySelector(".pl-titel b"); if (titel) titel.textContent = "Dein Betrieb auf einen Blick";   // il n'y a plus de « Stadt » à l'écran
  }
  rahmenWeg(); zeichnen(app); lesungMelden();
  return PLATZ;
}
