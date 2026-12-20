// PLANSPIEL-2 · 18.12.2026 — données de banc de la vue d'un intérieur (LOT 9) : les fixtures des bancs des lecteurs
// (kraftstoff.test.js, fuhrpark.test.js, signale-innen.test.js, zwilling-innen.test.js), passées par les VRAIS lecteurs.
import { lesenInnenKraftstoff } from "../../kraftstoff.js";
import { lesenInnenFuhrpark } from "../../fuhrpark.js";
import { lesenInnenSignale } from "../../signale.js";
import { lesenInnenZwilling } from "../../zwilling.js";

export const HEUTE = "2026-12-18";
const leitstand = () => ({
  anfragen: [
    { id: "a1", maId: "ma-1", name: "Erika Muster", startAdresse: "Musterweg 5, Flörsheim", status: "eingereicht", fahrzeugId: "fz-1", kmBerechnet: 120, betragVorschlag: 18,
      schichtInfo: { baustelle: "Kaiserslautern Hbf", datum: "2026-12-17" }, createdAt: "2026-12-17T06:00:00Z", transaktion: null, beleg: null },
    { id: "a2", maId: "ma-2", name: "Max Probe", status: "angenommen", betragFreigegeben: 24, schichtInfo: { baustelle: "Wörth", datum: "15.12.26" },
      createdAt: "2026-12-15T06:00:00Z", transaktion: { id: "t2" }, beleg: { status: "fehlt" } },
    { id: "a3", maId: "ma-1", status: "angenommen", schichtInfo: { baustelle: "Wörth", datum: "2026-12-22" }, transaktion: { id: "t3" }, beleg: null },
    { id: "a4", maId: "ma-3", status: "beleg_erhalten", schichtInfo: { datum: "2026-12-10" }, transaktion: { id: "t4" }, beleg: { status: "eingereicht", betrag: 30 } },
    { id: "a5", maId: "ma-3", status: "angenommen", rueckzahlungStatus: "offen", transaktion: { id: "t5" }, beleg: null },
    { id: "a6", maId: "ma-4", status: "angenommen", transaktion: { id: "t6" }, beleg: null },
  ],
  rueckzahlungen: [{ id: "r5", anfrageId: "a5", status: "offen", betrag: 12 }],
  belegverluste: [{ anfrageId: "a6" }],
  tankbelegPapierkorb: [{ id: "b9", deletedAt: "2026-12-16T10:00:00Z" }],
  lohnabzuege: [{ anfrageId: "a5", betrag: 777.77, monat: "LOHNGEHEIM" }],
  konten: { "ma-1": { saldo: 999.99 } },
  bewegungen: [{ maId: "ma-1", betrag: 555.55 }],
});
const fahrzeuge = [{ id: "fz-1", kennzeichen: "KL-JS 1", typ: "auto", status: "verfuegbar" }, { id: "fz-9", kennzeichen: "X" }];
const kSignale = [{ code: "kraftstoff_offen", anfrageId: "a1" }, { regel: "beleg_fehlt", anfrageId: "a2" }, { code: "kraftstoff_lohnabzug", anfrageId: "a5" }];
const uebersicht = () => ({
  fahrzeuge: [
    { id: "fz-1", kennzeichen: "KL-JS 1", typ: "auto", status: "unterwegs", mitarbeiterId: "ma-1", tuevBis: "2026-12-01", adac: true, adacBis: "2027-06-30", adacNummer: "ADAC-GEHEIM-77" },
    { id: "fz-2", kennzeichen: "KL-JS 2", typ: "bus", status: "werkstatt", mitarbeiterId: null, tuevBis: "2027-01-05" },
    { id: "fz-3", kennzeichen: "KL-JS 3", typ: "auto", status: "verfuegbar", tuevBis: "2028-01-01" },
  ],
  zuordnungen: [
    { id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "ma-1", mitarbeiterName: "Erika Muster", von: "2026-12-01", bis: null },
    { id: "z0", fahrzeugId: "fz-1", mitarbeiterId: "ma-9", von: "2026-11-01", bis: "2026-11-30" },
  ],
  ereignisse: [
    { id: "e1", fahrzeugId: "fz-2", typ: "panne", panneStatus: "an_leitung", kosten: 4321.5, datum: "2026-12-10", meldungMaId: "ma-2", meldungVon: "Max Probe" },
    { id: "e2", fahrzeugId: "fz-1", typ: "panne", panneStatus: "erledigt", datum: "2026-11-10" },
    { id: "e3", fahrzeugId: "fz-1", typ: "bussgeld", kosten: 88.88, abzug: { betrag: 88.88 } },
  ],
  fahrzeugAnfragen: [{ id: "q1", maId: "ma-3", maName: "Ola Test", status: "offen", grund: "Baustelle weit" }, { id: "q2", maId: "ma-3", status: "erledigt" }],
  protokolle: [{ id: "p1", fahrzeugId: "fz-1", maId: "ma-1", maName: "Erika Muster", art: "uebernahme", km: 12000, ts: "2026-12-01T07:00:00Z" }],
  fuehrerscheine: { "ma-1": { klasse: "B", gueltigBis: "GEHEIM-FS" } },
  kfzKosten: [
    { id: "k1", fahrzeugId: "fz-1", art: "reparatur", betrag: 410.2, bezeichnung: "Bremsen bei Erika", datum: "2026-12-05" },
    { id: "k2", fahrzeugId: "fz-1", art: "lohnabzug", betrag: 6666.66, datum: "2026-12-06" },
    { id: "k3", fahrzeugId: "fz-2", art: "sonstiges", bezeichnung: "Bußgeld Abzug", betrag: 7777.77 },
  ],
  versicherungen: [
    { id: "v1", fahrzeugId: "fz-1", beitrag: 1234.5, von: "2026-01-01", bis: "2026-12-31", status: "aktiv", versicherungsnummer: "VN-GEHEIM-55" },
    { id: "v2", fahrzeugId: "fz-2", beitrag: 900, von: "2027-01-01", bis: null, status: "aktiv" },
  ],
  dokumente: [
    { id: "d1", fahrzeugId: "fz-1", art: "tuev", titel: "TÜV-Bericht Erika", dateiName: "erika.pdf", maName: "Erika Muster", ts: "2026-12-02T10:00:00Z" },
    { id: "d2", fahrzeugId: "fz-1", art: "fuehrerschein", titel: "FS", ts: "2026-12-02T10:00:00Z" },
  ],
});
const fahrten = [{ fahrzeug: { id: "fz-1" }, fahrten: [{ ma: "Erika Muster", tag: "2026-12-03", km: 40 }], summe: { anzahl: 3, km: 120, betrag: 36 } }];
const fSignale = [{ code: "fz_panne", fahrzeugId: "fz-2" }, { code: "fahrzeug_tuev_laeuft_ab", fahrzeugId: "fz-1" }];
const karte = { "concept:signale_v2_1216": "an" };
const meldungen = () => [
  { id: "n1", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-18T07:00:00Z", titel: "Neue Tankanfrage von Erika Muster", text: "Fahrt nach Kaiserslautern, 24,87 €" },
  { id: "n2", typ: "tankbeleg_mahnung", an: "ma:ma-1", created_at: "2026-12-17T07:00:00Z", gelesen_am: "2026-12-17T08:00:00Z", text: "Erika, Beleg fehlt" },
  { id: "n3", typ: "kraftstoff_freigabe_korrigiert", an: "ma:ma-2", created_at: "2026-12-16T07:00:00Z" },
  { id: "n4", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-15T07:00:00Z", bestaetigt_am: "2026-12-15T09:00:00Z" },
  { id: "n5", typ: "abwesenheit_offen", an: "dispo:verwaltung", created_at: "2026-12-18T06:00:00Z", text: "Max Probe krank: Grippe" },
  { id: "n6", typ: "ma_ist_lohn_korrigiert", an: "ma:ma-1", text: "Lohn 1.234,56 €" },
  { id: "n7", typ: "antrag_neu", an: "dispo:lohn", details: { art: "vorschuss", betrag: 500 } },
  { id: "n8", typ: "unbekannt_xyz", an: "dispo:qm" },
];

const MA = [{ id: "ma-1", name: "Erika Muster" }, { id: "ma-2", name: "Max Probe" }, { id: "ma-3", name: "Ola Test" }];
export const DOMAENEN = {
  kraftstoff: (o = {}) => lesenInnenKraftstoff({ leitstand: leitstand(), fahrzeuge, signale: kSignale, mitarbeiter: MA,
    baustellen: [{ id: "b-kl", name: "Kaiserslautern  Hbf" }, { id: "b-w", name: "wörth" }] }, { profil: "kraftstoff", heute: HEUTE, rechte: ["fuel"], ...o }),
  fuhrpark: (o = {}) => lesenInnenFuhrpark({ uebersicht: uebersicht(), signale: fSignale, fahrten, mitarbeiter: MA }, { profil: "fuhrpark", heute: HEUTE, rechte: ["fzliste"], ...o }),
  signale: (o = {}) => lesenInnenSignale({ karte, meldungen: meldungen(), mitarbeiter: MA }, { profil: "chefin", heute: HEUTE, rechte: ["lage"], ...o }),
  // le même Fuhrpark vu par le Mitarbeiter ma-3 : « Du » pour lui, aucun autre nom (règle des noms)
  "fuhrpark-ma": (o = {}) => lesenInnenFuhrpark({ uebersicht: uebersicht(), signale: fSignale, fahrten, mitarbeiter: MA }, { profil: "mitarbeiter", selbst: "ma-3", heute: HEUTE, rechte: ["fzliste"], ...o }),
  zwilling: (o = {}) => lesenInnenZwilling({ profilNamen: { chefin: "Geschäftsführung", kraftstoff: "Kraftstoff" } }, { profil: "chefin", heute: HEUTE, rechte: ["lage"], ziel: "zw.tuerme", ...o }),
};
export const PFADE = {
  kraftstoff: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Kraftstoff", ziel: "prof.kraftstoff" }, { titel: "Leitstand" }],
  fuhrpark: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Fuhrpark", ziel: "prof.fuhrpark" }, { titel: "Flotte" }],
  signale: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Lage", ziel: "ort.kanal" }, { titel: "Signale" }],
  "fuhrpark-ma": [{ titel: "Stadt", ziel: "stadt" }, { titel: "Mein Fahrzeug", ziel: "prof.mitarbeiter" }, { titel: "Fuhrpark" }],
  zwilling: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Zwilling", ziel: "org.sinne" }, { titel: "Türme" }],
};
