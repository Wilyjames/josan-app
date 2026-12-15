// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:guten_tag_1215`. Fiche : docs/schalter/hotfix-guten-tag-1215.md.
//  Ses mots : « remets juste le Guten Tag avec mon prénom ». La SEULE ligne d'accueil en tête de la Lage
//  (« Guten Morgen / Guten Tag / Guten Abend, <Vorname> · date », heure de Berlin) et la même petite ligne côté
//  Mitarbeiter. Rien d'autre : aucun pli, aucun « Mehr anzeigen » (ceux-là restent sous hotfix:entlasten_1215).
//  Le salut est allumé si l'une des deux clés l'est ; il n'est rendu qu'une fois (un seul nœud, Lage.jsx l.415).
//  AUS (absente, « aus », autre valeur, carte illisible) : rien — l'app d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { entlastenAn } from "./hotfixEntlasten1215.js";

export const HF_GUTEN_TAG_SCHALTER = "hotfix:guten_tag_1215";

/** La clé seule est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function gutenTagAn() {
  try { return schalterAn(HF_GUTEN_TAG_SCHALTER) === true; } catch { return false; }
}

/** Le salut s'affiche-t-il ? guten_tag OU entlasten (qui le portait déjà) : une seule ligne dans les deux cas. */
export function grussAn() {
  return gutenTagAn() || entlastenAn();
}
