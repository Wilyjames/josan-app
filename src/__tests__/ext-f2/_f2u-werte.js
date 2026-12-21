// ============================================================
//  K3-F2-UNTERKUNFT (29.10.2026, #20 6492896022) — die Werte der Bänke
//  für Plan F2 Unterkunft (7) und Fahrgemeinschaft (6) : je Domäne eine
//  Folge anlegen → ändern/entfernen → leeren, in der Form, die die
//  Anwendung schreibt (modules/unterkunft/repository.js, elMarke.js,
//  modules/fahrgemeinschaft/repository.js), mit dem, was die
//  Zusammensetzung prüft : Reihenfolge gegen die IDs, Umlaute, null,
//  Nachkommastellen, Felder außerhalb der Spezifikation.
// ============================================================
export const F2U_UNTERKUNFT = ["unterkunft", "unterkunft_regeln", "unterkunft_entscheidung_regeln", "unterkunft_vertraege",
  "unterkunft_zahlungen", "unterkunft_zuordnungen", "unterkunft_elmarke"];
export const F2U_FAHRGEMEINSCHAFT = ["fahrgemeinschaft", "fahrgemeinschaft_papierkorb", "fahrgemeinschaft_probleme",
  "fahrgemeinschaft_regeln", "fahrgemeinschaft_vorschlaege", "fahrgemeinschaften"];
export const F2U_DOMAENEN = [...F2U_UNTERKUNFT, ...F2U_FAHRGEMEINSCHAFT];

const haus = (id, name, extra = {}) => ({ id, name, adresse: "Bahnhofstr. 12, 67346 Speyer", betten: 4, preisNacht: 32.5,
  baustelle: "Baustelle Süd", belegungen: [{ id: "ub-" + id, maId: "sverre-morgental", name: "Milan Älder", von: "2026-10-20", bis: "" }],
  zahlungen: [], notiz: null, ...extra });
const fahrt = (id, extra = {}) => ({ id, datum: "2026-10-30", baustelle: "Baustelle Süd", fahrer: { maId: "ma1", name: "Jürgen" },
  mitfahrer: [{ maId: "ma2", name: "B" }], km: 41.7, notiz: null, ...extra });
const fg = (id, extra = {}) => ({ id, name: "FG Süd – " + id, fahrer: { maId: "ma1", name: "Jürgen" }, mitglieder: ["ma1", "ma2"],
  baustelle: "Baustelle Süd", gueltigAb: "2026-10-26", status: "aktiv", ...extra });

