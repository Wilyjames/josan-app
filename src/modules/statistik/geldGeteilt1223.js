// 23.12.2026 (C2, vitesse) — LES PLACES PARTAGÉES de `buildGeld` et de l'année de l'entreprise (lib/merkPlaetze1223.js).
//  Les écrans gardent leur appel ; ces places l'entourent : mêmes entrées → le résultat déjà fait par un autre écran ou une autre
//  partie du même. Pour les HOOKS seulement : les fonctions pures restent pures.
import { useEffect, useState } from "react";
import { merkPlaetze } from "../../lib/merkPlaetze1223.js";
import { inSchritten } from "../../lib/inSchritten1223.js";
import { appTempoAn } from "../../lib/appTempo1223.js";
import { buildGeldSchritte } from "../../lib/geld.js";
import { schichtRechnungKarte } from "../ln/erloesSchicht.js";

/** Entrées : [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, erloesSchicht (lecture brute)] */
export const geldPlatz = merkPlaetze(2);
/** Le même `buildGeld` que les écrans, en étapes ; le résultat va dans `geldPlatz` et sort. */
export function* geldSchritte(eingaben) {
  if (geldPlatz.hat(eingaben)) return geldPlatz(eingaben, null);
  const [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, schicht] = eingaben;
  const geld = yield* buildGeldSchritte(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(schicht), planGemerkt: true });
  return geldPlatz(eingaben, () => geld);
}
/** Entrées : celles de `geldPlatz`, puis les champs de `st` que le calcul lit, les sources, l'agrégat, la période et son jour. */
export const jahrPlatz = merkPlaetze(2);
export const stTeile = (st) => { const s = st || {}; return [s.alleKosten, s.zuordnungen, s.einstellungen, s.echterKraftstoff, s.fahrzeugPlan]; };
export const ankerTag = (a) => (a instanceof Date ? `${a.getFullYear()}-${a.getMonth()}-${a.getDate()}` : a == null ? new Date().toDateString() : String(a));

/** Entrées : [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, erloesSchicht, st, quellen, lohnAgregate, périodes]. */
export const reihePlatz = merkPlaetze(4);

/** Un calcul en étapes (perf:app_tempo_1223) : → true quand `eingaben` est dans `platz` (ou qu'il n'y a rien à attendre).
 *  `an` : ses sources sont lues. AUS : true, l'appelant calcule d'un bloc, comme avant. Le calcul lève : on rend la main à
 *  l'appelant, qui le refait et déclare la panne comme avant. */
export function useInSchritten(an, platz, eingaben, schritte) {
  const spaeter = an && appTempoAn(), [fertig, setFertig] = useState(null);
  const da = !spaeter || platz.hat(eingaben) || (!!fertig && fertig.length === eingaben.length && fertig.every((x, i) => Object.is(x, eingaben[i])));
  useEffect(() => {
    if (da) return undefined;
    let lebt = true;
    inSchritten(schritte(), { lebt: () => lebt }).then((wert) => { if (lebt) { platz(eingaben, () => wert); setFertig(eingaben); } }, () => { if (lebt) setFertig(eingaben); });
    return () => { lebt = false; };
  }, [da, platz, ...eingaben]); // eslint-disable-line react-hooks/exhaustive-deps -- `schritte` ne lit que `eingaben`
  return da;
}
