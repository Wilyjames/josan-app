// ============================================================
//  K3-F2-STATISTIK (29.10.2026, #20 6492896022) — die Werte der Welle F2
//  Statistik/Projekte (7) und QM (4) für die Bänke : je Domäne eine Folge
//  anlegen → ändern/entfernen → leeren, in der Form, die die Anwendung
//  schreibt :
//    statistik                  modules/statistik/repository.js (LEER : zuordnungen {}, eigeneKosten [], papierkorb [], einstellungen {})
//    statistik_befunde          modules/statistik/befunde.js ({ befunde: [] })
//    statistik_entscheidungen   modules/statistik/entscheidungen.js ({ entscheidungen: [] })
//    statistik_wirtschaftregeln lib/demoWeltRest.js (ein Einstellungsobjekt)
//    projekte, nachtraege       modules/projekte/repository.js (nackte Listen, `id`)
//    kundenkataloge             modules/projekte/repository.js katalogSetzen ({ [k]: eintrag })
//    nichtkonformitaeten        lib/audit/nichtkonformitaeten.js (nackte Liste, `id`)
//    qm_freigaben               modules/projekte/qmFreigabe.js ({ [id]: freigabe })
//    auditmappen                data/repositories/auditMappe.js (nackte Liste, `id` AM-…)
//    nachfassen                 modules/audit/nachfassenRepository.js ({ eintraege: { [nachfassId]: … } })
//  Mit dem, was die Zusammensetzung prüft : Reihenfolge gegen die IDs,
//  Umlaute, null, Nachkommastellen, Felder außerhalb der Spezifikation.
// ============================================================
export const F2_STATISTIK = ["statistik", "statistik_befunde", "statistik_entscheidungen", "statistik_wirtschaftregeln",
  "projekte", "nachtraege", "kundenkataloge"];
export const F2_QM = ["nichtkonformitaeten", "qm_freigaben", "auditmappen", "nachfassen"];
export const F2_DOMAENEN = [...F2_STATISTIK, ...F2_QM];

const projekt = (id, name, extra = {}) => ({ id, name, kunde: "InfraGO", anummern: ["A-100"], baustellen: ["Baustelle Süd"],
  preise: [{ funktion: "SAKRA", satz: 48.5 }], sollStunden: 120.25, status: "aktiv", ...extra });
const nachtrag = (id, nr, extra = {}) => ({ id, projektId: "p-1", nr, typ: "material", betreff: "2 × Funkgerät zusätzlich",
  menge: 2, einheit: "Stk", betrag: 180.5, begruendung: null, status: "erfasst", verlauf: [{ am: "2026-10-28T09:00:00.000Z", wer: "Projektmanager", was: "erfasst" }], ...extra });
const nk = (id, extra = {}) => ({ id, herkunft: "kontrolle", titel: "Absperrung unvollständig – Gleis 2", baustelle: "Baustelle Süd",
  status: "offen", massnahmen: [{ id: id + "-m1", titel: "Nachschulung", ziel: null }], erfasstAm: "2026-10-27T08:00:00.000Z", ...extra });
const mappe = (id, extra = {}) => ({ id, titel: "Audit Q4 – Nord", erstellt: { wer: "QM", am: "2026-10-26T10:00:00.000Z" },
  umfang: { von: "2026-10-01", bis: "2026-10-31", kunde: null, stichprobe: 3, graine: 42, baustellen: ["B-1", "B-2"] },
  konstate: [], gleissicherung: {}, version: 1, versionen: [{ v: 1, wer: "QM", geste: "angelegt" }], ...extra });

