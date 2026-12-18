// GÉNÉRÉ par scripts/planspiel-1218/demo-bauen.py — ne pas éditer à la main.
// PLANSPIEL-2 · LOT 10 : données de DÉMO (inventées, KW 51/2026) de 11 intérieurs, recopiées des bancs des lecteurs,
// passées par les VRAIS lecteurs. Noms : règle bureau = vrais noms ; profil mitarbeiter = « Du » (selbst).
import { lesenInnenUnterkunft } from "../../unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "../../fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../../antraege.js";
import { lesenInnenBerichte } from "../../berichte.js";
import { lesenInnenProjekte } from "../../projekte.js";
import { lesenInnenQm } from "../../qm.js";
import { lesenInnenVerwaltung } from "../../verwaltung.js";
import { lesenInnenKommunikation } from "../../kommunikation.js";
import { lesenInnenMaterial } from "../../material.js";
import { lesenInnenFinanzen } from "../../finanzen.js";
import { PROFIL_INNEN } from "../../profil/index.js";
import { wocheKw51 } from "../../__tests__/_domaenen-hilfe.js";

const HEUTE = "2026-12-18";
const Q_UNTERKUNFT = {
  unterkuenfte: [{ id: "u1", name: "Haus Eiche", adresse: "Lindenweg 3, 34117 Kassel", kontakt: "0561 123", kostenMonat: 900, baustelle: "BS Nord", plaetze: 4, status: "Aktiv",
    zahlungen: [{ betrag: 900 }],
    belegungen: [
      { id: "b1", maId: "m1", name: "Anna Muster", von: "2026-12-01", bis: "" },
      { id: "b2", maId: "m2", name: "Bert Beispiel", von: "2026-12-10", bis: "2026-12-16" },
      { id: "b3", maId: "m3", name: "Cora C", von: "2026-12-22", bis: "2026-12-30" },
    ] }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Cora C" }],
  signale: [{ code: "unterkunft_fehlt", objektId: "baustelle:bs1" }],
};
const Q_FAHRGEMEINSCHAFT = {
  fahrgemeinschaften: [
    { id: "f1", datum: "2026-12-15", baustelle: "BS Nord", fahrer: { maId: "m1", name: "Anna Muster" }, mitfahrer: [{ maId: "m2", name: "Bert Beispiel" }],
      plaetze: 4, fahrzeugId: "fz1", status: "Bestätigt", treffpunkt: "Marktplatz Kassel", ablehnGrund: "geheim" },
    { id: "f2", datum: "2026-12-22", baustelle: "BS Nord", fahrer: { maId: "m2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m1" }], status: "Bestätigt" },
  ],
  vorschlaege: [{ id: "v1", datum: "2026-12-17", baustelle: "BS Nord", fahrer: { maId: "m2" }, mitfahrer: [{ maId: "m1" }] }],
  probleme: [{ id: "p1", fgId: "f1", typ: "fahrer_ausgefallen", status: "offen", text: "ist krank" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "fahrt_nach_planaenderung", objektId: "fahrgemeinschaft:f1" }],
};
const Q_ANTRAEGE = {
  antraege: [
    { id: "a1", mitarbeiterId: "m1", name: "Anna Muster", typ: "tausch", status: "kollege", zielMitarbeiterId: "m2", createdAt: "2026-12-15T08:00:00Z", grund: "Familienfeier" },
    { id: "a2", mitarbeiterId: "m2", name: "Bert Beispiel", typ: "vorschuss", status: "beantragt", betrag: 250, createdAt: "2026-12-16T08:00:00Z", grund: "Auto kaputt" },
    { id: "a3", mitarbeiterId: "m2", name: "Bert Beispiel", typ: "tausch", status: "genehmigt", createdAt: "2026-12-01T08:00:00Z", updatedAt: "2026-12-14T09:00:00Z" },
    { id: "a4", mitarbeiterId: "m1", typ: "tausch", status: "abgelehnt", createdAt: "2026-11-02T08:00:00Z", updatedAt: "2026-11-03T08:00:00Z" },
    { id: "a5", mitarbeiterId: "m1", typ: "urlaub", status: "beantragt", createdAt: "2026-12-16T08:00:00Z", grund: "Hochzeit" },
  ],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "tausch_offen", antragId: "a1" }, { code: "tausch_offen", antragId: "a2" }],
};
const Q_BERICHTE = {
  tbStand: { personen: [
    { profil_id: "p2", email: "carla@firma.de", soll: 20, erfasst: 18, offen: ["2026-12-15", "2026-12-02"], letzter_tag: "2026-12-17", letzte_erinnerung: "2026-12-16" },
    { profil_id: "p1", email: "david@firma.de", soll: 20, erfasst: 20, offen: [], letzter_tag: "2026-12-17" },
  ] },
  weeks: wocheKw51(),
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  signale: [{ code: "ln_abgelehnt", objektId: "ln:0-1" }, { code: "bericht_kritisch" }],
};
const Q_PROJEKTE = {
  projekte: [
    { id: "p1", titel: "Gleisbau Nord", kunde: "DB InfraGO", pnr: "P-1", anrs: ["A-100"], zeitraum: { von: "2026-10-01", bis: "2026-12-31" }, budget: 250000, preise: { SiPo: 41.5 } },
    { id: "p2", titel: "Brücke West", kunde: "Stadtwerke", anrs: ["A-200"], zeitraum: { von: "2027-03-01", bis: "2027-06-30" } },
    { id: "p3", titel: "Ohne A-Nummer", kunde: "X", anrs: [], zeitraum: { von: "2026-12-01" } },
  ],
  nachtraege: [
    { id: "n1", projektId: "p1", nr: "N-001", typ: "stunden", status: "eingereicht", betrag: 1234.5, betreff: "Mehrstunden wegen Regen" },
    { id: "n2", projektId: "p1", nr: "N-002", typ: "frei", status: "abgerechnet", updatedAt: "2026-11-02T10:00:00Z" },
  ],
  weeks: wocheKw51(),
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  signale: [{ code: "lv_alarm", objektId: "projekt:p1" }],
};
const Q_QM = {
  nichtkonformitaeten: [
    { id: "n1", herkunft: "kontrolle", titel: "Absperrung fehlt bei Anna", ziel: { art: "baustelle", id: "bs1" }, erfasstAm: "2026-12-02T10:00:00Z", status: "massnahmen",
      bewertung: { schwere: "hoch", text: "grob" }, massnahmen: [{ frist: "2026-12-10", verantwortlich: "Bert" }, { frist: "2026-12-30" }] },
    { id: "n2", herkunft: "schuldfrage", ziel: { art: "person", id: "m1" }, erfasstAm: "2026-12-15T10:00:00Z", status: "erfasst" },
    { id: "n3", herkunft: "audit", erfasstAm: "2026-11-01T10:00:00Z", status: "geschlossen" },
  ],
  auditmappen: [{ id: "a1", status: "offen", von: "2026-12-14", bis: "2026-12-18" }],
  schulungen: [{ id: "s1", mitarbeiterId: "m2", thema: "G25 Untersuchung", datum: "2025-12-01", ablaufAm: "2026-12-17" }, { id: "s2", mitarbeiterId: "m1", datum: "2026-06-01", ablaufAm: "2027-06-01" }],
  einweisungen: [{ id: "e1", maId: "m1", baustelle: "BS Nord", datum: "2026-12-16", erledigt: false }],
  unfaelle: [{ id: "u1", datum: "2026-12-15", baustelle: "BS Nord", status: "gemeldet", person: "m2", verletzung: "Schnitt Hand", beschreibung: "Messer" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }],
  signale: [{ code: "nk_frist_ueberschritten", objektId: "nk:n1" }],
};
const Q_VERWALTUNG = {
  verwaltung: {
    typen: [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t2", name: "Lohnsteuerbescheinigung" }, { id: "t3", name: "G25 Eignung", medizinisch: true },
      { id: "t4", name: "Erste-Hilfe-Nachweis" }, { id: "t5", name: "Arbeitsvertrag" }],
    dokumente: [
      { id: "d1", mitarbeiterId: "m1", typId: "t1", status: "geprueft", ausgestelltAm: "2020-01-01", ablaufAm: "2026-12-17", fname: "fs_anna.pdf", notiz: "Klasse B" },
      { id: "d2", mitarbeiterId: "m1", typId: "t2", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-16" },
      { id: "d3", mitarbeiterId: "m2", typId: "t3", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-16" },
      { id: "d4", mitarbeiterId: "m2", typId: "t4", status: "eingereicht", ausgestelltAm: "2026-12-16" },
      { id: "d5", mitarbeiterId: "m2", typId: "t5", ausgestelltAm: "2026-12-16" },
      { id: "d6", mitarbeiterId: "m2", typId: "t1", ausgestelltAm: "2019-01-01", ablaufAm: "2030-01-01" },
    ],
  },
  mitarbeiter: [{ id: "m1", name: "Anna Muster", eintritt: "2026-12-14" }, { id: "m2", name: "Bert Beispiel", austritt: "2026-12-31" }],
  signale: [{ code: "nachweis_laeuft_ab", objektId: "dokument:d1" }],
};
const Q_KOMMUNIKATION = {
  nachrichten: [
    { id: "x1", faden: "team", art: "text", ts: "2026-12-15T08:00:00Z", text: "Baustelle Nord morgen um 6", von: "anna@firma.de" },
    { id: "x2", faden: "team", art: "umfrage", ts: "2026-12-16T08:00:00Z", dringend: true, text: "Weihnachtsfeier?" },
    { id: "x3", faden: "anna@firma.de|bert@firma.de", art: "aufgabe", ts: "2026-12-01T08:00:00Z", text: "Rechnung prüfen", aufgabe: { erledigt: false } },
    { id: "x4", faden: "alle", art: "text", ts: "2026-11-01T08:00:00Z", text: "alt" },
  ],
  faeden: [{ id: "team", art: "team", name: "Ganzes Team" }],
  signale: [],
};
const matUebersicht = () => ({
  inventar: [
    { id: "art-1", name: "Warnbake", kategorie: "Sicherung", bestand: 3, mindest: 10, einheit: "Stk", preis: 1234.56 },
    { id: "art-2", name: "Funkgerät", kategorie: "Technik", bestand: 8, mindest: 2, preis: 987.65 },
  ],
  bewegungen: [
    { id: "b1", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 7, baustelle: "Kaiserslautern Hbf", empfaengerId: "ma-1", empfaenger: "Erika Muster", ts: "2026-12-15T06:00:00Z" },
    { id: "b2", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 8, baustelle: "Wörth", empfaengerId: "ma-2", empfaenger: "Max Probe", annahme: "teilweise", ts: "2026-12-14T06:00:00Z" },
    { id: "b3", artikelId: "art-2", typ: "rueckgabe", menge: 1, einheitNr: 8, ts: "2026-12-16T06:00:00Z" },
    { id: "b4", artikelId: "art-1", typ: "verlust", menge: 2, baustelle: "Wörth", empfaengerId: "ma-2", ts: "2026-12-16T08:00:00Z" },
    { id: "b5", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 9, annahme: "voll", storniert: true, ts: "2026-12-10T06:00:00Z" },
  ],
  rueckgaben: [{ id: "r1", artikelId: "art-2", baustelle: "Wörth", menge: 1, maId: "ma-3", maName: "Ola Test", status: "pruefung", createdAt: "2026-12-17T10:00:00Z" }],
  nichtErhalten: [{ id: "n1", artikelId: "art-1", baustelle: "Kaiserslautern Hbf", datum: "2026-12-17", menge: 4, person: "Erika Muster", gemeldetAm: "2026-12-17T07:00:00Z" },
    { id: "n2", artikelId: "art-1", zurueckgezogen: true }],
  verbrauch: [{ id: "v1", artikelId: "art-1", name: "Warnbake", menge: 2, einheit: "Stk", schicht: { baustelle: "Wörth", tag: "2026-12-16" }, ts: "2026-12-16T18:00:00Z" },
    { id: "v2", artikelId: "art-1", menge: 9, storniert: true }],
  audit: [{ wer: "GEHEIM-AUDIT" }],
});
const matVerwaltung = () => ({
  psaArtikel: [
    { id: "p1", name: "Warnweste", kategorie: "Kleidung", groesse: "L", bestand: 2, mindest: 5, einheit: "Stk", betrag: 12.34,
      ausgabeBuchungen: { a1: { menge: 1, abgebucht: 1 }, a2: { menge: 2, abgebucht: 2, zurueck: true } } },
    { id: "p2", name: "Warnweste", kategorie: "Kleidung", groesse: "XL", bestand: 7, mindest: 3 },
    { id: "p3", name: "Helm", kategorie: "PSA", groesse: "L", bestand: 4 },
  ],
  psaBestellungen: [{ id: "o1", artikelId: "p1", menge: 10, status: "bestellt", datum: "2026-12-16", lieferant: "Geheim GmbH", betrag: 99.99, notiz: "für Erika" },
    { id: "o2", artikelId: "p2", menge: 5, status: "geliefert", datum: "2026-12-01" }],
  psaAusgaben: [{ id: "a1", maId: "ma-1", maName: "Erika Muster", artikelId: "p1", groesse: "L" }],
});
const rechnreg = () => ({ stand: "2026-12-15T10:00:00Z", rows: [
  { nr: "RE-1", datum: "2026-11-02", faellig: "2026-12-02", anr: "A791627, A791628", netto: 1000, brutto: 1190, eingB: 0, offen: 1190, kunde: "DB Netz AG", baustelle: "Kaiserslautern Hbf" },
  { nr: "RE-2", datum: "2026-12-10", faellig: "2027-01-09", anr: "A1", netto: 500, brutto: 595, eingB: 0, offen: 595, kunde: "DB Netz AG", baustelle: "Wörth" },
  { nr: "RE-3", datum: "2026-10-01", netto: 200, brutto: 238, eingB: 238, offen: 0, kunde: "Stadt X" },
  { nr: "RE-4", datum: "2026-10-05", status: "Storniert", ersatzNr: "RE-5", netto: 300, brutto: 357, offen: 0 },
  { nr: "RE-6", datum: "2026-10-06", status: "Gutschrift", netto: -50, brutto: -59.5, offen: 0 },
  { nr: "RE-1", datum: "2026-11-02", netto: 999 },
  { nr: "RE-7", datum: "2026-12-01", netto: 10, lohn: 4444.44, stundenlohn: 33.33, vorschuss: 222.22 },
] });
const kette = (id, modell, schritte, lage) => ({ kette: { id, kontext: { folge: { modell, schritte } } }, lage });
const DOSSIERS = { ketten: [
  kette("k1", { id: "d1_app_woche_anlegen", name: "Woche anlegen" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "verwaltung" }],
    [{ nr: 1, titel: "Woche anlegen", stand: "offen", aufgabe: { deadline: "2026-12-17" } }, { nr: 2, titel: "Nachführen", stand: "spaeter" }]),
  kette("k2", { id: "x_ablauf", name: "Altes" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "chefin" }],
    [{ nr: 1, titel: "Erster", stand: "erledigt", aufgabe: { erledigtAm: "2026-12-15T09:00:00Z" } }, { nr: 2, titel: "Zweiter", stand: "offen", aufgabe: { deadline: "2026-12-30" } }]),
  kette("k3", { id: "personal_lohn_monat", name: "Monat" }, [{ nr: 1, profil: "lohn" }], [{ nr: 1, titel: "Prüfen", stand: "offen", aufgabe: { deadline: "2026-12-16" } }]),
] };
const Q_PROFIL = { dossiers: DOSSIERS, schalter: {}, ansichtenVon: (p) => (p === "einsatzleiter" ? ["plan", "lage"] : []) };

