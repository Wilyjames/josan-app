// ============================================================
//  C2-NICHT-GELESEN P5 (22.12.2026, compte 2) — clé fix:v2_zeit_fakten_echt_1221 (AUS par défaut).
//  Constat du recensement (NICHT-GELESEN-1221.md n° 63) : sur le Wochenplan V2, l'écran Zeit dit « Fakten: nicht gelesen » pour
//  GF, Einsatzleitung et Verwaltung : sa liste « Vier Daten je Fakt » n'a qu'une source de COPIE (kopie.js) ; en données réelles
//  elle est vide. Les faits réels existent pourtant, et un lecteur les montre déjà juste en dessous :
//  zeitluecken1220/vierDaten.js (concept:v2_vier_daten_basis_1220, faits servis par zwilling_fakten_lesen).
//  Clé AN ET données réelles ET ce bloc réel monté : la ligne vide de la copie renvoie au bloc réel au lieu de dire
//  « nicht gelesen ». Le bloc réel garde sa propre règle : porte absente ou en erreur → « Fakten: nicht gelesen » (jamais deviné).
//  Clé AUS, ou bloc réel éteint : l'écran d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { vierDatenAn } from "../zeitluecken1220/vierDaten.js";

export const ZEIT_FAKTEN_ECHT_SCHALTER = "fix:v2_zeit_fakten_echt_1221";
/** La ligne qui remplace « Fakten: nicht gelesen » (copie vide) quand le bloc réel est affiché. */
export const FAKTEN_ECHT_TEXT = "Fakten aus den echten Daten: siehe „Vier Daten je Fakt“ weiter unten.";
/** AN seulement : la clé « an » strict ET données réelles ET le bloc réel monté (toute erreur → AUS). */
export const faktenEchtAn = () => { try { return schalterAn(ZEIT_FAKTEN_ECHT_SCHALTER) === true && v2EchteDatenAn() === true && vierDatenAn() === true; } catch { return false; } };
