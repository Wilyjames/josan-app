// C2-PS-INNEN-W3 — les dix bâtiments sur des données INVENTÉES (aucun vrai nom, aucun vrai montant), pour les captures et le contrôle du dessin.
import { bildModell, ausgangOrt } from "../_bild.js";
import { modell as antraege } from "../antraege.js";
import { modell as finanzen } from "../finanzen.js";
import { modell as kommunikation } from "../kommunikation.js";
import { modell as verwaltung } from "../verwaltung.js";
import { modell as qm } from "../qm.js";
import { modell as signale } from "../signale.js";
import { modell as chefin } from "../chefin.js";
import { modell as statistiker } from "../statistiker.js";
import { modell as projektmanager } from "../projektmanager.js";
import { modell as administrator } from "../administrator.js";

const HEUTE = "2026-12-22", KW = "2026-W52", NORD = "Probebaustelle Nord", SUED = "Probebaustelle Süd";
const RECHTE = ["antr", "abwesenheiten", "finanzen", "rentab", "defizit", "statzuord", "ln", "showroom", "msgs", "dokumente", "schulungen", "stamm", "abweichungen", "auditmappe", "plan", "projekte", "datencenter"];
const schicht = (datum, ma, b = "b1") => ({ baustelle: b, baustelleName: b === "b1" ? NORD : SUED, datum, von: "07:00", bis: "15:00", kasten: 0, ma });
const Z = (id, kategorie, mehr = {}) => ({ id, kategorie, titel: null, person: null, von: null, baustelle: null, frist: null, schluessel: null, bezug: null, am: "2026-12-21T08:00:00Z", datei: true, freigegeben: false, zugeordnet: true, stand: "neu", urteil: null, ...mehr });
const M = (id, typ, am, mehr = {}) => ({ id, typ, an: "dispo:einsatzleiter", created_at: `${am}T08:00:00Z`, gelesen_am: null, bestaetigt_am: null, ...mehr });
const N = (id, mehr = {}) => ({ id, art: "nachricht", kollege: "Bernd Beispiel", ts: "2026-12-21T08:00:00Z", dringend: false, vonMir: false, gelesen: true, frage: null, aufgabe: null, ...mehr });
const E = (baustelle, mehr) => ({ baustelle, monat: "Dezember 2026", gewinn: 1000, kosten: 9000, erloes: 10000, erloesFehlt: false, kostenFehlen: false, urteil: "kein_defizit", ...mehr });
const P = (id, titel, stufe, quote) => ({ id, titel, baustellen: [NORD], bis: "2027-03-31", budget: { gesamt: 10000, verbraucht: 10000 * quote, quote, stufe, stunden: 120 } });

