// B3 · données de démonstration LOCALES (?dev=ma, mode démo) = celles des images de la palette de Wilfrid
// (maquettes/palette/ecrans/tank.png). Écrites par les magasins du dépôt (state:fuelreq), jamais par un SQL.
import { sSet } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";

const MA = "dorian-hellmann";
const tag = (iso) => iso;
const A = (id, nummer, extra) => ({ id, nummer, maId: MA, name: "Dorian Hellmann", hinRueck: true, ...extra });

/** Tank : 6 Anfragen, 2 Belege manquants (7 j et 3 j), Konto −3,20 €. */
export async function seedTank() {
  const anfragen = [
    A("ka-124", "KA-124", { status: "eingereicht", besonderheit: false, createdAt: "2026-11-06T07:12:00Z", schichtInfo: { baustelle: "BS-014 · Nordring", datum: "06.11.2026", uhrzeit: "07:00 – 16:00" }, kmBerechnet: 80, betragVorschlag: 14.77 }),
    A("ka-121", "KA-121", { status: "angenommen", besonderheit: true, besonderheitGrund: "Werkstatt", createdAt: "2026-11-06T07:10:00Z", kmBerechnet: 228, betragVorschlag: 42, betragFreigegeben: 42 }),
    A("ka-118", "KA-118", { status: "angenommen", besonderheit: false, createdAt: "2026-11-02T05:58:00Z", schichtInfo: { baustelle: "BS-021 · Hafenblock", datum: "02.11.2026", uhrzeit: "07:00 – 15:30" }, kmBerechnet: 352, betragVorschlag: 64.97, betragFreigegeben: 68.4 }),
    A("ka-109", "KA-109", { status: "beleg_erhalten", besonderheit: false, createdAt: "2026-10-27T06:02:00Z", schichtInfo: { baustelle: "BS-021 · Hafenblock", datum: "27.10.2026", uhrzeit: "07:00 – 15:30" }, kmBerechnet: 298, betragVorschlag: 55.04, betragFreigegeben: 55.1 }),
    A("ka-102", "KA-102", { status: "abgeschlossen", besonderheit: true, besonderheitGrund: "Materialabholung", createdAt: "2026-10-22T06:45:00Z", kmBerechnet: 101, betragVorschlag: 18.13, betragFreigegeben: 18.6 }),
    A("ka-097", "KA-097", { status: "abgelehnt", besonderheit: true, besonderheitGrund: "Fahrt für das Büro", createdAt: "2026-10-19T07:00:00Z", kmBerechnet: 122, betragVorschlag: 22.4, ablehnungsgrund: "Die Fahrt wurde schon mit KA-095 abgerechnet." }),
  ];
  const T = (id, anfrageId, betrag, gesendetAm) => ({ id, anfrageId, maId: MA, betrag, gesendetAm, createdAt: gesendetAm });
  await sSet(FUELREQ_KEY, {
    anfragen,
    transaktionen: [T("t-121", "ka-121", 42, "2026-11-04T09:00:00Z"), T("t-118", "ka-118", 68.4, "2026-10-31T09:00:00Z"), T("t-109", "ka-109", 55.1, "2026-10-28T09:00:00Z"), T("t-102", "ka-102", 18.6, "2026-10-23T09:00:00Z")],
    belege: [
      { id: "b-121", transaktionId: "t-121", status: "fehlt", betragGesendet: 42, verbuchtDifferenz: 0, createdAt: "2026-11-04T09:00:00Z" },
      { id: "b-118", transaktionId: "t-118", status: "fehlt", betragGesendet: 68.4, verbuchtDifferenz: 0, createdAt: "2026-10-31T09:00:00Z" },
      { id: "b-109", transaktionId: "t-109", status: "eingereicht", dateiId: "d-109", dateien: ["d-109"], belegBetrag: 51.9, betragGesendet: 55.1, verbuchtDifferenz: -3.2, createdAt: "2026-10-29T09:00:00Z" },
      { id: "b-102", transaktionId: "t-102", status: "geprueft", dateiId: "d-102", dateien: ["d-102"], belegBetrag: 18.6, betragGesendet: 18.6, verbuchtDifferenz: 0, createdAt: "2026-10-24T09:00:00Z" },
    ],
    bewegungen: [
      { id: "bw-1", maId: MA, betrag: -3.2, grund: "tankbeleg_differenz", createdAt: "2026-10-29T09:00:00Z" },
      { id: "bw-2", maId: MA, betrag: -4.5, grund: "tankbeleg_differenz", createdAt: "2026-09-30T09:00:00Z" },
      { id: "bw-3", maId: MA, betrag: 4.5, grund: "lohnabzug", createdAt: "2026-09-30T10:00:00Z" },
    ],
    konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  return tag(MA);
}

/** Material : 4 Positionen bei dir (8 Teile, 2 Baustellen), 1 Übergabe am Einsatzort, Verlauf (mitgenommen / Rückgabe akzeptiert / abgelehnt). */
export async function seedMaterial() {
  const { materialRepository } = await import("../material/repository.js");
  const NAME = "Dorian Hellmann";
  const art = (name, kategorie, einheit = "Stück") => materialRepository.inventarSpeichern({ rolle: "material", name, kategorie, einheit, bestand: 30, preis: 10 });
  const raus = (a, menge, baustelle, extra = {}) => materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", menge, baustelle, wer: NAME, empfaenger: NAME, empfaengerId: MA, ...extra });
  const lampe = await art("Handlampe", "werkzeug"), horn = await art("Signalhorn", "signalmittel"), funk = await art("Funkgerät", "sonstiges");
  const gitter = await art("Absperrgitter", "absperrung"), kabel = await art("Kabeltrommel 25 m", "werkzeug"), bake = await art("Absperrbake", "absperrung");
  await raus(lampe, 2, "BS-014"); await raus(horn, 1, "BS-014"); await raus(funk, 1, "BS-014"); await raus(gitter, 4, "BS-007");
  for (const [ok, grund] of [[true, "neues Foto"], [false, "Foto unscharf, bitte erneut senden"]]) {
    await raus(kabel, 1, "BS-021");
    const rg = await materialRepository.rueckgabeEinreichen({ artikelId: kabel.id, baustelle: "BS-021", menge: 1, maId: MA, maName: NAME, fotoId: "foto-" + grund.length, fotoName: "r.jpg" });
    await materialRepository.rueckgabeEntscheiden({ id: (rg.rueckgabe || rg).id, status: ok ? "akzeptiert" : "abgelehnt", wer: "MA-5", notiz: grund, rolle: "material" });
  }
  await materialRepository.bewegungBuchen({ artikelId: bake.id, typ: "ausgabe", menge: 6, baustelle: "BS-014", wer: "Lager Süd", empfaenger: NAME, empfaengerId: MA,
    uebergabeArt: "depot", zustand: "einsatzbereit", notiz: "Liegen auf LKW 7, Ladefläche hinten." });
  return MA;
}

export const DEMO_START = "Lindenallee 8, 67346 Speyer";
export const DEMO_PREIS = 1.85;

/** Meine Woche (Tank) : une Schicht « Du fährst » cette semaine, 76 km aller, 9,5 l/100 km, 1,85 €/l, tolérance 5 % → 152 km · 28,05 €. */
export async function seedWoche() {
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const { matrixSchreiben, MATRIX_ART } = await import("../einsatzsteuerung/logic.js");
  const { DISTANZ_KEY } = await import("../einsatzsteuerung/repository.js");
  const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
  const { kraftstoffRepository } = await import("../kraftstoff/repository.js");
  const { weekTagFor } = await import("../../lib/dates.js");
  const montag = new Date(); montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7)); montag.setHours(12, 0, 0, 0);
  const tag = weekTagFor(montag);
  const iso = montag.toISOString().slice(0, 10);
  const BAU = "Hafenblock 3, 67059 Ludwigshafen";
  const leer = {};
  const tagX = { gemeldet: "Dorian Hellmann", maId: MA, auto: "X", funktion: "SAKRA" };
  const week = { tag, monday: iso, blocks: [{ titles: ["BS-021 · Hafenblock", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "07:00-15:30", status: "Erfolgreich" }, leer, leer, leer, leer, leer, leer], pers: [{ perDay: [tagX, {}, {}, {}, {}, {}, {}] }] }] };
  await planungRepository.writeWeek(tag, week);
  await planungRepository.writeIndex([tag]);
  await sSet(DISTANZ_KEY, { eintraege: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DEMO_START, nach: BAU }, { km: 76, lage: "berechnet", quelle: "demo", am: iso }) });
  await fuhrparkRepository.speichern({ kennzeichen: "XX-JB 107", name: "VW Crafter", typ: "auto", verbrauch: 9.5, rolle: "master" });
  await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 5, akteur: "demo", rolle: "master" });
  return tag;
}
