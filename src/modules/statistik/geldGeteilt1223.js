// 23.12.2026 (C2, vitesse) — LES PLACES PARTAGÉES de `buildGeld` et de l'année de l'entreprise (lib/merkPlaetze1223.js).
//  Les écrans gardent leur appel ; ces places l'entourent : mêmes entrées → le résultat déjà fait par un autre écran ou une autre
//  partie du même. Pour les HOOKS seulement : les fonctions pures restent pures.
import { merkPlaetze } from "../../lib/merkPlaetze1223.js";

/** Entrées : [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, erloesSchicht (lecture brute)] */
export const geldPlatz = merkPlaetze(2);
/** Entrées : celles de `geldPlatz`, puis les champs de `st` que le calcul lit, les sources, l'agrégat, la période et son jour. */
export const jahrPlatz = merkPlaetze(2);
export const stTeile = (st) => { const s = st || {}; return [s.alleKosten, s.zuordnungen, s.einstellungen, s.echterKraftstoff, s.fahrzeugPlan]; };
export const ankerTag = (a) => (a instanceof Date ? `${a.getFullYear()}-${a.getMonth()}-${a.getDate()}` : a == null ? new Date().toDateString() : String(a));
