// C2-EINSTELLEN (23.12.2026) — clé du bloc « Ausgefüllte Liste einlesen » (Stammdaten). AUS (défaut) : le bloc n'existe pas. Fiche docs/schalter/stammdaten-liste-einlesen-1223.md.
import { schalterAn } from "../../../data/backendFlag.js";
import { istAdmin } from "../../../lib/roles.js";
export const LISTE_SCHALTER = "stammdaten:liste_einlesen_1223";
export function listeEinlesenAn() { try { return schalterAn(LISTE_SCHALTER) === true; } catch { return false; } }
/** Qui dit Ja : Administrator et Geschäftsführung partout ; Mitarbeiter aussi la Verwaltung, Fahrzeuge aussi le Fuhrpark. Les portes gardent en plus leurs droits. */
const DAZU = { mitarbeiter: "verwaltung", fahrzeuge: "fuhrpark" };
export const darfBlatt = (blatt, drole) => istAdmin(drole) || drole === "chefin" || (!!drole && DAZU[blatt] === drole);
export const darfListe = (drole) => ["nachweise", ...Object.keys(DAZU)].some((b) => darfBlatt(b, drole));
