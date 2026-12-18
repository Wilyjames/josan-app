// ============================================================
//  V2 · ÉCRANS · haus/hausSchalter.js (C2-ZIEL-HAUS, I17, 19.12.2026) — LES APPELANTS DU JUMEAU INVERSÉ PRENNENT LES RÈGLES
//  DE LA MAISON (concept 8.1 : « les deux utilisent les mêmes règles et le même état de départ »).
//  Clé concept:v2_ziel_haus_1219, livrée AUS (fiche docs/schalter/concept-v2-ziel-haus-1219.md, Empfehlung: an).
//  AUS, carte illisible, valeur ≠ « an » : `sucheFuer()` rend `zielSuche` (ziel/varianten.js) LUI-MÊME → sortie identique
//  à l'octet. AN : `zielSucheHaus` (ziel/hausregeln.js) — repos de 11 Std. (RUHE_STANDARD de R-B) quand l'état n'en porte pas.
//  Les moteurs purs de ziel/ (strategie, gewinn, probe, rahmen) et versprechen/ ne lisent aucune clé : ils reçoivent la
//  recherche en option `suche` (défaut zielSuche). Seuls les écrans (choixWelt, strategieWelt, reelWelt) lisent la clé ici.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { zielSuche } from "../../ziel/varianten.js";
import { zielSucheHaus } from "../../ziel/hausregeln.js";

export const V2_ZIEL_HAUS = "concept:v2_ziel_haus_1219";
export const zielHausAn = () => { try { return schalterAn(V2_ZIEL_HAUS) === true; } catch { return false; } };

/** La recherche du jumeau inversé selon la clé (argument pour les bancs ; défaut : la carte des clés). */
export const sucheFuer = (an = zielHausAn()) => (an === true ? zielSucheHaus : zielSuche);
