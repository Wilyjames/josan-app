// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LE JEU FICTIF des bancs
//  offenbach-tracker-1204-*. Un projet À LA FORME des 4 projets Offenbach posés en prod le 04.12 (outil M3
//  scripts/daten/offenbach-projekte-anlegen.mjs : kunde, pnr, zeitraum, ln_modus « infrago_buero », vertrag,
//  UN Los de 17 positions, abrufe vides), mais TOUT EST INVENTÉ : noms, numéros, prix, quantités, dates, factures.
//  Seule la STRUCTURE du LV est reprise (les 17 OZ et leurs Kurztexte, docs/NACHTRAG-TRACKER-SPEC.md §2.2).
//  Aucun nom de personne, aucune donnée de paie, aucune valeur du classeur du propriétaire.
// ============================================================

/** Les 17 positions : [OZ, unité, Kurztext, prix inventé, Menge LV inventée]. Σ LV netto = 108 983,50 €. */
export const LV17 = Object.freeze([
  ["01.01.0010", "h", "Einsatz Sicherungsaufsicht", 31, 1000],                          //  31 000,00
  ["01.01.0020", "ZSS", "Zulage Sicherungsaufsicht, Nebenkosten", 12, 100],            //   1 200,00
  ["01.01.0030", "h", "Zulage Sicherungsaufsicht, Nachtarbeit", 3.1, 400],             //   1 240,00
  ["01.01.0040", "h", "Zulage Sicherungsaufsicht, Sonntag", 7.45, 120],                //     894,00
  ["01.01.0050", "h", "Zulage Sicherungsaufsicht, gesetzlicher Feiertag", 31, 62.5],   //   1 937,50
  ["01.02.0010", "h", "Einsatz Sicherungspersonal", 28, 2000],                         //  56 000,00
  ["01.02.0020", "ZSS", "Zulage Sicherungspersonal, Nebenkosten", 12, 200],            //   2 400,00
  ["01.02.0030", "h", "Zulage Sicherungspersonal, Nachtarbeit", 3.1, 800],             //   2 480,00
  ["01.02.0040", "h", "Zulage Sicherungspersonal, Sonntag", 7.45, 240],                //   1 788,00
  ["01.02.0050", "h", "Zulage Sicherungspersonal, Feiertag", 28, 125.5],               //   3 514,00
  ["03.01.0010", "St", "Schutzhaltsignal (Sh2), auf- und abbauen", 9, 40],             //     360,00
  ["03.01.0020", "d", "Schutzhaltsignal (Sh 2), vorhalten und betreiben", 1.5, 300],   //     450,00
  ["03.01.0030", "St", "Schutzhaltsignal (Sh 2), umsetzen", 2, 60],                    //     120,00
  ["03.01.0040", "St", "Schutzhaltsignal (Sh 2), außer/in Betrieb setzen", 5, 40],     //     200,00
  ["03.02.0010", "ZSS", "Zulage Bahnerdungsberechtigter", 18, 150],                    //   2 700,00
  ["03.02.0020", "d", "Erdungsvorrichtung", 14, 150],                                  //   2 100,00
  ["03.02.0030", "d", "zusätzliches Erdungsseil einsetzen", 4, 150],                   //     600,00
]);
export const OZ = LV17.map((p) => p[0]);
export const LV_NETTO_CT = 10898350;          // 108 983,50 €
export const LV_BRUTTO_CT = 12969037;         // × 1,19 = 129 690,365 → 129 690,37 €
export const ZEITRAUM = Object.freeze({ von: "2026-12-01", bis: "2027-12-31" });
export const BESTELL_NR = "0099/TST/00000010";
export const VERTRAG = Object.freeze({ auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00001", massnahme: "Maßnahme Nordkai (erfunden)" });

const positionen = () => LV17.map(([nr, einheit, text, preis, mengeLV]) => ({ nr, kurztext: `[${einheit}] ${text}`, einheit, preis, mengeLV, mengeNT: 0 }));

/** Un projet « Büro » inventé, à la forme d'un projet Offenbach de la prod (un Los, 17 positions, aucun LN). */
export function bueroProjekt(suffix = "010", extra = {}) {
  const pnr = `E990000${suffix}`;
  return {
    id: `erfunden-${pnr.toLowerCase()}`, titel: `BS ERF Nordkai ${suffix} (erfunden)`, kunde: "Kunde Erfunden", pnr, shareId: "", sap: "", anrs: [],
    zeitraum: { ...ZEITRAUM }, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, sollMaterial: [], sollPersonal: "", anforderungen: "",
    angelegt: "2026-12-04T11:00:00.000Z", von_wem: null,
    ln_modus: "infrago_buero", ln_buchstabe: "X",
    vertrag: { ...VERTRAG },
    lose: [{ id: `los_${pnr}`, projektNr: pnr, titel: `BS ERF Nordkai ${suffix} (erfunden)`, kurz: `Los ${suffix}`, zeitraum: { ...ZEITRAUM }, bestellNr: BESTELL_NR,
      positionen: positionen(), abrufe: [], rechnungsSchluessel: [] }],
    ...extra,
  };
}
export const LOS_ID = "los_E990000010";

const ln = (nr, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen) => ({ ln: nr, datum, rechnungNr, ...(rechnungBrutto != null ? { rechnungBrutto } : {}), ...(bezahltAm ? { bezahltAm } : {}), mengen });

/** Les LN libérés (numéros à la forme <Lettre>-<AAAA>-<NNNN>) tels que le bureau les saisit dans le Los. Tout est inventé.
 *  LN-Wert netto : ① 19 044,00 · ② 35 668,90 · ③ 8 700,00. Rechnung brutto = LN-Wert × 1,19 (au centime). */
export const LN = Object.freeze({
  // ① payé le 15.01.2027 — 200×31 + 20×12 + 80×3,1 + 400×28 + 40×12 + 160×3,1 + 10×9 + 60×1,5 = 19 044,00 €
  eins: () => ln("X-2026-0001", "2026-12-20", "RE-E-001", 22662.36, "2027-01-15",
    { "01.01.0010": 200, "01.01.0020": 20, "01.01.0030": 80, "01.02.0010": 400, "01.02.0020": 40, "01.02.0030": 160, "03.01.0010": 10, "03.01.0020": 60 }),
  // ② payé le 20.02.2027 — 300×31 + 72×7,45 + 62,5×31 + 700×28 + 180×7,45 + 100,5×28 + 70×2 = 35 668,90 €
  zwei: () => ln("X-2027-0001", "2027-01-31", "RE-E-002", 42445.99, "2027-02-20",
    { "01.01.0010": 300, "01.01.0040": 72, "01.01.0050": 62.5, "01.02.0010": 700, "01.02.0040": 180, "01.02.0050": 100.5, "03.01.0030": 70 }),
  // ③ facturé, pas payé — 100×31 + 200×28 = 8 700,00 €
  drei: () => ln("X-2027-0002", "2027-02-28", "RE-E-003", 10353, null, { "01.01.0010": 100, "01.02.0010": 200 }),
  // ④ sans facture
  vier: () => ln("X-2027-0003", "2027-03-07", "", null, null, { "01.01.0010": 50 }),
});
export const alleLn = () => [LN.eins(), LN.zwei(), LN.drei(), LN.vier()];
/** Le projet avec ses quatre LN saisis. */
export const bueroProjektMitLn = (extra = {}) => { const p = bueroProjekt("010", extra); p.lose[0].abrufe = alleLn(); return p; };
export const HEUTE = "2027-03-15";
export const leereDaten = () => ({ reg: [], zuordnung: {}, nachtraege: [] });
