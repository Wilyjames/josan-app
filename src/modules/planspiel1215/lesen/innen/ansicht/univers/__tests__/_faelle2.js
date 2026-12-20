// P-INNEN-UNIVERS-2 · 20.12.2026 — la table des cas des 15 autres domaines (bancs univers-lot2 et capture-lot2).
// DONNÉES INVENTÉES ET NEUTRES, de la forme prod (chaque cas passe par le LECTEUR RÉEL du domaine) : aucun nom de personne
// (mitarbeiter: [] → « Mitarbeiter »), aucune donnée de paie, aucun motif d'absence, aucun montant de paie.
// Par domaine : lesen(quellen, opts), voll() (des objets), leer() (source des objets LUE et vide), ungelesen() (source absente).
import { lesenInnenFuhrpark } from "../../../fuhrpark.js";
import { lesenInnenMaterial } from "../../../material.js";
import { lesenInnenUnterkunft } from "../../../unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "../../../fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../../../antraege.js";
import { lesenInnenFinanzen } from "../../../finanzen.js";
import { lesenInnenBerichte } from "../../../berichte.js";
import { lesenInnenProjekte } from "../../../projekte.js";
import { lesenInnenQm } from "../../../qm.js";
import { lesenInnenVerwaltung } from "../../../verwaltung.js";
import { lesenInnenKommunikation } from "../../../kommunikation.js";
import { lesenInnenSignale } from "../../../signale.js";
import { lesenInnenZwilling } from "../../../zwilling.js";
import { lesenInnenWochenplan } from "../../../wochenplan.js";
import { PROFIL_INNEN } from "../../../profil/index.js";
import WochenplanAnsicht from "../../wochenplan.jsx";
import ProfilAnsicht from "../../profil.jsx";

export const HEUTE = "2026-12-18";

// une semaine de plan (forme de state:weeks), KW 51, neutre : deux chantiers, aucun nom de personne
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const block = (name, aktiv, ln = {}) => ({ titles: tage((d) => (aktiv.includes(d) ? name : "")), days: tage((d) => ({ uhrzeit: aktiv.includes(d) ? "07:00" : "", status: "", ln: ln[d] || "", anr: "A-100" })), pers: [], spur: "", addr: "" });
const woche = () => [{ tag: "w51", monday: "2026-12-14", blocks: [block("Baustelle Nord", [0, 1, 2], { 0: "eingereicht", 1: "abgelehnt" }), block("Baustelle Süd", [3])] }];

