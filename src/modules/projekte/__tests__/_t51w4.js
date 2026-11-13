// T51 W4 — l'aide des bancs de l'Alarm-Zentrale. Données inventées. Pur : aucun stockage, aucun réseau.
// pos(nr, mengeLV) ; ln(nr, mengen, { datum, bezahltAm, validiert, unbezahlt }) → un Abruf + sa facture au registre.
// E2 DÉFINITIF (propriétaire, 12.11) : un LN ne compte qu'une fois PAYÉ. Par défaut, l'Abruf est payé à sa date
// (bezahltAm = datum) ; `unbezahlt: true` ou `validiert: false` le laissent sans date de paiement.
export const HEUTE = "2026-07-01";
export const pos = (nr, mengeLV = 100, kurztext = `[h] Position ${nr}`) => ({ nr, kurztext, einheit: "h", preis: 10, mengeLV, mengeNT: 0 });
export function bau({ positionen, lns = [], tracker = { beginn: "2026-01-01", ende: "2026-12-31" }, nachtraege = [], losId = "los_A", extra = {} }) {
  const reg = [], zuordnung = {};
  const abrufe = lns.map((l, i) => {
    const nr = l.rechnungNr === null ? "" : (l.rechnungNr || `R-${i + 1}`);
    if (nr) reg.push({ nr, anr: "M-1", netto: l.netto != null ? l.netto : 100, ...(l.brutto != null ? { brutto: l.brutto } : {}), von: l.datum || "2026-02-01" });
    if (nr && l.validiert !== false) zuordnung[`k${i}`] = { nr, bestaetigt: true };
    return { ln: `LN ${i + 1}`, rechnungNr: nr, datum: l.datum || "2026-02-01", mengen: l.mengen, ...(l.bezahltAm ? { bezahltAm: l.bezahltAm } : (l.unbezahlt || l.validiert === false || !nr) ? {} : { bezahltAm: l.datum || "2026-02-01" }) };
  });
  const projekt = { id: "pj1", titel: "Muster", tracker, ...extra,
    lose: [{ id: losId, projektNr: "M-1", titel: "Los Muster", zeitraum: { von: tracker.beginn, bis: tracker.ende }, positionen, abrufe, rechnungsSchluessel: [] }] };
  return { projekt, ctx: { reg, zuordnung, nachtraege, heute: HEUTE } };
}
export const zeile = (lz, nr) => lz.zeilen.find((z) => z.nr === nr);
