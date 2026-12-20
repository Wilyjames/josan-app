// P-INNEN-UNIVERS-2 · 20.12.2026 — la table des cas des 15 autres domaines (bancs univers-lot2 et capture-lot2).
// DONNÉES INVENTÉES ET NEUTRES, de la forme prod (chaque cas passe par le LECTEUR RÉEL du domaine) : aucun nom de personne
// (mitarbeiter: [] → « Mitarbeiter »), aucune donnée de paie, aucun motif d'absence, aucun montant de paie.
// Par domaine : lesen(quellen, opts), voll() (des objets), leer() (source des objets LUE et vide), ungelesen() (source absente).
import { lesenInnenFuhrpark } from "../../../fuhrpark.js";
import { lesenInnenMaterial } from "../../../material.js";
import { lesenInnenUnterkunft } from "../../../unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "../../../fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../../../antraege.js";

export const HEUTE = "2026-12-18";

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
];
