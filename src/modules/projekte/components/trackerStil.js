// T51 · les feuilles du Nachtrag-Tracker (tracker.css, trackerLoseVergleich.css), posées dans <head> au
// chargement du morceau, au lieu d'un ProjekteBereich.css de plus dans dist/assets (MAX_ASSETS, train 37).
// Les .css restent la source (design.klassen-existieren les lit) ; voir src/lib/stilEinsetzen.js.
import { stilEinsetzen } from "../../../lib/stilEinsetzen.js";
import trackerCss from "./tracker.css?inline";
import vergleichCss from "./trackerLoseVergleich.css?inline";

stilEinsetzen("stil-projekte-tracker", trackerCss);
stilEinsetzen("stil-projekte-tracker-vergleich", vergleichCss);
