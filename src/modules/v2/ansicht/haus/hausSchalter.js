// ============================================================
//  V2 · ÉCRANS · haus/hausSchalter.js (C2-ZIEL-HAUS, I17, 19.12.2026) — LES APPELANTS DU JUMEAU INVERSÉ PRENNENT LES RÈGLES
//  DE LA MAISON (concept 8.1 : « les deux utilisent les mêmes règles et le même état de départ »).
//  Clé concept:v2_ziel_haus_1219, livrée AUS (fiche docs/schalter/concept-v2-ziel-haus-1219.md, Empfehlung: an).
//  AUS, carte illisible, valeur ≠ « an » : `sucheFuer()` rend `zielSuche` (ziel/varianten.js) LUI-MÊME → sortie identique
//  à l'octet. AN : `zielSucheHaus` (ziel/hausregeln.js) — repos de 11 Std. (RUHE_STANDARD de R-B) quand l'état n'en porte pas.
//  Les moteurs purs de ziel/ (strategie, gewinn, probe, rahmen) et versprechen/ ne lisent aucune clé : ils reçoivent la
//  recherche en option `suche` (défaut zielSuche). Seuls les écrans (choixWelt, strategieWelt, reelWelt) lisent la clé ici.
//  C2-BANC-CROISE (I37b) : clé concept:v2_banc_croise_1219 (AUS, fiche concept-v2-banc-croise-1219.md). AN : `zielSucheKreuz`
//  (szenario/kreuzRichter.js) — repos de la maison ET véhicules jugés par R-C, permis dans l'équipe (mêmes règles que le
//  calcul direct, banc ziel/__tests__/banc-croise-8-1-1219.test.js). AUS : rien ne change (ci-dessus).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { zielSuche } from "../../ziel/varianten.js";
import { zielSucheHaus } from "../../ziel/hausregeln.js";
import { zielSucheKreuz } from "../../szenario/kreuzRichter.js";

export const V2_ZIEL_HAUS = "concept:v2_ziel_haus_1219";
export const zielHausAn = () => { try { return schalterAn(V2_ZIEL_HAUS) === true; } catch { return false; } };
export const V2_BANC_CROISE = "concept:v2_banc_croise_1219";
export const kreuzAn = () => { try { return schalterAn(V2_BANC_CROISE) === true; } catch { return false; } };

/** La recherche du jumeau inversé selon la clé (argument pour les bancs ; défaut : la carte des clés). */
export const sucheFuer = (an = zielHausAn(), kreuz = kreuzAn()) => (kreuz === true ? zielSucheKreuz : an === true ? zielSucheHaus : zielSuche);
