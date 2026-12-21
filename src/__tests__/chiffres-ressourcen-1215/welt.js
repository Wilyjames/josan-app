// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_ressourcen_1215 : le MONDE INVENTÉ des bancs (aucune donnée réelle).
//  Il reproduit, en petit, les cas relevés sur la prod le 15.12.2026 (lecture seule) : Kraftstoff-Prognose sans aucun
//  trajet chiffré, Deckung « ohne sichere Person », Tankbelege déjà geprüft, Anfragen sans plan, aucune Buchung, articles
//  sans Mindestbestand, un Fahrer sur 4 Fahrtage, TÜV échu hors plan, projet trop jeune pour une prévision, LN de Box
//  akzeptiert, Baustellen sans Erlös. Tous les noms sont « (erfunden) ».
// ============================================================
export const HEUTE = "2026-12-15";

// R1 — Vorausblick › Kraftstoff je KW (kraftstoffJeKw) : 7 trajets, aucun avec montant ni distance.
export const KW_OHNE = { gemessen: true, fahrten: 7, offen: 7, km: 0, liter: 0, eur: null, preisFehlt: false };
export const KW_TEIL = { gemessen: true, fahrten: 4, offen: 1, km: 120, liter: 9, eur: 30, preisFehlt: false };

// R2 — Vorausblick › Deckung je KW (abdeckung4Wochen).
export const VORAUS = {
  abdeckung: { stand: "gemessen", fehlend: [], wochen: [
    { isoJahr: 2026, kw: 51, bedarf: 156, kapazitaet: 100, defizit: 56, unsicher: 40, ton: "gefahr", funktionen: [{ funktion: "SI", defizit: 29 }, { funktion: "SA", defizit: 15 }, { funktion: "BAE", defizit: 2 }] },
    { isoJahr: 2026, kw: 52, bedarf: 10, kapazitaet: 12, defizit: 0, unsicher: 0, ton: "ok", funktionen: [] },
  ] },
  ablauf: { stand: "nicht gemessen", treffer: [] },
};

// R3 — Zwilling · Kraftstoff.
export const ANFRAGEN = [
  { id: "a1", status: "eingereicht", name: "Person A (erfunden)", schichtId: "s1", betrag: 20 },
  { id: "a2", status: "abgeschlossen", name: "Person B (erfunden)", betragFreigegeben: 40, beleg: { status: "geprueft", belegBetrag: 60 } },
  { id: "a3", status: "angenommen", name: "Person C (erfunden)", transaktion: { betrag: 45 }, beleg: { status: "eingereicht", belegBetrag: 55 } },
  { id: "a4", status: "beleg_erhalten", name: "Person D (erfunden)", betragFreigegeben: 30, beleg: { status: "ok", belegBetrag: 30 } },
];

// R4 — Zwilling · Unterkunft : une maison (erfunden), aucune Buchung.
export const HAEUSER = [{ id: "u1", name: "Haus Nord (erfunden)", plaetze: 4, kostenMonat: 0, belegungen: [] }];

// R5 — Zwilling · Material : 1 article avec Mindestbestand, 2 sans.
export const INVENTAR = [
  { id: "m1", name: "Kabel (erfunden)", verfuegbar: 10, mindest: 2, einheit: "Stück" },
  { id: "m2", name: "Warnweste (erfunden)", verfuegbar: 5, mindest: null, einheit: "Stück" },
  { id: "m3", name: "Kegel (erfunden)", verfuegbar: 3, einheit: "Stück" },
];

// R6 — Zwilling · Fuhrpark : un Fahrer, 4 Fahrtage ; flotte : 1 TÜV échu (pas dans le plan), 1 sans date, 1 stillgelegt.
export const LAGE = [{
  name: "Fahrer A (erfunden)", von: "2026-12-15", montag: "2026-12-14",
  tage: [{ datum: "2026-12-15" }, { datum: "2026-12-16" }, { datum: "2026-12-17" }, { datum: "2026-12-18" }],
  motive: ["fuehrerschein", "kein_fahrzeug"], vorschlaege: [{ kennzeichen: "XX-AA 1 (erfunden)", gruende: ["frei"] }],
}];
export const FAHRZEUGE = [
  { id: "f1", kennzeichen: "XX-AA 2 (erfunden)", status: "unterwegs", tuevBis: "2026-11-30" },
  { id: "f2", kennzeichen: "XX-AA 3 (erfunden)", status: "verfuegbar" },
  { id: "f3", kennzeichen: "XX-AA 4 (erfunden)", status: "verfuegbar", tuevBis: "2027-05-31" },
  { id: "f4", kennzeichen: "XX-AA 5 (erfunden)", status: "stillgelegt", tuevBis: "2025-01-31" },
];

// R7 — Zwilling · Projekte : un projet entamé à 1 %, un projet terminé.
export const PROJEKTE = [
  { id: "p1", titel: "Projekt Ost (erfunden)", kunde: "Kunde (erfunden)", zeitraum: { von: "2026-12-01", bis: "2027-12-31" }, sollStunden: { SI: 1000 } },
  { id: "p2", titel: "Projekt West (erfunden)", kunde: "Kunde (erfunden)", zeitraum: { von: "2026-01-01", bis: "2026-11-30" }, sollStunden: { SI: 100 } },
];

// R8 — Zwilling · LN (Postfach) : un jour sans LN, un jour couvert par un LN de Box akzeptiert.
export const lnListe = () => [
  { key: "l1", dd: new Date(2026, 11, 10), title: "Baustelle (erfunden)", kunde: "Kunde (erfunden)", needsLn: true, lnStatus: "offen" },
  { key: "l2", dd: new Date(2026, 11, 11), title: "Baustelle (erfunden)", kunde: "Kunde (erfunden)", needsLn: false, lnStatus: "akzeptiert" },
];

// R9 — Zwilling · Wirtschaft / Defizit : 2 Baustellen, aucune n'a d'Erlös ; puis un monde avec Erlös (inchangé).
export const OHNE_ERLOES = [
  { baustelle: "Baustelle 1 (erfunden)", erloes: 0, kosten: 100, erloesFehlt: true, tage: 3 },
  { baustelle: "Baustelle 2 (erfunden)", erloes: 0, kosten: 50, erloesFehlt: true, tage: 1 },
];
export const MIT_ERLOES = [
  { baustelle: "Baustelle 1 (erfunden)", erloes: 300, kosten: 100, tage: 3 },
  { baustelle: "Baustelle 2 (erfunden)", erloes: 0, kosten: 50, erloesFehlt: true, tage: 1 },
];

// R10 — LN-Postfach : deux jours passés sans LN chez un Auftraggeber sans Rücklauf connu (moins de 3 retours) →
// des lignes « ohne Gewohnheit » ; hier le titre disait « Kein erwarteter LN offen » au-dessus d'elles.
export const lnOhneGewohnheit = () => [
  { key: "g1", dd: new Date(2026, 11, 7), title: "Baustelle Süd (erfunden)", kunde: "Neukunde (erfunden)", needsLn: true, lnStatus: "offen" },
  { key: "g2", dd: new Date(2026, 11, 8), title: "Baustelle Süd (erfunden)", kunde: "Neukunde (erfunden)", needsLn: true, lnStatus: "offen" },
];
