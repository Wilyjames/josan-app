// B3 · données de démonstration LOCALES (?dev=ma, mode démo) = celles des images de la palette de Wilfrid
// (maquettes/palette/ecrans/tank.png). Écrites par les magasins du dépôt (state:fuelreq), jamais par un SQL.
import { sSet, sGet, setDemo } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";

const MA = "ma-13";
const tag = (iso) => iso;
const A = (id, nummer, extra) => ({ id, nummer, maId: MA, name: "MA-13", hinRueck: true, ...extra });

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
    verbrauchRegeln: { wegToleranzProzent: 5 },   // Weg-Toleranz 5 % (les images) : 76 km aller → 152 km · 28,05 €
  });
  return tag(MA);
}

/** Material : 4 Positionen bei dir (8 Teile, 2 Baustellen), 1 Übergabe am Einsatzort, Verlauf (mitgenommen / Rückgabe akzeptiert / abgelehnt). */
export async function seedMaterial() {
  const { materialRepository } = await import("../material/repository.js");
  const NAME = "MA-13";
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
  { // l'image ne montre, pour la Kabeltrommel, que les deux lignes de Prüfung (pas les deux sorties qui les précèdent)
    const { sGet: lies, sSet: schreibe } = await import("../../lib/storage.js"); const { MATERIAL_KEY } = await import("../material/repository.js");
    const M = await lies(MATERIAL_KEY, null);
    if (M && Array.isArray(M.bewegungen)) await schreibe(MATERIAL_KEY, { ...M, bewegungen: M.bewegungen.filter((b) => !(b.artikelId === kabel.id && b.typ === "ausgabe")) });
  }
  await materialRepository.bewegungBuchen({ artikelId: bake.id, typ: "ausgabe", menge: 6, baustelle: "BS-014", wer: "Lager Süd", empfaenger: NAME, empfaengerId: MA,
    uebergabeArt: "depot", zustand: "einsatzbereit", notiz: "Liegen auf LKW 7, Ladefläche hinten." });
  return MA;
}

export const DEMO_START = "Lindenallee 8, 67346 Speyer";
export const DEMO_PREIS = 1.85;

/** Le véhicule de l'image (XX-JB 107, 9,5 l/100 km) est celui de MA-13 : useVerbrauchsWochen le choisit par mitarbeiterId.
 *  La Zuordnung exige un Führerschein : une fiche de démonstration est posée dans le magasin Fuhrpark (démo seulement). */
async function fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz) {
  const S = (await sGet(FUHRPARK_KEY, null)) || {};
  await sSet(FUHRPARK_KEY, { ...S, fuehrerscheine: { ...(S.fuehrerscheine || {}), [MA]: { nummer: "DEMO-0001", gueltigBis: "2030-01-01" } } });
  await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA, mitarbeiterName: "MA-13", akteur: "demo", rolle: "master" });
}

/** Meine Woche (Tank) : une Schicht « Du fährst » cette semaine, 76 km aller, 9,5 l/100 km, 1,85 €/l, tolérance 5 % → 152 km · 28,05 €. */
export async function seedWoche() {
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const { matrixSchreiben, MATRIX_ART } = await import("../einsatzsteuerung/logic.js");
  const { DISTANZ_KEY } = await import("../einsatzsteuerung/repository.js");
  const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
  const { kraftstoffRepository } = await import("../kraftstoff/repository.js");
  const { weekTagFor } = await import("../../lib/dates.js");
  const montag = new Date("2026-11-09T12:00:00"); // les images de la palette : Mo., 09.11.2026 (KW 46)
  const tag = weekTagFor(montag);
  const iso = montag.toISOString().slice(0, 10);
  const BAU = "Hafenblock 3, 67059 Ludwigshafen";
  const leer = {};
  const tagX = { gemeldet: "MA-13", maId: MA, auto: "X", funktion: "SAKRA" };
  const week = { tag, monday: iso, blocks: [{ titles: ["BS-021 · Hafenblock", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "07:00-15:30", status: "Erfolgreich" }, leer, leer, leer, leer, leer, leer], pers: [{ perDay: [tagX, {}, {}, {}, {}, {}, {}] }] }] };
  await planungRepository.writeWeek(tag, week);
  await planungRepository.writeIndex([tag]);
  await sSet(DISTANZ_KEY, { eintraege: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DEMO_START, nach: BAU }, { km: 76, lage: "berechnet", quelle: "demo", am: iso }) });
  const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-JB 107", name: "VW Crafter", typ: "auto", verbrauch: 9.5, rolle: "master" });
  { const { FUHRPARK_KEY } = await import("../fuhrpark/repository.js"); await fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz).catch((e) => console.error("seedPalette.maB3 fuhrpark", e && e.message)); }
  await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 5, akteur: "demo", rolle: "master" });
  return tag;
}

