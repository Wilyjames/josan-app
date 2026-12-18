// ============================================================
//  V2 · ÉCRANS · zugang.js — la clé concept:v2_zugang_1219 : cibles au doigt ≥ 2.75rem sur les écrans V2
//  (C2-ZUGANG F12, d5ad28b54b ; C2-LANGSAM F17, ed9d8ce895). Ces règles étaient posées SANS clé dans ansicht/stil.js et
//  lage/stil.js : clés AUS, le Dossier et la Lage n'étaient plus identiques à l'octet (banc warum-dossier-aus-1218).
//  C2-ROUGES-BASE (19.12) : stil.js et lage/stil.js reviennent à la base ; ces règles ne s'ajoutent que si la clé est « an ».
//  Fiche : docs/schalter/concept-v2-zugang-1219.md. Lecteur pur de la carte. À la souris, sur grand écran : rien ne change.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_ZUGANG_SCHALTER = "concept:v2_zugang_1219";
export const v2ZugangAn = () => { try { return schalterAn(V2_ZUGANG_SCHALTER) === true; } catch { return false; } };

/** Ajout à V2E_CSS (ansicht/stil.js) : au téléphone ou au doigt, boutons et summary des écrans .v2e ≥ 2.75rem. */
export const ZUGANG_CSS = `@media (max-width:37.5em),(pointer:coarse){.v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}}
@media (pointer:coarse){.v2e .v2e-knopf[data-klein],.v2e button.v2e-vd,.v2e .v2e-wahl button,.v2e .v2k-zeit button{min-height:2.75rem}}
`;
/** Ajout à V2L_CSS (lage/stil.js) : segments, Umfang, chips à 2.75rem ; la chaîne en classe (sans style en ligne). */
export const ZUGANG_LAGE_CSS = `.v2l-seg button,.v2l-umfang summary,.v2l-chip{min-height:2.75rem}
.v2l-kette{list-style:none;margin:0;padding:0}
`;