export const F2_WERTE = {
  statistik: [
    { key: "state:statistik", wert: {
      zuordnungen: { "k-2": { baustelle: "Baustelle Süd", anteil: 0.5 }, "k-1": { baustelle: "Nord", anteil: 1 } },
      eigeneKosten: [{ id: "ek-3", betrag: 12.75, kategorie: "Büro", datum: "2026-10-03" }, { id: "ek-1", betrag: 1200, kategorie: "Miete", datum: "2026-10-01", notiz: null }],
      papierkorb: [{ id: "ek-9", betrag: 3.5, geloescht: true, deletedAt: "2026-10-20T12:00:00.000Z" }],
      einstellungen: { kostenmodell: { stunde: 31.4, gemein: "prozent" } }, _feld: { ausserhalb: true } } },
    { key: "state:statistik", wert: {
      zuordnungen: { "k-1": { baustelle: "Nord", anteil: 0.25 } },
      eigeneKosten: [{ id: "ek-1", betrag: 1250, kategorie: "Miete", datum: "2026-10-01", notiz: "Erhöhung" }],
      papierkorb: [], einstellungen: { kostenmodell: {} }, _feld: { ausserhalb: true } } },
    { key: "state:statistik", wert: { zuordnungen: {}, eigeneKosten: [], papierkorb: [], einstellungen: { kostenmodell: {} } } },
  ],
  statistik_befunde: [
    { key: "state:statistik_befunde", wert: { befunde: [
      { id: "bef-2", status: "offen", betrag: 99.99, monat: "2026-10", text: "Überstunden ungeklärt", aufgabe: null },
      { id: "bef-1", status: "in_arbeit", betrag: 1500, monat: "2026-09", text: "Kraftstoff über Plan" }] } },
    { key: "state:statistik_befunde", wert: { befunde: [{ id: "bef-1", status: "abgeschlossen", betrag: 1500, monat: "2026-09", text: "Kraftstoff über Plan", abschluss: { am: "2026-10-29" } }] } },
    { key: "state:statistik_befunde", wert: { befunde: [] } },
  ],
  statistik_entscheidungen: [
    { key: "state:statistik_entscheidungen", wert: { entscheidungen: [
      { id: "ent-2", bereich: "kraftstoff", status: "Vorgeschlagen", titel: "Tankkarte bündeln", wirkung: null },
      { id: "ent-1", bereich: "unterkunft", status: "Entschieden", titel: "Pension Süd kündigen", wirkung: { soll: 420.5 } }] } },
    { key: "state:statistik_entscheidungen", wert: { entscheidungen: [{ id: "ent-1", bereich: "unterkunft", status: "Umgesetzt", titel: "Pension Süd kündigen", wirkung: { soll: 420.5, ist: 380.25 } }] } },
    { key: "state:statistik_entscheidungen", wert: { entscheidungen: [] } },
  ],
  statistik_wirtschaftregeln: [
    { key: "state:statistik_wirtschaftregeln", wert: { margeGruen: 12, margeOrange: 5, qualitaetMin: 70, verwaltungMethode: "prozent_erloes", verwaltungWert: 2.5, prognoseHorizontTage: 30 } },
    { key: "state:statistik_wirtschaftregeln", wert: { margeGruen: 15, margeOrange: 7.5, qualitaetMin: null, verwaltungMethode: "fest", verwaltungWert: 0, prognoseHorizontTage: 14 } },
    { key: "state:statistik_wirtschaftregeln", wert: {} },
  ],
  projekte: [
    { key: "state:projekte", wert: [projekt("p-3", "Gleiserneuerung Süd"), projekt("p-1", "Brücke Nord", { status: "geplant", sollStunden: null })] },
    { key: "state:projekte", wert: [projekt("p-1", "Brücke Nord – Bauabschnitt 2", { status: "aktiv" }), projekt("p-4", "Weiche Ost")] },
    { key: "state:projekte", wert: [] },
  ],
  nachtraege: [
    { key: "state:nachtraege", wert: [nachtrag("n-2", "N-002"), nachtrag("n-1", "N-001", { typ: "stunden", menge: 7.5, einheit: "h" })] },
    { key: "state:nachtraege", wert: [nachtrag("n-1", "N-001", { status: "freigegeben", betrag: 175.25 })] },
    { key: "state:nachtraege", wert: [] },
  ],
  kundenkataloge: [
    { key: "state:kundenkataloge", wert: { "InfraGo|150": { kunde: "InfraGo", funktion: "150", satz: 52, von: "Projektmanager" }, "InfraGo|100": { kunde: "InfraGo", funktion: "100", satz: 48.5, von: null } } },
    { key: "state:kundenkataloge", wert: { "InfraGo|100": { kunde: "InfraGo", funktion: "100", satz: 49.75, von: "Projektmanager" }, "DB Netz|300": { kunde: "DB Netz", funktion: "300", satz: 61 } } },
    { key: "state:kundenkataloge", wert: {} },
  ],
  nichtkonformitaeten: [
    { key: "state:nichtkonformitaeten", wert: [nk("nk-3"), nk("nk-1", { herkunft: "reklamation", baustelle: null })] },
    { key: "state:nichtkonformitaeten", wert: [nk("nk-1", { status: "wirksam", massnahmen: [] }), nk("nk-4", { herkunft: "meldung", titel: "Schutzausrüstung fehlte (Größe XL)" })] },
    { key: "state:nichtkonformitaeten", wert: [] },
  ],
  qm_freigaben: [
    { key: "state:qm_freigaben", wert: { "qf-2": { status: "freigegeben", wer: "QM", am: "2026-10-28T10:00:00.000Z", bogen: "B-7" }, "qf-1": { status: "offen", wer: null, am: null } } },
    { key: "state:qm_freigaben", wert: { "qf-1": { status: "zurückgewiesen", wer: "Teamleiter", am: "2026-10-29T07:30:00.000Z", grund: "Foto fehlt" } } },
    { key: "state:qm_freigaben", wert: {} },
  ],
  auditmappen: [
    { key: "state:auditmappen", wert: [mappe("AM-20261027-0002"), mappe("AM-20261026-0001", { titel: "Audit Süd – Stichprobe", zurueckgezogen: null })] },
    { key: "state:auditmappen", wert: [mappe("AM-20261026-0001", { version: 2, versionen: [{ v: 1 }, { v: 2, wer: "QM", geste: "konstat" }], konstate: [{ baustelle: "B-1", text: "Sicherungsplan ok", am: "2026-10-29" }] })] },
    { key: "state:auditmappen", wert: [] },
  ],
  nachfassen: [
    { key: "state:nachfassen", wert: { eintraege: { "nf-b": { wer: "QM", am: "2026-10-28T09:00:00.000Z", letzterRegard: "Rückfrage gestellt" }, "nf-a": { wer: "QM", am: "2026-10-27T15:00:00.000Z", letzterRegard: null } } } },
    { key: "state:nachfassen", wert: { eintraege: { "nf-a": { wer: "Qualitätsmanagement", am: "2026-10-29T08:00:00.000Z", letzterRegard: "erledigt" } } } },
    { key: "state:nachfassen", wert: { eintraege: {} } },
  ],
};