export const F2U_WERTE = {
  unterkunft: [
    { key: "state:unterkunft", wert: { unterkuenfte: [haus("uk-3", "Pension Bahnblick"), haus("uk-1", "Monteurwohnung Rheinhafen", { betten: 6 }), haus("uk-2", "Zimmer Ölweg", { preisNacht: 28.75 })] } },
    { key: "state:unterkunft", wert: { unterkuenfte: [haus("uk-4", "Gästehaus Mühle"), haus("uk-1", "Monteurwohnung Rheinhafen", { betten: 5, baustelle: "" })] } },
    { key: "state:unterkunft", wert: { unterkuenfte: [] } },
  ],
  unterkunft_regeln: [
    { key: "state:unterkunft_regeln", wert: { bedarfAbStufe: "fern", warnAuslastung: 0.85, vertragWarnTage: 30 } },
    { key: "state:unterkunft_regeln", wert: { bedarfAbStufe: "mittel", warnAuslastung: 0.9, vertragWarnTage: 14, notiz: "geändert" } },
    { key: "state:unterkunft_regeln", wert: {} },
  ],
  unterkunft_entscheidung_regeln: [
    { key: "state:unterkunft_entscheidung_regeln", wert: { fahrzeitSchwelleMin: 60, kmPauschale: 0.3, plafondNacht: null } },
    { key: "state:unterkunft_entscheidung_regeln", wert: { fahrzeitSchwelleMin: 75, kmPauschale: 0.35, plafondNacht: 45.5 } },
    { key: "state:unterkunft_entscheidung_regeln", wert: {} },
  ],
  unterkunft_vertraege: [
    { key: "state:unterkunft_vertraege", wert: { vertraege: [
      { id: "uv-2", unterkunftId: "uk-1", von: "2026-10-01", bis: "2027-03-31", miete: 1350, status: "aktiv", vermieter: "Frau Weiß" },
      { id: "uv-1", unterkunftId: "uk-3", von: "2026-09-01", bis: null, miete: 980.5, status: "aktiv" }] } },
    { key: "state:unterkunft_vertraege", wert: { vertraege: [
      { id: "uv-2", unterkunftId: "uk-1", von: "2026-10-01", bis: "2026-12-31", miete: 1350, status: "beendet", vermieter: "Frau Weiß" },
      { id: "uv-1", unterkunftId: "uk-3", von: "2026-09-01", bis: null, miete: 980.5, status: "aktiv" }] } },
    { key: "state:unterkunft_vertraege", wert: { vertraege: [] } },
  ],
  unterkunft_zahlungen: [
    { key: "state:unterkunft_zahlungen", wert: { zahlungen: [
      { id: "uz-2", vertragId: "uv-2", monat: "2026-11", soll: 1350, ist: null, status: "offen" },
      { id: "uz-1", vertragId: "uv-2", monat: "2026-10", soll: 1350, ist: 1349.99, status: "teilbezahlt", notiz: "Überweisung" }] } },
    { key: "state:unterkunft_zahlungen", wert: { zahlungen: [
      { id: "uz-1", vertragId: "uv-2", monat: "2026-10", soll: 1350, ist: 1350, status: "bezahlt", notiz: "Überweisung" }] } },
    { key: "state:unterkunft_zahlungen", wert: { zahlungen: [] } },
  ],
  unterkunft_zuordnungen: [
    { key: "state:unterkunft_zuordnungen", wert: { zuordnungen: [
      { id: "uzo-2", baustelle: "Baustelle Süd", unterkunftId: "uk-1", von: "2026-10-26", bis: "2026-11-30", personen: 3, quelle: "einsatzplanung", notiz: "", beendet: false },
      { id: "uzo-1", baustelle: "Gleis Nord", unterkunftId: "uk-3", von: "2026-10-01", bis: null, anteilProzent: 50, quelle: "manuell", notiz: "Größere Gruppe", beendet: false }] } },
    { key: "state:unterkunft_zuordnungen", wert: { zuordnungen: [
      { id: "uzo-1", baustelle: "Gleis Nord", unterkunftId: "uk-3", von: "2026-10-01", bis: "2026-10-31", anteilProzent: 50, quelle: "manuell", notiz: "Größere Gruppe", beendet: true }] } },
    { key: "state:unterkunft_zuordnungen", wert: { zuordnungen: [] } },
  ],
  unterkunft_elmarke: [
    { key: "state:unterkunft:elmarke", wert: { marken: [
      { id: "elm:ma2:baustelle-sud", baustelle: "Baustelle Süd", mitarbeiterId: "ma2", mitarbeiterName: "B", gesetztVon: "Dispo", am: "2026-10-29T08:00:00.000Z" },
      { id: "elm:ma1:baustelle-sud", baustelle: "Baustelle Süd", mitarbeiterId: "ma1", mitarbeiterName: "Jürgen", gesetztVon: null, am: "2026-10-29T07:00:00.000Z" }] } },
    { key: "state:unterkunft:elmarke", wert: { marken: [
      { id: "elm:ma1:baustelle-sud", baustelle: "Baustelle Süd", mitarbeiterId: "ma1", mitarbeiterName: "Jürgen", gesetztVon: null, am: "2026-10-29T07:00:00.000Z" }] } },
    { key: "state:unterkunft:elmarke", wert: { marken: [] } },
  ],
  fahrgemeinschaft: [
    { key: "state:fahrgemeinschaft", wert: { fahrten: [fahrt("fa-2"), fahrt("fa-1", { km: 12.25 }), fahrt("fa-3", { mitfahrer: [] })] } },
    { key: "state:fahrgemeinschaft", wert: { fahrten: [fahrt("fa-1", { km: 13, notiz: "Umweg über Öhringen" }), fahrt("fa-4")] } },
    { key: "state:fahrgemeinschaft", wert: { fahrten: [] } },
  ],
  fahrgemeinschaft_papierkorb: [
    { key: "state:fahrgemeinschaft_papierkorb", wert: [
      { ...fahrt("fa-9"), geloescht: true, deletedAt: "2026-10-28T10:00:00.000Z", geloeschtVon: "Dispo", geloeschtGrund: "doppelt" },
      { ...fahrt("fa-8"), geloescht: true, deletedAt: "2026-10-27T10:00:00.000Z", geloeschtVon: null, geloeschtGrund: null }] },
    { key: "state:fahrgemeinschaft_papierkorb", wert: [
      { ...fahrt("fa-9"), geloescht: true, deletedAt: "2026-10-28T10:00:00.000Z", geloeschtVon: "Dispo", geloeschtGrund: "doppelt – Größe" }] },
    { key: "state:fahrgemeinschaft_papierkorb", wert: [] },
  ],
  fahrgemeinschaft_probleme: [
    { key: "state:fahrgemeinschaft_probleme", wert: { probleme: [
      { id: "fp-2", fgId: "fg-1", maId: "ma2", text: "Fahrer zu spät – Ärger", status: "offen", am: "2026-10-29T06:30:00.000Z" },
      { id: "fp-1", fgId: "fg-1", maId: "ma1", text: "Auto voll", status: "offen", am: "2026-10-28T06:30:00.000Z" }] } },
    { key: "state:fahrgemeinschaft_probleme", wert: { probleme: [
      { id: "fp-1", fgId: "fg-1", maId: "ma1", text: "Auto voll", status: "geklaert", am: "2026-10-28T06:30:00.000Z", geklaertAm: "2026-10-29T09:00:00.000Z" }] } },
    { key: "state:fahrgemeinschaft_probleme", wert: { probleme: [] } },
  ],
  fahrgemeinschaft_regeln: [
    { key: "state:fahrgemeinschaft_regeln", wert: { maxUmwegKm: 15, maxMitfahrer: 4, kmSatz: 0.2 } },
    { key: "state:fahrgemeinschaft_regeln", wert: { maxUmwegKm: 12.5, maxMitfahrer: 3, kmSatz: 0.25, hinweis: "Führerschein prüfen" } },
    { key: "state:fahrgemeinschaft_regeln", wert: {} },
  ],
  fahrgemeinschaft_vorschlaege: [
    { key: "state:fahrgemeinschaft_vorschlaege", wert: { vorschlaege: [
      { id: "fgv:2026-10-30:baustelle-sud:ma1", datum: "2026-10-30", baustelle: "Baustelle Süd", fahrer: { maId: "ma1", name: "Jürgen" }, mitfahrer: ["ma2"] },
      { id: "fgv:2026-10-29:baustelle-sud:x", datum: "2026-10-29", baustelle: "Baustelle Süd", fahrer: null, mitfahrer: [] }], stand: "2026-10-29T08:00:00.000Z" } },
    { key: "state:fahrgemeinschaft_vorschlaege", wert: { vorschlaege: [
      { id: "fgv:2026-10-30:baustelle-sud:ma1", datum: "2026-10-30", baustelle: "Baustelle Süd", fahrer: { maId: "ma1", name: "Jürgen" }, mitfahrer: ["ma2", "ma3"] }], stand: "2026-10-29T09:00:00.000Z" } },
    { key: "state:fahrgemeinschaft_vorschlaege", wert: { vorschlaege: [], stand: "2026-10-29T10:00:00.000Z" } },
  ],
  fahrgemeinschaften: [
    { key: "state:fahrgemeinschaften", wert: { fahrgemeinschaften: [fg("fg-2"), fg("fg-1", { mitglieder: ["ma1", "e-f2u"] }), fg("fg-3", { status: "pausiert", fahrer: null })] } },
    { key: "state:fahrgemeinschaften", wert: { fahrgemeinschaften: [fg("fg-1", { mitglieder: ["ma1", "e-f2u", "ma3"], status: "aktiv" })] } },
    { key: "state:fahrgemeinschaften", wert: { fahrgemeinschaften: [] } },
  ],
};
