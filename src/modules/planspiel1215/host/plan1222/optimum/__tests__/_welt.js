// Banc OPTIMUM : un petit monde INVENTÉ à la forme de la V2 (gesamtPruefen). Aucune personne réelle.
import { schichtSegment, berlinMinuten } from "../../../../../v2/kern/zeit.js";
export const MO = "2026-12-21";
export const min = (iso, uhr) => berlinMinuten(iso, uhr);
const JAHR = { von: berlinMinuten("2026-01-01", "00:00"), bis: berlinMinuten("2028-01-01", "00:00") };
export const person = (id, funktionen, extra = {}) => ({ typ: "person", id, verfuegbar: [], eigenschaften: {
  funktionen: Object.fromEntries(funktionen.map((f) => [f, { gueltig: [JAHR] }])), sperren: [], nein: [], unsicher: [], ...extra } });
export const schicht = (id, iso, von, bis, posten, extra = {}) => ({ engagementId: id, baustelle: extra.baustelle || `Bau ${id}`, segment: schichtSegment(iso, von, bis),
  posten: Object.entries(posten).map(([funktion, anzahl]) => ({ funktion, anzahl })), ...extra });
export const auto = (id, extra = {}) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sperre: null, sitze: 5, ...extra } });
export function welt(schichten, personen, plan, extra = {}) {
  return { engagements: schichten, personal: { ressourcen: personen, quellen: { Wochenplan: "gelesen" }, regeln: { ruheMinuten: 660 },
    zuteilungen: Object.entries(plan).flatMap(([eid, l]) => l.map(([ressourceId, rolle, zweitfunktion]) => ({ ressourceId, engagementId: eid, rolle, segment: schichten.find((s) => s.engagementId === eid).segment, ...(zweitfunktion ? { zweitfunktion } : {}) }))) },
    fahrzeug: null, betten: null, material: null, ...extra };
}
export const zugeordnet = (fahrzeugId, personId, s) => ({ ressourceId: fahrzeugId, engagementId: `z:${fahrzeugId}:${personId}`, personId, segment: s || { von: 0, bis: 9e12 }, rolle: "zuordnung" });
export const wegliste = (o) => Object.entries(o).flatMap(([baustelle, l]) => Object.entries(l).map(([personId, minuten]) => ({ personId, baustelle, minuten, quelle: "Banc" })));
/** Un hasard reproductible (mulberry32). */
export const zufall = (samen) => { let a = samen >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
