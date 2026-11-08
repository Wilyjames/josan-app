// ============================================================
//  K3-F2-STATISTIK (29.10.2026, #36 6494162564) — die Werte der Welle F2
//  Lohn/Büro (10) für die Bänke : je Domäne eine Folge anlegen →
//  ändern/entfernen → leeren, in der Form, die die Anwendung schreibt :
//    lohn             Lohnabrechnungen, Liste { id, monat, maId, fname, fileId, ts } (lohn/meineAbrechnungen.js)
//    lohnexporte      { items: [{ id, schluessel, status, … }] } (dateien/lohnexport.js)
//    lohnfreigabe     { "<monat>|<maId>": … } (lohn/repository.js freigabeSchluessel)
//    lohnkonditionen  Liste mit `id` (lohn/repository.js)
//    lohnsonderfall   { "<name>|<tag>": { grund, akteur, ts } } (lohn/sonderfall.js)
//    nachweis         { "<maId>|<monat>": { azkVormonat, autor?, datum?, grund? } } (lohn/components/NachweisTab.jsx)
//    azkkorrektur     Liste mit `id` (lohn/azk.js)
//    buero            Liste mit `id` (lohn/buero.js BUERO_KEY)
//    bueroabschluss   { "YYYY-MM": { von, ts } } (lohn/buero.js)
//    buerokonfig      { maId: { modus, fixgehalt, stundenTag, … } } (lohn/buero.js)
//  Mit dem, was die Zusammensetzung prüft : Reihenfolge gegen die IDs,
//  Umlaute, null, Nachkommastellen, Felder außerhalb der Spezifikation.
// ============================================================
export const F2_LOHN = ["lohn", "lohnexporte", "lohnfreigabe", "lohnkonditionen", "lohnsonderfall", "nachweis",
  "azkkorrektur", "buero", "bueroabschluss", "buerokonfig"];

const abr = (id, maId, monat, extra = {}) => ({ id, maId, monat, fname: `Abrechnung ${monat} – Müller.pdf`, fileId: "f-" + id, ts: "2026-10-28T09:00:00.000Z", ...extra });
const exp = (id, extra = {}) => ({ id, schluessel: "2026-10|fwd", kanal: "fwd", monat: "2026-10", fileId: "fx-" + id, status: "aktuell",
  akteur: "Lohnbüro", rolle: "lohn", ts: "2026-10-28T10:00:00.000Z", ersetzt: null, ersetztAm: null, ersetztDurch: null, ...extra });
const kond = (id, maId, std, extra = {}) => ({ id, maId, std, gueltigAb: "2026-10-01", von: "Lohnbüro", ts: "2026-10-01T08:00:00.000Z", ...extra });
const azk = (id, maId, stunden, extra = {}) => ({ id, maId, monat: "2026-10", stunden, grund: "Übertrag korrigiert", akteur: "Lohnbüro", ts: "2026-10-28T11:00:00.000Z", ...extra });
const bz = (id, maId, datum, extra = {}) => ({ id, maId, datum, von: "08:00", bis: "16:30", stunden: 8.5, notiz: null, akteur: "Büro", ts: datum + "T17:00:00.000Z", ...extra });