const B = (o, profil, rechte) => ({ heute: HEUTE, profil, rechte, ...o });
const S = (titel, rest) => [{ titel: "Stadt", ziel: "stadt" }, ...rest.map((t, i) => (i < rest.length - 1 ? { titel: t, ziel: t } : { titel: t })), ...(titel ? [{ titel }] : [])];
export const DEMO = {
  material: (o = {}) => lesenInnenMaterial({ uebersicht: matUebersicht(), verwaltung: matVerwaltung(), baustellen: [{ id: "b-kl", name: "Kaiserslautern Hbf" }, { id: "b-w", name: "Wörth" }],
    mitarbeiter: [{ id: "ma-1", name: "Erika Muster" }, { id: "ma-3", name: "Ola Test" }], signale: [{ code: "material_bestand_niedrig", artikelId: "art-1" }] }, B(o, "material", ["material", "psakleidung"])),
  finanzen: (o = {}) => lesenInnenFinanzen({ rechnreg: rechnreg(), baustellen: [{ id: "b-kl", name: "Kaiserslautern Hbf" }], signale: [{ code: "rechnung_fehlt", objektId: "baustelle:b-w" }] }, B(o, "chefin", ["finanzen"])),
  unterkunft: (o = {}) => lesenInnenUnterkunft(Q_UNTERKUNFT, B(o, "unterkunft", ["unterkunft", "plan"])),
  fahrgemeinschaft: (o = {}) => lesenInnenFahrgemeinschaft(Q_FAHRGEMEINSCHAFT, B(o, "fahrgemeinschaft", ["fahrgemeinschaft"])),
  antraege: (o = {}) => lesenInnenAntraege(Q_ANTRAEGE, B(o, "verwaltung", ["antr"])),
  berichte: (o = {}) => lesenInnenBerichte(Q_BERICHTE, B(o, "chefin", ["berichte", "ln"])),
  projekte: (o = {}) => lesenInnenProjekte(Q_PROJEKTE, B(o, "projektmanager", ["projekte"])),
  qm: (o = {}) => lesenInnenQm(Q_QM, B(o, "qm", ["qmcockpit"])),
  verwaltung: (o = {}) => lesenInnenVerwaltung(Q_VERWALTUNG, B(o, "verwaltung", ["dokumente"])),
  kommunikation: (o = {}) => lesenInnenKommunikation(Q_KOMMUNIKATION, B(o, "einsatzleiter", ["msgs"])),
  profil: (o = {}) => PROFIL_INNEN.einsatzleiter(Q_PROFIL, { kw: "2026-W51", heute: HEUTE, profil: "chefin", ...o }),
  // preuve de la règle des noms : le Mitarbeiter voit SON profil, « Du », aucun autre nom
  "profil-ma": (o = {}) => PROFIL_INNEN.mitarbeiter(Q_PROFIL, { kw: "2026-W51", heute: HEUTE, profil: "mitarbeiter", selbst: "m1", ...o }),
};
export const DEMO_PFADE = {
  material: S(null, ["Material", "Lager"]), finanzen: S(null, ["Finanzen", "Rechnungen"]), unterkunft: S(null, ["Unterkunft", "Häuser"]),
  fahrgemeinschaft: S(null, ["Fahrgemeinschaft", "Fahrten"]), antraege: S(null, ["Anträge", "Eingang"]), berichte: S(null, ["Berichte", "LN"]),
  projekte: S(null, ["Projekte", "Aufträge"]), qm: S(null, ["QM", "Cockpit"]), verwaltung: S(null, ["Verwaltung", "Nachweise"]),
  kommunikation: S(null, ["Kommunikation", "Fäden"]), profil: S(null, ["Einsatzleiter", "Woche"]),
  "profil-ma": S(null, ["Mein Profil", "Woche"]),
};
