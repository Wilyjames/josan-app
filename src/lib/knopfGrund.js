// ============================================================
//  M9 (04.12) · S38 « un bouton qui refuse dit pourquoi » — LA CLÉ CLIENT `ui:knopf_grund_1204` (AUS).
//  Les écrans tenus « AUS = octet pour octet » contre une base figée (le Cockpit du Netz, bancs
//  zwilling-lernen-1203-aus / zwilling-rejeu…-aus) ne montrent le `title` du motif qu'avec cette clé :
//  sans elle, le bouton refusé se rend comme hier (aucun attribut de plus).
//  Lue par le lecteur pur de la carte (lib/schalterKarte.js, posé par data/backendFlag.js) ;
//  seule la valeur « an » allume. Clé purement client : hors ETAT-CIBLE.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const KNOPF_GRUND_SCHALTER = "ui:knopf_grund_1204";

/** Vrai seulement si la carte dit « an ». Ne lève jamais (schalterAn rend false sans lecteur). */
export function knopfGrundAn() { return schalterAn(KNOPF_GRUND_SCHALTER); }
