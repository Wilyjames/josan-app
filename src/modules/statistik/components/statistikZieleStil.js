// M3.css-cibles (12.11.2026, wagon W5b) : statistikZiele.css, posée dans <head> au chargement du morceau,
// au lieu d'un geteilt-spaet.css de plus dans dist/assets (MAX_ASSETS, train 37). Le .css reste la source ;
// voir src/lib/stilEinsetzen.js.
import { stilEinsetzen } from "../../../lib/stilEinsetzen.js";
import css from "./statistikZiele.css?inline";

stilEinsetzen("stil-statistik-ziele", css);
