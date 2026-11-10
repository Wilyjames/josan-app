// ============================================================
//  LOT K (11.11.2026) — LE MONDE DU BANC A0 (paie-kette-ein-monat-alle-flaechen),
//  écrit une fois pour les bancs du lot K, et sa variante « octobre rouvert ».
//
//  MONDE INVENTÉ ET ANONYME (les mêmes personnes et Schichten que A0) :
//   · « P-K-VZ »  Vollzeit 168 h, 15,00 €/h ; « P-K-TZ » Teilzeit 80 h, 14,00 €/h
//     (88 h en octobre, 40 h en novembre, correction AZK −3 h) ; « P-K-BUERO ».
//  VARIANTE « ROUVERT » : octobre a été clos puis rouvert ; sa photo dit ce qui a
//  été PAYÉ (`bereitsAusgezahlt`). Le recalcul d'octobre donne 1 120,00 € pour
//  P-K-TZ ; payé 1 000,00 € → +120,00 € d'Ausgleich en NOVEMBRE (630,00 → 750,00 €) ;
//  payé 1 200,00 € → −80,00 € (630,00 → 550,00 €).
// ============================================================
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd } from "../../../lib/lohn.js";
import { lohnMonatRechner } from "../lohnMonatRezept.js";

export const VZ = { id: "p-k-vz", name: "P-K-VZ", vertrag: "vollzeit_168" };
export const TZ = { id: "p-k-tz", name: "P-K-TZ", vertrag: "teilzeit_80" };
export const BU = { id: "p-k-bu", name: "P-K-BUERO", vertrag: "vollzeit_168", einsatzbereich: "buero", eintritt: "2026-10-16" };
export const SD = normSd({ mitarbeiter: [VZ, TZ, BU], loehne: { [VZ.id]: { std: 15 }, [TZ.id]: { std: 14 }, [BU.id]: { std: 20 } }, funktionsZusaetze: {},
  zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15"] }, vertragStunden: {} });
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
export const schicht = (ma, iso, von = "07:00", bis = "15:30", baustelle = "BV-K1") => ({ id: "lk-" + (++lauf), name: ma.name, funktion: "100 SI", ...lundi(iso), date: iso, von, bis, uhrzeit: `${von}-${bis}`,
  net: netMinutes(von, bis, iso), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle });
export const E = [
  schicht(VZ, "2026-09-30", "22:00", "06:00"),
  schicht(VZ, "2026-10-01"),
  schicht(VZ, "2026-10-04", "20:00", "05:45", "BV-K2"),
  schicht(VZ, "2026-10-15", "06:00", "16:00"),
  schicht(VZ, "2026-10-31", "22:00", "06:00", "BV-K2"),
  ...["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16"].map((t) => schicht(TZ, `2026-10-${t}`)),
  ...["02", "03", "04", "05", "06"].map((t) => schicht(TZ, `2026-11-${t}`)),
];
export const ANTRAEGE = [
  { id: "k-u1", typ: "urlaub", status: "genehmigt", name: VZ.name, von: "2026-10-19", bis: "2026-10-21" },
  { id: "k-k1", typ: "krank", status: "genehmigt", name: VZ.name, von: "2026-10-12", bis: "2026-10-13" },
];
export const AZK_KORREKTUR = [{ id: "k-azk1", maId: TZ.id, name: TZ.name, bereich: "baustelle", monat: "2026-10", stunden: -3, grund: "Doppelt erfasste Stunden", akteur: "P-K Lohn", ts: "2026-10-28T10:00:00Z", zurueckgenommen: null }];
export const KONFIG = { nurBestaetigt: false };
export const MONATE = ["2026-09", "2026-10", "2026-11"];
export const lager = (abschluesse = {}) => ({ ist: {}, anwesen: {}, durchfuehrung: {}, antraege: ANTRAEGE, conf2: {}, zeitbefunde: null, verwaltung: {},
  azkEinstellungen: [], merk: {}, azkKorrekturen: AZK_KORREKTUR, abschluesse });
export const QUELLEN = { antraege: ANTRAEGE, verwaltung: {}, buero: [], merk: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR };

/** LA RÉFÉRENCE : le Lohn-Monat de la recette commune (`lohnMonatRechner`), pour un jeu d'Abschlüsse. */
export const referenz = (abschluesse = {}, einsaetze = E, sd = SD) => lohnMonatRechner({ einsaetze, sd, konfig: KONFIG, statusMap: null, lager: lager(abschluesse) });
export const zeile = (res, ma) => ((res && res.rows) || []).find((r) => r.name === ma.name) || null;
export const cents = (x) => Math.round((+x || 0) * 100);

/** Octobre clos puis rouvert : la photo dit `tzBezahlt` € payés à P-K-TZ ; P-K-VZ a été payé juste. */
export function oktoberWiederGeoeffnet(tzBezahlt) {
  const okt = referenz({})("2026-10");
  const vz = zeile(okt, VZ);
  return { "2026-10": { monat: "2026-10", status: "offen", wiedergeoeffnetAm: "2026-11-09T08:00:00Z",
    schnappschuss: { monat: "2026-10", bereitsAusgezahlt: { erstelltAm: "2026-11-03T09:00:00Z", brutto: Math.round((vz.brutto + tzBezahlt) * 100) / 100,
      jeMitarbeiter: [{ maId: VZ.id, name: VZ.name, brutto: vz.brutto, ausgleich: 0, azkEinbehalten: 0, azkEinbehaltenStunden: 0 },
        { maId: TZ.id, name: TZ.name, brutto: tzBezahlt, ausgleich: 0, azkEinbehalten: Math.max(0, +zeile(okt, TZ).azkAufbauEuro || 0), azkEinbehaltenStunden: Math.max(0, +zeile(okt, TZ).azkAufbauStunden || 0) }] } } } };
}

/** Un mois quelconque clos puis rouvert : `bezahlt` = { [ma.id]: € payés } ; les autres ont été payés juste. */
export function monatWiederGeoeffnet(monat, bezahlt = {}, leute = [VZ, TZ]) {
  const res = referenz({})(monat);
  const jeMitarbeiter = leute.map((ma) => ({ ma, A: zeile(res, ma) })).filter((x) => x.A).map(({ ma, A }) => ({ maId: ma.id, name: ma.name,
    brutto: bezahlt[ma.id] != null ? bezahlt[ma.id] : A.brutto, ausgleich: 0, azkEinbehalten: Math.max(0, +A.azkAufbauEuro || 0), azkEinbehaltenStunden: Math.max(0, +A.azkAufbauStunden || 0) }));
  return { [monat]: { monat, status: "offen", wiedergeoeffnetAm: "2026-11-09T08:00:00Z", schnappschuss: { monat,
    bereitsAusgezahlt: { erstelltAm: "2026-11-03T09:00:00Z", brutto: Math.round(jeMitarbeiter.reduce((s, j) => s + j.brutto, 0) * 100) / 100, jeMitarbeiter } } } };
}