const GELESEN = {
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bernd Beispiel" }, { id: "m3", name: "Carla Probe" }, { id: "m4", name: "Dora Schablone" }], baustellen: [{ id: "b1", name: NORD }, { id: "b2", name: SUED }],
  schichten: [schicht("2026-12-22", "m1"), schicht("2026-12-23", "m1"), schicht("2026-12-23", "m2", "b2"), schicht("2026-12-24", "m3")],
  antraege: [{ id: "a1", typ: "tausch", status: "pruefung", mitarbeiterId: "m1", zielMitarbeiterId: "m2", createdAt: "2026-12-20", pruefung: { datum: "2026-12-23", baustelle: NORD, von: "07:00", bis: "15:00", funktion: true, nachweis: "blockiert", einweisung: false }, kollegeAntwort: "ja" },
    { id: "a2", typ: "tausch", status: "kollege", mitarbeiterId: "m3", zielMitarbeiterId: "m4", createdAt: "2026-12-21", pruefung: { datum: "2026-12-24" } }, { id: "a3", typ: "tausch", status: "genehmigt", mitarbeiterId: "m2", zielMitarbeiterId: "m1", createdAt: "2026-12-19", kollegeAntwort: "ja", pruefung: { datum: "2026-12-24", funktion: true, nachweis: true, einweisung: true } }],
  abwesenheiten: [{ id: "w1", mitarbeiterId: "m1", status: "eingereicht", von: "2026-12-28", bis: "2027-01-02", createdAt: "2026-12-20" }, { id: "w2", mitarbeiterId: "m4", status: "genehmigt", von: "2026-12-23", bis: "2026-12-23", createdAt: "2026-12-10" }],
  rechnreg: { rows: [{ nr: "MUSTER-1", baustelle: NORD, datum: "2026-11-02", faellig: "2026-12-02", brutto: 1190, offen: 1190, von: "2026-10-01", bis: "2026-10-31" }, { nr: "MUSTER-2", baustelle: SUED, datum: "2026-12-14", faellig: "2027-01-14", brutto: 2380, offen: 2380, von: "2026-11-01", bis: "2026-11-30" }, { nr: "MUSTER-3", baustelle: NORD, datum: "2026-12-21", faellig: "2027-01-20", brutto: 595, eingB: 595, offen: 0 }] },
  ergebnisse: [E(NORD, { urteil: "defizit", gewinn: -500, erloes: 8500 }), E(SUED, { erloesFehlt: true, urteil: "unbekannt", gewinn: null, erloes: null }), E("Probebaustelle Ost", {})],
  post: [N("1", { gelesen: false, dringend: true }), N("2", { gelesen: false, kollege: "Carla Probe", anhang: true }), N("3", { art: "frage", frage: { offen: true } }), N("4", { art: "aufgabe", aufgabe: { titel: "Schlüssel abholen", faellig: "2026-12-20", erledigt: false } }), N("5")],
  verwaltung: { typen: [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t2", name: "Ersthelfer" }], dokumente: [{ id: "d1", typId: "t1", mitarbeiterId: "m1", status: "geprueft", ablaufAm: "2026-12-20" }, { id: "d2", typId: "t1", mitarbeiterId: "m2", status: "geprueft", ablaufAm: "2028-05-01" }, { id: "d3", typId: "t2", mitarbeiterId: "m3", status: "geprueft", ablaufAm: "2027-01-10" }, { id: "d4", typId: "t2", mitarbeiterId: "m4", status: null }] },
  personen: [{ id: "m4", austritt: "2026-12-23" }],
  abweichungen: [{ id: "1", titel: "Absperrung fehlt", baustelle: NORD, status: "erfasst", fehlt: ["bewertung"], schwere: "hoch", erfasstAm: "2026-12-19", massnahmen: [], alleGemeldet: false }, { id: "2", titel: "Kontrolle unvollständig", baustelle: SUED, status: "massnahmen", fehlt: ["korrektur"], schwere: "mittel", erfasstAm: "2026-12-10", massnahmen: [{ id: "x", wer: "Bernd Beispiel", frist: "2026-12-18" }], alleGemeldet: false }],
  einweisungen: [{ id: "e1", baustelle: NORD, datum: "2026-12-22", von: "07:00", bis: "15:00", leute: 3, status: "zu_tun", montag: "2026-12-21", kasten: 0 }, { id: "e2", baustelle: SUED, datum: "2026-12-23", von: "07:00", bis: "15:00", leute: 2, status: "geplant", montag: "2026-12-21", kasten: 1 }],
  schulungen: [{ id: "s1", mitarbeiterId: "m2", ablaufAm: "2026-12-30" }], unfaelle: [], auditmappen: [],
  meldungen: [M("1", "tausch_offen", "2026-12-15", { ziel: { view: "antr", maId: "m1" } }), M("2", "ist_abweichung", "2026-12-21", { ziel: { view: "plan", baustelleKey: "b1" } }), M("3", "ln_fehlt", "2026-12-22"), M("4", "fz_panne", "2026-12-21")],
  kostenOffen: [{ id: "k1", bezeichnung: "Werkzeug", betrag: 50, datum: "2026-12-10", vorschlag: NORD }, { id: "k2", bezeichnung: "Mietgerät", betrag: 70, datum: "2026-12-12", vorschlag: null }], befunde: [{ id: "f1", titel: "Fahrtkosten hoch", baustelle: NORD, wer: "Anna Muster", frist: "2026-12-20", status: "in_arbeit", ursache: false, nachweis: false }],
  projekte: [P("p1", "Musterprojekt Nord", "ueber", 1.1), P("p2", "Musterprojekt Süd", "warnung", 0.85), P("p3", "Musterprojekt Ost", "ok", 0.4)], nachtraege: [{ id: "n1", projektId: "p2", projekt: "Musterprojekt Süd", betreff: "Mehrstunden", betrag: 400, status: "eingereicht", ts: "2026-12-10", dateien: 2 }],
  konten: { verwaist: [{ id: "k1", name: "Konto Eins" }], doppelt: [{ akteId: "m1", anzahl: 2 }], ohneZugang: [{ id: "m2" }, { id: "m3" }] },
};
const BELEGE = {
  antraege: [Z("au:1", "au", { person: "m1", von: "Anna Muster", urteil: "offen" }), Z("au:2", "au", { person: "m3", urteil: "offen", stand: "in_bearbeitung" })], finanzen: [Z("re:a", "rechnung", { schluessel: "MUSTER-1", stand: "bearbeitet" }), Z("re:b", "rechnung", { schluessel: "MUSTER-9", titel: "MUSTER-9", baustelle: SUED, stand: "bearbeitet" })],
  verwaltung: [Z("quali:7", "ma_dokument", { person: "m2", titel: "Kettensäge", schluessel: "7" })], qm: [Z("ausgangsdokument:1", "ausgangsdokument", { titel: "Checkliste", baustelle: NORD, urteil: "offen", wartet: "unterschrift", stand: "in_bearbeitung" }), Z("ausgangsdokument-rueckgabe:2", "ausgangsdokument", { titel: "Baustellenkontrolle", zurueck: true, urteil: "ja", stand: "bearbeitet" })],
  kommunikation: [Z("anschlag:1", "anschlag", { aushang: true, titel: "Winterdienst", frist: "2026-12-31", zugeordnet: null })],
};
const ORTE = { antraege: ["Anträge", antraege], finanzen: ["Finanzen", finanzen], kommunikation: ["Kommunikation", kommunikation], verwaltung: ["Verwaltung", verwaltung], qm: ["Qualität", qm], signale: ["Signale", signale], chefin: ["Geschäftsführung", chefin], statistiker: ["Statistik und Rechnung", statistiker], projektmanager: ["Projektleitung", projektmanager], administrator: ["Administration", administrator, "master"] };
export const SZENE_ORTE = Object.freeze(Object.keys(ORTE));

/** { modell1222, ort1222 } comme l'hôte le rend. */
export function szene(ort) {
  const [titel, modell, profil = "chefin"] = ORTE[ort], m = modell({ gelesen: { ...GELESEN, ...(BELEGE[ort] ? { belege: { zeilen: BELEGE[ort], fehlt: [], statusFehlt: false } } : {}) }, heute: HEUTE, kw: KW, rechte: RECHTE, profil });
  return { modell1222: { ...m, ...bildModell(m, { kw: KW, heute: HEUTE }) }, ort1222: { schluessel: ort, titel, von: null, nach: ausgangOrt(m.ausgang) } };
}