export const FAELLE = [
  {
    domaene: "fuhrpark", titel: "Fuhrpark",
    lesen: (q) => lesenInnenFuhrpark(q, { profil: "fuhrpark", heute: HEUTE, rechte: ["fzliste"] }),
    voll: () => ({ uebersicht: {
      fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-AA 1", typ: "auto", status: "unterwegs", tuevBis: "2027-03-01" }, { id: "fz-2", kennzeichen: "XX-AA 2", typ: "bus", status: "werkstatt", tuevBis: "2026-12-01" }, { id: "fz-3", kennzeichen: "XX-AA 3", typ: "auto", status: "verfuegbar", tuevBis: "2028-01-01" }],
      zuordnungen: [{ id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "m1", von: "2026-12-01", bis: null }],
      ereignisse: [{ id: "e1", fahrzeugId: "fz-2", typ: "panne", panneStatus: "an_leitung", datum: "2026-12-10" }],
      fahrzeugAnfragen: [{ id: "q1", maId: "m3", status: "offen" }],
      protokolle: [{ id: "p1", fahrzeugId: "fz-1", maId: "m1", art: "uebernahme", ts: "2026-12-01T07:00:00Z" }],
    }, mitarbeiter: [], signale: [], fahrten: [] }),
    leer: () => ({ uebersicht: { fahrzeuge: [], zuordnungen: [], ereignisse: [], fahrzeugAnfragen: [], protokolle: [] }, mitarbeiter: [], signale: [], fahrten: [] }),
    ungelesen: () => ({ mitarbeiter: [], signale: [], fahrten: [] }),
  },
  {
    domaene: "material", titel: "Material",
    lesen: (q) => lesenInnenMaterial(q, { profil: "material", heute: HEUTE, rechte: ["material"] }),
    voll: () => ({ uebersicht: {
      inventar: [{ id: "art-1", name: "Warnbake", kategorie: "Sicherung", bestand: 3, mindest: 10, einheit: "Stk" }, { id: "art-2", name: "Funkgerät", kategorie: "Technik", bestand: 8, mindest: 2 }],
      bewegungen: [{ id: "b1", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 7, empfaengerId: "m1", ts: "2026-12-15T06:00:00Z" }, { id: "b3", artikelId: "art-2", typ: "rueckgabe", menge: 1, einheitNr: 8, ts: "2026-12-16T06:00:00Z" }],
      rueckgaben: [{ id: "r1", artikelId: "art-2", menge: 1, maId: "m3", status: "pruefung", createdAt: "2026-12-17T10:00:00Z" }],
      nichtErhalten: [], verbrauch: [],
    }, baustellen: [], mitarbeiter: [], signale: [] }),
    leer: () => ({ uebersicht: { inventar: [], bewegungen: [], rueckgaben: [], nichtErhalten: [], verbrauch: [] }, baustellen: [], mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], mitarbeiter: [], signale: [] }),
  },
  {
    domaene: "unterkunft", titel: "Unterkunft",
    lesen: (q) => lesenInnenUnterkunft(q, { profil: "unterkunft", heute: HEUTE, rechte: ["unterkunft", "plan"] }),
    voll: () => ({ unterkuenfte: [
      { id: "u1", name: "Haus A", plaetze: 4, status: "Aktiv", belegungen: [{ id: "b1", maId: "m1", von: "2026-12-01", bis: "" }, { id: "b2", maId: "m2", von: "2026-12-10", bis: "2026-12-16" }] },
      { id: "u2", name: "Haus B", plaetze: 2, status: "Aktiv", belegungen: [{ id: "b3", maId: "m3", von: "2026-12-22", bis: "2026-12-30" }] },
    ], baustellen: [], mitarbeiter: [], signale: [] }),
    leer: () => ({ unterkuenfte: [], baustellen: [], mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], mitarbeiter: [], signale: [] }),
  },
  {
    domaene: "fahrgemeinschaft", titel: "Fahrgemeinschaft",
    lesen: (q) => lesenInnenFahrgemeinschaft(q, { profil: "fahrgemeinschaft", heute: HEUTE, rechte: ["fahrgemeinschaft"] }),
    voll: () => ({
      fahrgemeinschaften: [{ id: "f1", datum: "2026-12-15", fahrer: { maId: "m1" }, mitfahrer: [{ maId: "m2" }], plaetze: 4, status: "Bestätigt" }, { id: "f2", datum: "2026-12-22", fahrer: { maId: "m2" }, mitfahrer: [{ maId: "m1" }], status: "Bestätigt" }],
      vorschlaege: [{ id: "v1", datum: "2026-12-17", fahrer: { maId: "m2" }, mitfahrer: [{ maId: "m1" }] }],
      probleme: [{ id: "p1", fgId: "f1", typ: "fahrer_ausgefallen", status: "offen" }],
      baustellen: [], mitarbeiter: [], signale: [],
    }),
    leer: () => ({ fahrgemeinschaften: [], vorschlaege: [], probleme: [], baustellen: [], mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], mitarbeiter: [], signale: [] }),
  },
  {
    domaene: "antraege", titel: "Anträge",
    lesen: (q) => lesenInnenAntraege(q, { profil: "verwaltung", heute: HEUTE, rechte: ["antr"] }),
    voll: () => ({ antraege: [
      { id: "a1", mitarbeiterId: "m1", typ: "tausch", status: "kollege", zielMitarbeiterId: "m2", createdAt: "2026-12-15T08:00:00Z" },
      { id: "a3", mitarbeiterId: "m2", typ: "tausch", status: "genehmigt", createdAt: "2026-12-01T08:00:00Z", updatedAt: "2026-12-14T09:00:00Z" },
      { id: "a4", mitarbeiterId: "m1", typ: "tausch", status: "abgelehnt", createdAt: "2026-11-02T08:00:00Z" },
      { id: "a5", mitarbeiterId: "m2", typ: "tausch", status: "beantragt", createdAt: "2026-12-16T08:00:00Z" },
    ], mitarbeiter: [], signale: [] }),
    leer: () => ({ antraege: [], mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ mitarbeiter: [], signale: [] }),
  },
  // ---- lot 2
  {
    domaene: "finanzen", titel: "Finanzen",
    lesen: (q) => lesenInnenFinanzen(q, { profil: "chefin", heute: HEUTE, rechte: ["finanzen"] }),
    voll: () => ({ rechnreg: { stand: "2026-12-15T10:00:00Z", rows: [
      { nr: "RE-1", datum: "2026-11-02", faellig: "2026-12-02", netto: 1000, brutto: 1190, eingB: 0, offen: 1190, kunde: "Kunde A" },
      { nr: "RE-2", datum: "2026-12-10", faellig: "2027-01-09", netto: 500, brutto: 595, eingB: 0, offen: 595, kunde: "Kunde A" },
      { nr: "RE-3", datum: "2026-10-01", netto: 200, brutto: 238, eingB: 238, offen: 0, kunde: "Kunde B" },
    ] }, baustellen: [], signale: [] }),
    leer: () => ({ rechnreg: { stand: "2026-12-15T10:00:00Z", rows: [] }, baustellen: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], signale: [] }),
  },
  {
    domaene: "berichte", titel: "Berichte",
    lesen: (q) => lesenInnenBerichte(q, { profil: "chefin", heute: HEUTE, rechte: ["berichte", "ln"] }),
    voll: () => ({ tbStand: { personen: [{ profil_id: "p1", soll: 20, erfasst: 18, offen: ["2026-12-15"], letzter_tag: "2026-12-17" }, { profil_id: "p2", soll: 20, erfasst: 20, offen: [], letzter_tag: "2026-12-17" }] },
      weeks: woche(), baustellen: [], signale: [] }),
    leer: () => ({ tbStand: { personen: [] }, weeks: [{ tag: "w51", monday: "2026-12-14", blocks: [] }], baustellen: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], signale: [] }),
  },
  {
    domaene: "projekte", titel: "Projekte",
    lesen: (q) => lesenInnenProjekte(q, { profil: "projektmanager", heute: HEUTE, rechte: ["projekte"] }),
    voll: () => ({ projekte: [{ id: "p1", titel: "Gleisbau Nord", kunde: "Kunde A", pnr: "P-1", anrs: ["A-100"], zeitraum: { von: "2026-10-01", bis: "2026-12-31" } },
      { id: "p2", titel: "Brücke West", kunde: "Kunde B", anrs: ["A-200"], zeitraum: { von: "2027-03-01", bis: "2027-06-30" } },
      { id: "p3", titel: "Kabelzug Süd", kunde: "Kunde C", anrs: ["A-300"], zeitraum: { von: "2026-12-01" } }],
      nachtraege: [{ id: "n1", projektId: "p1", nr: "N-001", typ: "stunden", status: "eingereicht" }, { id: "n2", projektId: "p1", nr: "N-002", typ: "frei", status: "abgerechnet" }],
      weeks: woche(), baustellen: [], signale: [] }),
    leer: () => ({ projekte: [], nachtraege: [], weeks: woche(), baustellen: [], signale: [] }),
    ungelesen: () => ({ weeks: woche(), baustellen: [], signale: [] }),
  },
  {
    domaene: "qm", titel: "QM",
    lesen: (q) => lesenInnenQm(q, { profil: "qm", heute: HEUTE, rechte: ["qmcockpit"] }),
    voll: () => ({
      nichtkonformitaeten: [{ id: "n1", herkunft: "kontrolle", erfasstAm: "2026-12-02T10:00:00Z", status: "massnahmen", bewertung: { schwere: "hoch" }, massnahmen: [{ frist: "2026-12-10" }] }, { id: "n3", herkunft: "audit", erfasstAm: "2026-12-11T10:00:00Z", status: "geschlossen" }],
      auditmappen: [{ id: "a1", status: "offen", von: "2026-12-14", bis: "2026-12-18" }],
      schulungen: [{ id: "s2", mitarbeiterId: "m1", datum: "2026-06-01", ablaufAm: "2027-06-01" }],
      einweisungen: [{ id: "e1", maId: "m1", datum: "2026-12-16", erledigt: false }],
      unfaelle: [], baustellen: [], mitarbeiter: [], signale: [],
    }),
    leer: () => ({ nichtkonformitaeten: [], auditmappen: [], schulungen: [], einweisungen: [], unfaelle: [], baustellen: [], mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ baustellen: [], mitarbeiter: [], signale: [] }),
  },
  {
    domaene: "verwaltung", titel: "Verwaltung",
    lesen: (q) => lesenInnenVerwaltung(q, { profil: "verwaltung", heute: HEUTE, rechte: ["dokumente"] }),
    voll: () => ({ verwaltung: {
      typen: [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t4", name: "Erste-Hilfe-Nachweis" }],
      dokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", status: "geprueft", ausgestelltAm: "2020-01-01", ablaufAm: "2026-12-17" }, { id: "d4", mitarbeiterId: "m2", typId: "t4", status: "eingereicht", ausgestelltAm: "2026-12-16" },
        { id: "d6", mitarbeiterId: "m2", typId: "t1", ausgestelltAm: "2019-01-01", ablaufAm: "2030-01-01" }, { id: "d7", mitarbeiterId: "m1", typId: "t4", status: "eingereicht", ausgestelltAm: "2026-12-17" }],
    }, mitarbeiter: [], signale: [] }),
    leer: () => ({ verwaltung: { typen: [], dokumente: [] }, mitarbeiter: [], signale: [] }),
    ungelesen: () => ({ signale: [] }),
  },
  {
    domaene: "kommunikation", titel: "Kommunikation",
    lesen: (q) => lesenInnenKommunikation(q, { profil: "einsatzleiter", heute: HEUTE, rechte: ["msgs"] }),
    voll: () => ({ nachrichten: [
      { id: "x1", faden: "team", art: "text", ts: "2026-12-15T08:00:00Z", text: "Hinweis" },
      { id: "x2", faden: "team", art: "umfrage", ts: "2026-12-16T08:00:00Z", dringend: true, text: "Frage" },
      { id: "x3", faden: "bau", art: "aufgabe", ts: "2026-12-14T08:00:00Z", text: "Aufgabe", aufgabe: { erledigt: false } },
      { id: "x4", faden: "alle", art: "text", ts: "2026-12-16T09:00:00Z", text: "Hinweis" },
    ], faeden: [{ id: "team", art: "team", name: "Ganzes Team" }, { id: "bau", art: "team", name: "Bauleitung" }, { id: "alle", art: "alle", name: "Alle" }], signale: [] }),
    leer: () => ({ nachrichten: [], faeden: [], signale: [] }),
    ungelesen: () => ({ signale: [] }),
  },
  {
    domaene: "signale", titel: "Signale",
    lesen: (q) => lesenInnenSignale(q, { profil: "chefin", heute: HEUTE, rechte: ["lage", "msgs"] }),
    voll: () => ({ karte: { "concept:signale_v2_1216": "an" }, meldungen: [
      { id: "n1", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-18T07:00:00Z" },
      { id: "n3", typ: "kraftstoff_freigabe_korrigiert", an: "ma:m2", created_at: "2026-12-16T07:00:00Z" },
      { id: "n4", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-15T07:00:00Z", bestaetigt_am: "2026-12-15T09:00:00Z" },
    ], mitarbeiter: [] }),
    leer: null, ungelesen: null,   // les Signalarten viennent du plan des signaux (catalogue) : jamais vide ; voir le banc
  },
  {
    domaene: "zwilling", titel: "Zwilling",
    lesen: (q) => lesenInnenZwilling(q, { profil: "chefin", heute: HEUTE, rechte: ["lage"], ziel: "haende" }),
    voll: () => ({ profilNamen: { chefin: "Geschäftsführung", kraftstoff: "Kraftstoff" } }),
    leer: null, ungelesen: null,   // les maisons du Zwilling viennent du relevé (fiche.gen.json), jamais vides
  },
  {
    domaene: "wochenplan", titel: "Wochenplan", Ansicht: WochenplanAnsicht,
    lesen: (q) => lesenInnenWochenplan(q, { profil: "einsatzleiter", heute: HEUTE, rechte: ["plan"] }),
    voll: () => ({ weeks: woche(), sperren: [], baustellen: [], mitarbeiter: [], signale: [] }),
    leer: null, ungelesen: () => ({ baustellen: [], mitarbeiter: [], signale: [] }),   // une KW lue rend toujours sa « Woche » : pas de cas vide
  },
  {
    domaene: "profil", titel: "Profil", Ansicht: ProfilAnsicht,
    lesen: (q) => PROFIL_INNEN.einsatzleiter(q, { kw: "2026-W51", heute: HEUTE, profil: "chefin" }),
    voll: () => ({ dossiers: { ketten: [] }, schalter: {}, ansichtenVon: () => ["plan", "lage", "material"] }),
    leer: null,   // « austausch » vient aussi du catalogue des Abläufe du profil : jamais vide
    ungelesen: null,   // idem : sans dossiers ni écrans, le catalogue donne encore « austausch » (les écrans non lus : aucune maison « Schirm »)
  },
];
