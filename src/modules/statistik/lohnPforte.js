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
import { useLohnKonfig } from "../lohn/hooks.js"; import { merkPlaetze } from "../../lib/merkPlaetze1223.js"; const pforteGeteilt = merkPlaetze(2);   // 23.12 : la même porte (même objet) pour chaque écran → buildGeld se partage
import { lohnMonatKonfig, useLohnStatusMap } from "../lohn/lohnMonatQuelle.js"; import { statusMapMitIst, statusMapMitAbrechnung } from "../lohn/istGilt.js";

/** Pur : la porte de la paie pour une Konfig et une carte de statuts. */
export function lohnPforte(konfig, statusMap) {
  // Le coût d'un chantier PLANIFIÉ reste visible : seule la Bestätigung juge, pas « après aujourd'hui »
  // (bisTag effacé — même règle que useLohnZaehlt de L-M7, coord/paie-reelle).
  const ohneBis = { ...(konfig || {}), bisTag: null };
  return (e) => zaehltMit(e, ohneBis, statusMap);
}

export function useLohnPforte(data) {
  const kf = useLohnKonfig();
  const konfig = useMemo(() => lohnMonatKonfig(kf.konfig), [kf.konfig]);
  const { statusMap, confQ } = useLohnStatusMap(data, konfig);
  const bereit = !kf.laedt && (!konfig.nurBestaetigt || !!confQ.isSuccess);
  return useMemo(() => (bereit ? pforteGeteilt([JSON.stringify({ ...konfig, bisTag: null, bisJetzt: null }), statusMap], () => lohnPforte(konfig, statusMap)) : null), [bereit, konfig, statusMap]);
}

/** Hors React (lecteurs asynchrones, p. ex. dokumentation/repository.js LESER.statistik) :
 *  lit les magasins que l'App compose (App.jsx `befundKarte`) et la Konfig de la paie, rend
 *  `{ befund, lohnZaehlt }` pour `buildGeld`. Une lecture qui échoue → `null` pour cette pièce
 *  (l'ancien calcul), jamais une porte fermée. `lesen(key, def)` = sGet. */
export async function lohnQuellenLesen(lesen, data, { heute = undefined } = {}) {
  const [{ befundKarte }, { ZEITBEFUND_KEY }, { lohnRepository }, { statusMapAlle }, { schluesselKarteNormalisieren }] = await Promise.all([
    import("../zeitbefund/leser.js"), import("../zeitbefund/logic.js"), import("../lohn/repository.js"), import("../lohn/logic.js"), import("../../lib/format.js")]);
  const sicher = async (k, d) => { try { const v = await lesen(k, d); return v == null ? d : v; } catch { return undefined; } };
  const [ist, anwesen, durchfuehrung, antraege, conf, conf2, zeitbefunde] = await Promise.all([
    sicher("state:ist", {}), sicher("state:anwesen", {}), sicher("state:durchfuehrung", {}), sicher("state:antraege", []),
    sicher("state:conf", {}), sicher("state:conf2", {}), sicher(ZEITBEFUND_KEY, {})]);
  let befund = null;
  if (ist !== undefined && anwesen !== undefined && durchfuehrung !== undefined && antraege !== undefined && conf2 !== undefined && zeitbefunde !== undefined) {
    befund = befundKarte({ anwesen, ist, durchfuehrung: schluesselKarteNormalisieren(durchfuehrung), antraege, conf: conf2, zusatz: zeitbefunde });
  }
  let lohnZaehlt = null;
  try {
    const konfig = lohnMonatKonfig(await lohnRepository.konfig(), heute);
    if (!konfig.nurBestaetigt) lohnZaehlt = lohnPforte(konfig, null);
    else if (conf !== undefined && conf2 !== undefined) lohnZaehlt = lohnPforte(konfig, statusMapMitAbrechnung(statusMapMitIst(statusMapAlle(data, conf || {}, conf2 || {}), ist), zeitbefunde, data));   // 17.11 : unter lohn:ist_gilt_bestaetigt_1117
  } catch { lohnZaehlt = null; }
  return { befund, lohnZaehlt };
}
