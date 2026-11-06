// ============================================================
//  LAUF 4 · R2 (audit remontée) — LA PORTE DE LA PAIE, POUR LA STATISTIK.
//  La paie (`berechneLohnMonat`) ne paie une Schicht que si `zaehltMit` la
//  laisse passer (« nur bestätigt », bisTag) ; la Statistik la comptait
//  toujours. `lohnPforte` rend la MÊME porte pour `buildGeld({ lohnZaehlt })`.
//  Tant que la Konfig ou la carte des confirmations n'est pas lue : `null`
//  (l'ancien calcul) — jamais une porte fermée par défaut de lecture, qui
//  mettrait le Lohn à 0 € et pourrait être déposée (`state:lohnkosten`).
// ============================================================
import { useMemo } from "react";
import { zaehltMit } from "../lohn/logic.js";
import { useLohnKonfig } from "../lohn/hooks.js";
import { lohnMonatKonfig, useLohnStatusMap } from "../lohn/lohnMonatQuelle.js";

/** Pur : la porte de la paie pour une Konfig et une carte de statuts. */
export function lohnPforte(konfig, statusMap) {
  return (e) => zaehltMit(e, konfig, statusMap);
}

export function useLohnPforte(data) {
  const kf = useLohnKonfig();
  const konfig = useMemo(() => lohnMonatKonfig(kf.konfig), [kf.konfig]);
  const { statusMap, confQ } = useLohnStatusMap(data, konfig);
  const bereit = !kf.laedt && (!konfig.nurBestaetigt || !!confQ.isSuccess);
  return useMemo(() => (bereit ? lohnPforte(konfig, statusMap) : null), [bereit, konfig, statusMap]);
}
