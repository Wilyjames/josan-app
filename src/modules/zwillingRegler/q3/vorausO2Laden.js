// ============================================================
//  Z1 · Q3 (13.12.2026) — O2 : les fabriques du Vorausblick, complétées sous la clé zwilling:q3_konzept_1213.
//  Les juges (wochePruefen, wochenPrognose) et les lectures de la Wochenprognose Kraftstoff (distances, parc, logements,
//  Weg-Toleranz) — les MÊMES dépôts que le Kraftstoff-Manager. Une lecture tombée : `basis` null → « nicht gemessen ».
//  AUS : rien n'est chargé (la fabrique d'hier, telle quelle).
// ============================================================
import { q3An } from "./schalter.js"; import { prognoseKlarAn, kraftstoffAnnahmen } from "../../../lib/hotfixPrognoseKlar1216.js";   // FIX-CHIFFRES 16.12 G21

export async function vorausO2Laden() {
  const [{ wochePruefen }, { wochenPrognose }] = await Promise.all([
    import("../../einsatzsteuerung/wochePruefen.js"), import("../../kraftstoff/wochenPrognose.js")]);
  let basis = null;
  try {
    const [{ distanzRepository }, { kraftstoffRepository }, { unterkunftRepository }, { wegToleranzWert }] = await Promise.all([
      import("../../einsatzsteuerung/repository.js"), import("../../kraftstoff/repository.js"), import("../../unterkunft/repository.js"),
      import("../../kraftstoff/wegToleranz.js")]);
    const [matrix, fahrzeuge, regeln, uk] = await Promise.all([distanzRepository.lesen(), kraftstoffRepository.fahrzeuge(),
      kraftstoffRepository.verbrauchRegeln(), unterkunftRepository.liste().catch(() => null)]);   // logement illisible : départ du domicile (règle de planFahrten)
    basis = { matrix: matrix || {}, fahrzeuge: Array.isArray(fahrzeuge) ? fahrzeuge : [], unterkuenfte: Array.isArray(uk) ? uk : null,
      wegToleranzProzent: regeln ? wegToleranzWert(regeln) : 0, ...(prognoseKlarAn() ? { annahmen: kraftstoffAnnahmen({ matrix, regeln, uk }) } : {}) };   // G21 : les hypothèses dites (AUS : rien)
  } catch { basis = null; }
  return { pruefen: wochePruefen, prognose: wochenPrognose, basis };
}

/** Enveloppe une fabrique du Vorausblick : AN, elle reçoit `o2` ; AUS, elle est rendue telle quelle. */
export function mitO2(fabrik) {
  return async () => {
    const f = await fabrik();
    if (!q3An()) return f;
    let o2 = null;
    try { o2 = await vorausO2Laden(); } catch { o2 = null; }
    return { ...f, o2 };
  };
}
