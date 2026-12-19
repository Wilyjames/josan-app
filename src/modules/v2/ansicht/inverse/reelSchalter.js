// ============================================================
//  V2 · ÉCRANS · inverse/reelSchalter.js (C2-INVERSE-REEL, I9) — clé concept:v2_inverse_reel_1219, livrée AUS (fiche
//  docs/schalter/concept-v2-inverse-reel-1219.md, Empfehlung: an). AUS, carte illisible, valeur ≠ « an » : rien n'est
//  rendu ni calculé, l'hôte V2Vergleich est identique à l'octet.
//  `betragRolle` : le profil qui compte pour les montants (ziel/rahmen.js betraegeFuer) — chefin ou master s'il est
//  dans les profils du compte (même union que istGeschaeftsfuehrung), sinon le profil actif.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { BETRAEGE_STANDARD } from "../../ziel/rahmen.js"; import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js"; export const betraegeDarf = (d) => rechtOderListe1219("sonder.gewinn_sehen", d, BETRAEGE_STANDARD);   // fix:rollen_recht_1219 : la porte des montants, passée à ziel/rahmen.js (AUS : BETRAEGE_STANDARD.includes)

export const V2_INVERSE_REEL = "concept:v2_inverse_reel_1219";
export const v2InverseReelAn = () => { try { return schalterAn(V2_INVERSE_REEL) === true; } catch { return false; } };
// I150k (compte 2) · fix:v2_inverse_sicht_1219, livrée AUS (fiche docs/schalter/fix-v2-inverse-sicht-1219.md) : AN → « Ziel suchen
// · echter Plan » (simulation sur le plan de TOUTE l'entreprise) n'est monté que pour un profil qui a le droit plan (sicht.js,
// mêmes droits que le Verlauf) ; le Mitarbeiter, ou un profil sans droit plan, ne voit pas de simulation. AUS : à l'octet.
export const V2_INVERSE_SICHT = "fix:v2_inverse_sicht_1219";
export const v2InverseSichtAn = () => { try { return schalterAn(V2_INVERSE_SICHT) === true; } catch { return false; } };

export function betragRolle(akteur) {
  let a = akteur;
  if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
  if (typeof a === "string") a = { drole: a };
  if (!a || typeof a !== "object") return null;
  const l = (Array.isArray(a.droles) && a.droles.length ? a.droles : [a.drole]).map((d) => String(d == null ? "" : d).trim()).filter(Boolean);
  return l.find((d) => betraegeDarf(d)) || l[0] || null;
}
