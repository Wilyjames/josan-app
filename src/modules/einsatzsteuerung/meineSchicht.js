// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D3 (06.11.2026) — À QUI EST CETTE SCHICHT ?
//
//  L'écran du Mitarbeiter (MaPlan, App.jsx) filtrait par le NOM seul : une
//  cellule dont le nom diffère de la fiche rendait la Schicht invisible, même
//  avec le bon `maId`. Règle : l'identité d'abord — quand la cellule porte un
//  `maId` effectif (`effektiveZelle`, lib/woche.js) ET que la fiche a un `id`,
//  ils décident seuls (deux homonymes ne se voient plus l'un l'autre) ; sinon
//  le nom, par `gleicherName`, comme avant.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { schalterAn } from "../../data/backendFlag.js";
import { nurIchAn } from "../maHeute/nurIch1219.js";   // I157d (19.12) : ma:sicht_nur_ich_1219 (une seule clé, une seule fonction) ; AUS = rien

//  P3 P90 · mi-6 (14.11.2026, audit mae tour 4 PREUVE-T8.md:196) — DEUX FICHES
//  AU MÊME NOM. `maByName` est un `.find` : il rend le PREMIER homonyme. Sans
//  `maId` de session, le second Marek Wolf recevait donc la fiche du premier —
//  et, avec elle, SES Schichten : ses chantiers, ses horaires, ses jours. Ce
//  n'est pas une approximation d'affichage, c'est montrer à quelqu'un le
//  travail d'un autre.
//  La règle de D5 est déjà celle-ci : quand la maison ne SAIT pas, elle le DIT
//  (« ohne Akte », « Prüfung nicht möglich ») au lieu de deviner. Ici : deux
//  fiches, rien pour trancher → on ne sert personne.
//  Comportement neuf, donc interrupteur, STANDARD AUS : à AUS, la première
//  fiche comme avant ; rien ne bouge tant qu il n est pas allumé.
export const FICHE_MEHRDEUTIG_STRENG = "mae:fiche_mehrdeutig_streng";

/** Vrai quand le NOM seul ne désigne pas une fiche unique (et que l'id ne tranche pas). */
export function ficheMehrdeutig(sd, name, maId) {
  const id = clean(maId || "");
  if (id && ((sd && sd.mitarbeiter) || []).some((m) => m && clean(m.id || "") === id)) return false;
  let n = 0;
  for (const m of (sd && sd.mitarbeiter) || []) {
    if (m && gleicherName(m.name, name) && ++n > 1) return true;
  }
  return false;
}

export function istMeineSchicht(e, me, name) {
  if (!e) return false;
  const zelle = clean(e.maId || "");
  const fiche = clean((me && me.id) || "");
  if (zelle && fiche) return zelle === fiche;
  if (nurIchAn()) return false;   // I157d : AN, une case sans maId (ou une fiche sans id) n'est jamais « ma » Schicht — plus de repli au nom
  return gleicherName(e.name, name);
}

//  Tour 2 (relecture A, bloquant 2) — LA FICHE DE LA SESSION. MA() prenait
//  `maByName(sd, name)` : le PREMIER homonyme. La session ma-2 perdait sa
//  cellule ma-2 et voyait celle de ma-1. La session connaît son maId
//  (account.mitarbeiter_id) : il décide ; le nom n'est qu'un repli, quand la
//  session n'en porte pas ou qu'il ne désigne aucune fiche.
export function meineFiche(sd, name, maId) {
  const id = clean(maId || "");
  if (id) {
    const f = ((sd && sd.mitarbeiter) || []).find((m) => m && clean(m.id || "") === id);
    if (f) return f;
  }
  //  mi-6 : le nom est un repli, et un repli ambigu n'en est pas un.
  try { if (schalterAn(FICHE_MEHRDEUTIG_STRENG) && ficheMehrdeutig(sd, name, maId)) return null; }
  catch { /* hors app : on garde le repli d'avant */ }
  return maByName(sd, name);
}