export const F2_LOHN_WERTE = {
  lohn: [
    { key: "state:lohn", wert: [abr("la-3", "m2", "2026-09"), abr("la-1", "m1", "2026-09", { notiz: null })] },
    { key: "state:lohn", wert: [abr("la-1", "m1", "2026-09", { fname: "Abrechnung 2026-09 – Müller (korr.).pdf" }), abr("la-4", "m1", "2026-10")] },
    { key: "state:lohn", wert: [] },
  ],
  lohnexporte: [
    { key: "state:lohnexporte", wert: { items: [exp("lx-2"), exp("lx-1", { status: "archiviert", ersetztDurch: "lx-2" })], _feld: { ausserhalb: true } } },
    { key: "state:lohnexporte", wert: { items: [exp("lx-3", { ersetzt: "lx-2" })], _feld: { ausserhalb: true } } },
    { key: "state:lohnexporte", wert: { items: [] } },
  ],
  lohnfreigabe: [
    { key: "state:lohnfreigabe", wert: { "2026-10|m2": { status: "freigegeben", freigegebenVon: "Lohnbüro", freigabeTs: "2026-10-28T12:00:00.000Z" }, "2026-10|m1": { status: "zurückgenommen", grund: null } } },
    { key: "state:lohnfreigabe", wert: { "2026-10|m1": { status: "freigegeben", freigegebenVon: "Geschäftsführung", freigabeTs: "2026-10-29T08:00:00.000Z" } } },
    { key: "state:lohnfreigabe", wert: {} },
  ],
  lohnkonditionen: [
    { key: "state:lohnkonditionen", wert: [kond("k-2", "m2", 15.1234), kond("k-1", "m1", 14.5, { notiz: null })] },
    { key: "state:lohnkonditionen", wert: [kond("k-1", "m1", 14.75, { gueltigAb: "2026-11-01" })] },
    { key: "state:lohnkonditionen", wert: [] },
  ],
  lohnsonderfall: [
    { key: "state:lohnsonderfall", wert: { "Jürgen Weiß|2026-10-12": { grund: "Krank ohne AU", akteur: "Lohnbüro", ts: "2026-10-13T08:00:00.000Z" }, "Anna|2026-10-03": { grund: "Feiertag", akteur: null, ts: null } } },
    { key: "state:lohnsonderfall", wert: { "Anna|2026-10-03": { grund: "Feiertag (Brückentag)", akteur: "Lohnbüro", ts: "2026-10-29T08:00:00.000Z" } } },
    { key: "state:lohnsonderfall", wert: {} },
  ],
  nachweis: [
    { key: "state:nachweis", wert: { "m2|2026-10": { azkVormonat: 12.25 }, "m1|2026-10": { azkVormonat: -3.5, autor: "Lohnbüro", datum: "2026-10-28", grund: "Übertrag" } } },
    { key: "state:nachweis", wert: { "m1|2026-10": { azkVormonat: 0, autor: "Lohnbüro", datum: "2026-10-29", grund: null } } },
    { key: "state:nachweis", wert: {} },
  ],
  azkkorrektur: [
    { key: "state:azkkorrektur", wert: [azk("az-2", "m2", 1.75), azk("az-1", "m1", -2)] },
    { key: "state:azkkorrektur", wert: [azk("az-1", "m1", -2, { zurueckgenommen: { grund: "doppelt", akteur: "Lohnbüro", ts: "2026-10-29T09:00:00.000Z" } }), azk("az-3", "m1", 0.5)] },
    { key: "state:azkkorrektur", wert: [] },
  ],
  buero: [
    { key: "state:buero", wert: [bz("b-2", "m2", "2026-10-28"), bz("b-1", "m1", "2026-10-27", { notiz: "Überstunden – Inventur", stunden: 9.75 })] },
    { key: "state:buero", wert: [bz("b-1", "m1", "2026-10-27", { geprueft: { von: "Lohnbüro", ts: "2026-10-29T08:00:00.000Z" } })] },
    { key: "state:buero", wert: [] },
  ],
  bueroabschluss: [
    { key: "state:bueroabschluss", wert: { "2026-09": { von: "Lohnbüro", ts: "2026-10-02T08:00:00.000Z" }, "2026-08": { von: null, ts: "2026-09-01T08:00:00.000Z" } } },
    { key: "state:bueroabschluss", wert: { "2026-09": { von: "Geschäftsführung", ts: "2026-10-03T08:00:00.000Z" } } },
    { key: "state:bueroabschluss", wert: {} },
  ],
  buerokonfig: [
    { key: "state:buerokonfig", wert: { m2: { modus: "fix", fixgehalt: 2450.5, stundenTag: null, stundenWoche: 40, stundenMonat: 173.33, notiz: "Teilzeit ab Nov.", von: "Lohnbüro", ts: "2026-10-01T08:00:00.000Z" }, m1: { modus: "stunden", fixgehalt: null, stundenTag: 8 } } },
    { key: "state:buerokonfig", wert: { m1: { modus: "stunden", fixgehalt: null, stundenTag: 7.5, notiz: "Änderung" } } },
    { key: "state:buerokonfig", wert: {} },
  ],
};
