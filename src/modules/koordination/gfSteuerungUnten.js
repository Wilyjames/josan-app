// ============================================================
//  HF 22.11.2026 (M3) — ordre du propriétaire, avec sa capture de la leiste
//  « STEUERUNG — • Projektmanagement · nicht gemessen » :
//  « ce n'est pas la place de cet écran… ça ne doit pas déplacer l'entête ».
//  La leiste T45.5 (GfAbteilungLeiste, gf:abteilung_steuerung_1119) était
//  montée EN TÊTE de chaque écran d'Abteilung et poussait l'entête vers le bas.
//  Clé neuve gf:abteilung_steuerung_unten_1122 (AUS par défaut, lue === true) :
//   AN  : la leiste est rendue EN BAS de l'écran, après le contenu, juste
//         avant la bande Josan (même règle « nie oben », Inhaber 01.11) ;
//   AUS : sa place d'avant, en tête, au bit près.
//  Elle ne s'affiche de toute façon que si gf:abteilung_steuerung_1119 est AN.
//  Fichier séparé : gfAbteilungSteuerung.js ne lit que sa propre clé gf: (banc T45.5).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const GF_STEUERUNG_UNTEN_SCHALTER = "gf:abteilung_steuerung_unten_1122";
export const gfSteuerungUntenAn = () => { try { return schalterAn(GF_STEUERUNG_UNTEN_SCHALTER) === true; } catch { return false; } };