// ── Fragment du monde « palette » (?dev=ma&welt=palette, DEV seulement ; assemblé par ma-design/seedPalette.js) ──
// Tank / Material : les magasins se remplissent par les dépôts du mode démo, jamais par un SQL ni en production.
// Plan KW 46 : pas de dépôt (le rôle « mitarbeiter » n'a pas le droit d'écrire l'Einsatztabelle) — on pose « Du fährst » sur la
// ligne de MA-13 du lundi, dans le monde. En dernier (95) : la semaine est celle du fragment Heute (90), on n'y ajoute que ce drapeau.
export const reihenfolge = 95;
const BAU_PALETTE = "Hafenblock 3, 67059 Ludwigshafen";
export default function maB3Fragment(welt, h) {
  if (welt && welt.stammdaten) welt.stammdaten.preis = DEMO_PREIS;   // 1,85 €/l comme sur l'image
  if (h && h.person) h.person({ id: MA, name: "MA-13", start: DEMO_START });   // l'adresse de départ de la matrice de distances
  const ma13 = welt && welt.stammdaten && (welt.stammdaten.mitarbeiter || []).find((x) => x && x.id === MA);
  if (ma13 && !ma13.start) ma13.start = DEMO_START;   // la personne existe déjà (fragment Heute) : on n'y ajoute que l'adresse
  if (h && h.woche) {
    const kw46 = h.woche("2026-11-09"); const bl = (kw46.blocks || [])[0];
    if (bl) {
      if (!bl.addr) bl.addr = BAU_PALETTE;
      const zeile = (bl.pers || []).find((r) => r && r.perDay && r.perDay[0] && r.perDay[0].gemeldet === "MA-13");
      if (zeile) zeile.perDay[0] = { ...zeile.perDay[0], auto: "X" };
    }
  }
  if (typeof window === "undefined") return;
  // L'App bascule le mode démo à son premier rendu (setDemo efface alors ce que la démo avait écrit, storage.js) :
  // on sème donc une fois l'App installée, puis on fait relire les écrans.
  setTimeout(() => (async () => {
    setDemo(true); await seedTank(); await seedMaterial();
    const { sSet: set } = await import("../../lib/storage.js"); const { matrixSchreiben, MATRIX_ART } = await import("../einsatzsteuerung/logic.js");
    const { DISTANZ_KEY } = await import("../einsatzsteuerung/repository.js");
    await set(DISTANZ_KEY, { eintraege: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DEMO_START, nach: BAU_PALETTE }, { km: 76, lage: "berechnet", quelle: "demo", am: "2026-11-09" }) });
    const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-JB 107", name: "VW Crafter", typ: "auto", verbrauch: 9.5, rolle: "master" });
    { const { FUHRPARK_KEY } = await import("../fuhrpark/repository.js"); await fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz).catch((e) => console.error("seedPalette.maB3 fuhrpark", e && e.message)); }
    const { queryClient } = await import("../../data/queryClient.js"); await queryClient.invalidateQueries();   // les écrans déjà montés relisent
  })().catch((e) => console.error("seedPalette.maB3", e && e.message)), 2000);
}
