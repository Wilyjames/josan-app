// ============================================================
//  C2-LUECKEN-A · 22.12.2026 (audit du Chef, AU-10.C8) — APRÈS UNE DÉCISION, L'ÉCRAN DU BUREAU NE RÉÉCRIT PLUS SON ANCIENNE COPIE.
//
//  Mesuré dans l'app montée (lundi 05:40, base d'essai) : le bureau refuse un LN ; pendant que le refus sonne chez chacun, Kira dépose
//  la pièce corrigée (« hochgeladen ✓ » au téléphone). Quand la décision finit, l'écran pose dans `state:ln` la carte ENTIÈRE lue avant
//  ces sonneries : le refus revient par-dessus la correction, sans un mot. La même chose efface le LN qu'un autre dépose dans ces secondes.
//
//  La décision est DÉJÀ écrite par son dépôt (managementRepository#setRec). L'écran n'a donc qu'à relire : la carte d'aujourd'hui, jamais
//  celle d'avant. Relecture impossible → rien n'est écrit ; la relecture ordinaire du magasin rattrape l'affichage.
//  Clé `fix:ln_frisch_nach_urteil_1222` (AUS par défaut = comme hier). Fiche : docs/schalter/fix-ln-frisch-nach-urteil-1222.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_FRISCH_SCHLUESSEL = "fix:ln_frisch_nach_urteil_1222";
export function lnFrischAn() { try { return schalterAn(LN_FRISCH_SCHLUESSEL) === true; } catch { return false; } }

/** Pose la carte des LN après une décision. AUS : `ln` telle que rendue. AN : ce que le magasin porte maintenant. */
export function lnNachUrteil(setLnState, ln, lesen, an = lnFrischAn()) {
  if (!setLnState) return null;
  if (!an) { setLnState(ln); return null; }
  return Promise.resolve().then(lesen).then((frisch) => { if (frisch && typeof frisch === "object") setLnState(frisch); }).catch((e) => { console.warn("[ln] Nachlesen nach Urteil", e); });
}
