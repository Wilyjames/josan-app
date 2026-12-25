// ============================================================
//  14.11.2026 · P1 P54 (a) (train 42, couloir LM) — LE BANDEAU « Lohn ≈ » DU WOCHENPLAN ESTIME L'ÜZ COMME LA PAIE.
//  Audit Lohn, « encore ouvert » (coord/audit-lohn, AUDIT-lohn.md) : le bandeau du Wochenplan estimait l'ÜZ
//  Schicht par Schicht ; la paie, sous `lohn:uez_je_tag` (lib/lohnMineurs.js, m6), la compte PAR JOUR CIVIL
//  (06–12 + 13–19 le même jour = 12 h nettes → 4 h d'ÜZ, pas 0). La Statistik suit déjà la paie (lib/geld.js l.546).
//  Ici, la même règle, la même clé : AUS (la paie par Schicht) = l'estimation d'avant, à l'octet ;
//  AN = chaque Einsatz porte `uezVorlaufMin` (mitUezTagesVorlauf), comme dans nachweis.js et lohn/logic.js.
//  Pas de clé neuve : un comportement (l'ÜZ par jour) = une clé, celle de la paie.
// ============================================================
import { lohnVoll, statusWirkung, mitUezTagesVorlauf } from "./lohn.js";
import { lohnMineurAn, LOHN_MINEURS } from "./lohnMineurs.js"; import { mitNamenAusStamm } from "./namenAusPlan1225.js";

/** L'estimation « Lohn ≈ » d'une semaine : Σ lohnVoll(…, { schaetzung: true }).total.
 *  `datumVon(x)` = le jour de l'Einsatz, `istVon(x)` = son relevé Ist (ou undefined). */
export function wochenLohnSchaetzung(sd, einsaetze, datumVon, istVon) {
  const roh = einsaetze || [], liste = mitNamenAusStamm(roh, sd);   // Z2, 25.12.2026 : ein im Plan anders geschriebener Name zählt auch hier mit ; Tag und Ist werden am Einsatz des Plans gefragt.
  if (!lohnMineurAn(LOHN_MINEURS.UEZ_JE_TAG))
    return liste.reduce((s, x, i) => s + lohnVoll(sd, { ...x, wirk: statusWirkung(x.status) }, datumVon(roh[i]), istVon(roh[i]), { schaetzung: true }).total, 0);
  const datiert = liste.map((x, i) => ({ ...x, date: datumVon(roh[i]) }));
  const vorlauf = mitUezTagesVorlauf(datiert);
  return liste.reduce((s, x, i) => {
    const v = vorlauf[i] && vorlauf[i].uezVorlaufMin;
    const e = v != null ? { ...x, wirk: statusWirkung(x.status), uezVorlaufMin: v } : { ...x, wirk: statusWirkung(x.status) };
    return s + lohnVoll(sd, e, datumVon(roh[i]), istVon(roh[i]), { schaetzung: true }).total;
  }, 0);
}
