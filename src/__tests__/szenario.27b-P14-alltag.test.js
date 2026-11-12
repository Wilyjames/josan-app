// ============================================================
//  BLOC 27b — P14 : LA VIE QUOTIDIENNE (Wortlaut 84)
//  « 100 autres scenarios different qui simulent l interaction de tout
//  les modules dans l utilisation de l app dans la VIE QUOTIDIENNE »
//
//  100 scénarios : les journées réelles de l'entreprise — plusieurs
//  profils et Mitarbeiter en même temps, les circuits de bout en bout,
//  chaque histoire traverse AU MOINS deux modules.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import {
  emptyBlock, weekEinsaetze, allEinsaetze, computeWeek, setDurchfuehrung, setBestaetigungsTor,
  buildAbsences, isAbsent, nextShifts, weekAuslastung,
} from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd } from "../lib/lohn.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { schichtStatusSpur } from "../lib/planspur.js";
import { planNachricht, planEmpfaenger } from "../lib/planNachricht.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { kanalRepository } from "../modules/ln/kanalRepository.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { lohnRepository } from "../modules/lohn/repository.js";
import { nachweisMonat } from "../modules/lohn/nachweis.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { nichtPlanbar, urlaubRest } from "../modules/verwaltung/logic.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { stellungnahmenFuerBaustelle } from "../modules/notation/logic.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { ueberwachung, todoZusammenfassung } from "../modules/koordination/logic.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { hatGelesen } from "../modules/anschlaege/logic.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import { postfachBaustellen, postfachLn, postfachMaterial } from "../modules/dateien/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { schichtTeam, direktKonvId } from "../modules/chat/logic.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";
import { baustellenBasis } from "../modules/statistik/logic.js";
import {
  schichtZuweisungNotif, zuweisungStatusNotif, stornoNotifikationen, materialGeplantNotif,
} from "../modules/notifications/ereignisse.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const MONAT = "2026-08";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const ALLE = [ANNA, BERND, CARLA];
const maIdVon = (name) => (ALLE.find((m) => m.name === name) || {}).id || null;
const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheSd() {
  return normSd({
    mitarbeiter: ALLE.map((m, i) => ({ ...m, sprache: "de", tel: "49151000000" + i })),
    loehne: Object.fromEntries(ALLE.map((m) => [m.id, { "150 SA": 20, "200 ARB": 18 }])),
    verbrauch: 7.5, verbrauchBus: 12,
  });
}
/** Deux chantiers, 5 jours — Anna+Bernd à Speyer, Carla à Karlsruhe. */
function macheWoche() {
  const orte = [
    { titel: "Speyer Bf", anr: "A-4711", leute: [ANNA, BERND] },
    { titel: "Karlsruhe Gbf", anr: "A-4712", leute: [CARLA] },
  ];
  const blocks = orte.map((o) => {
    const b = emptyBlock();
    b.addr = `Adresse ${o.titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = o.titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: o.anr,
        tp: "Parkplatz", ap: "Herr Klein · 0170 111" };
    }
    b.pers = o.leute.map((m) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? (m === ANNA ? "150 SA" : "200 ARB") : "",
        gemeldet: d < 5 ? m.name : "", abgerechnet: "", auto: d === 0 && m === ANNA ? "X" : "" })),
    }));
    return b;
  });
  return { tag: TAG, monday: MONTAG, blocks };
}
const schichtVon = (week, name, bi, d) =>
  weekEinsaetze(week).find((e) => e.name === name && e.block === bi && e.tag === d);
const antworte = (week, e, name, status, extra = {}) => bestaetigungRepository.antwort({
  tag: TAG, name, schichtKey: sKey(e), status,
  snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [], ...extra });
const statusKarte = async (week) => {
  const d = await bestaetigungRepository.list(TAG);
  return wochenStatus(week, d.conf, d.conf2);
};
const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));
const alleBestaetigt = (E) => new Map(E.map((e) => [e.id, { st: "bestaetigt" }]));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
  setBestaetigungsTor(null);
  setVerlaufAkteur(null);
});

// ============================================================
//  A · LE MATIN DE LA DISPOSITION (10)
// ============================================================
describe("A · le matin de la Disposition", () => {
  it("A1 · 7h00 : la semaine est en place, 15 Einsätze, chacun sait où aller", () => {
    const week = macheWoche();
    expect(weekEinsaetze(week)).toHaveLength(15);
    expect(computeWeek(week).schichten).toBe(15);
  });
  it("A2 · 7h05 : le plan part par WhatsApp — un message par personne planifiée", () => {
    const week = macheWoche();
    expect(planEmpfaenger(weekEinsaetze(week)).sort()).toEqual([ANNA.name, BERND.name, CARLA.name].sort());
  });
  it("A3 · 7h10 : Anna confirme depuis son téléphone — le tableau passe au vert", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, ANNA.name, 0, 0), ANNA.name, "bestaetigt");
    expect((await statusKarte(week)).get(schichtVon(week, ANNA.name, 0, 0).id).st).toBe("bestaetigt");
  });
  it("A4 · 7h12 : la réponse d'Anna atteint l'Einsatzleitung — en info, pas en alerte", async () => {
    await notificationsRepository.sende({ ...zuweisungStatusNotif({
      name: ANNA.name, status: "bestaetigt", baustelle: "Speyer Bf" }), id: "morgen-a4" });
    const n = (await glockeDispo("einsatzleiter")).find((x) => x.id === "morgen-a4");
    expect(n.prioritaet).toBe("info");
  });
  it("A5 · 7h20 : Bernd refuse (voiture en panne) — l'alerte est wichtig et motivée", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, BERND.name, 0, 0), BERND.name, "abgelehnt", { grund: "Auto kaputt" });
    await notificationsRepository.sende({ ...zuweisungStatusNotif({
      name: BERND.name, status: "abgelehnt", baustelle: "Speyer Bf", grund: "Auto kaputt" }), id: "morgen-a5" });
    const n = (await glockeDispo("einsatzleiter")).find((x) => x.id === "morgen-a5");
    expect(n.prioritaet).toBe("wichtig");
    expect(n.text).toContain("Auto kaputt");
  });
  it("A6 · 7h25 : la panne de Bernd part AUSSI au Fuhrpark — chacun son domaine", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 7", typ: "auto", tuevBis: "2027-01-01" });
    await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: BERND.id, maName: BERND.name, beschreibung: "Anlasser tot" });
    expect((await glockeDispo("fuhrpark")).some((x) => /panne|Fahrzeug/i.test(txt(x)))).toBe(true);
    expect((await glockeDispo("lnb")).some((x) => /Anlasser tot/.test(txt(x)))).toBe(false);
  });
  it("A7 · 7h30 : Carla est remplacée — la nouvelle recrue est notifiée, pas l'ancienne", async () => {
    await notificationsRepository.sende({ ...schichtZuweisungNotif(BERND.id, "Karlsruhe Gbf"), id: "morgen-a7" });
    expect((await glockeMa(BERND.id)).some((x) => x.id === "morgen-a7")).toBe(true);
    expect((await glockeMa(CARLA.id)).some((x) => x.id === "morgen-a7")).toBe(false);
  });
  it("A8 · 7h40 : relance groupée des retardataires — comptée, tracée", async () => {
    expect(await rueckRepository.erinnern(TAG, [BERND.name, CARLA.name])).toBe(2);
  });
  it("A9 · 7h45 : la charge de la semaine se lit AVANT de sur-planifier", () => {
    const week = macheWoche();
    const last = weekAuslastung(week);
    expect(last[namensSchluessel(ANNA.name)]).toBeGreaterThan(0); // n°345
  });
  it("A10 · 7h55 : chaque changement de statut du matin est déjà au Verlauf", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung", rolle: "einsatzleiter" });
    const week = macheWoche();
    await schichtStatusSpur({ week, bi: 1, d: 0, alt: "geplant", neu: "Storniert", grund: "Kunde absagt" });
    const [e] = await verlaufListe("planung");
    expect(e.nachher).toBe("Storniert");
    expect(e.akteur).toBe("Einsatzleitung");
  });
});

// ============================================================
//  B · LA JOURNÉE DU CHANTIER (10)
// ============================================================
describe("B · la journée du chantier", () => {
  it("B1 · 6h45 : Anna fait son check-in — à l'heure, aucune pénalité", async () => {
    const ci = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z1", mitarbeiterId: ANNA.id, startIso: new Date().toISOString(), baustelle: "Speyer Bf" });
    expect(ci.minuten).toBeLessThanOrEqual(5);
    const note = await notationRepository.uebersicht();
    expect(note.bewertungEreignisse.filter((e) => e.mitarbeiterId === ANNA.id && e.delta < 0)).toHaveLength(0);
  });
  it("B2 · 6h50 : le salon du Schicht s'anime — l'équipe se coordonne", async () => {
    const week = macheWoche();
    const team = schichtTeam(week, 0, 0).map((x) => x.name || x);
    expect(team).toContain(BERND.name);
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Bin am Parkplatz", vonId: ANNA.id, vonName: ANNA.name });
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m2", text: "Komme", vonId: BERND.id, vonName: BERND.name });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(2);
  });
  it("B3 · 8h00 : le matériel planifié par l'EL attend déjà — le profil Material a été prévenu", async () => {
    const week = macheWoche();
    week.blocks[0].mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", standort: "Lager" }];
    expect(postfachMaterial(week, 0)).toHaveLength(1);
    await notificationsRepository.sende({ ...materialGeplantNotif("Speyer Bf"), id: "tag-b3" });
    expect((await glockeDispo("material")).some((x) => x.id === "tag-b3")).toBe(true);
  });
  it("B4 · 8h15 : la sortie du matériel — l'accusé d'Anna engage sa responsabilité", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Funkgerät X", bestand: 5, kategorie: "Funk" });
    const bew = await materialRepository.bewegungBuchen({
      artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot" });
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).empfangBestaetigtTs).toBeTruthy();
  });
  it("B5 · 10h00 : une pièce est défectueuse — Teilannahme documentée, le reste repart", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Lampe Y", bestand: 5, kategorie: "Licht" });
    const bew = await materialRepository.bewegungBuchen({
      artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot" });
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, {
      annahme: "teilweise", mengeErhalten: 2, notiz: "eine defekt", zustand: "defekt", maengel: "Glas gebrochen" });
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.some((b) => b.quelle === "teilannahme" && b.zustand === "defekt")).toBe(true);
  });
  it("B6 · 12h00 : photos du chantier dans SON dossier — pas ailleurs", async () => {
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "f1", fileId: "x1", name: "zugang.jpg", von: ANNA.name });
    const fotos = await dateienRepository.fotosList();
    expect(fotos[`${TAG}|0`]).toHaveLength(1);
    expect(fotos[`${TAG}|1`]).toBeUndefined();
  });
  it("B7 · 15h10 : la Sakra dépose le LN du jour, avec sa période réelle", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln-mo", fname: "LN_Mo.jpg", wer: ANNA.name, quelle: "ma",
      zeitraum: { von: "06:45", bis: "15:10" } });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect(ln.zeitraum.von).toBe("06:45");
  });
  it("B8 · 15h20 : le LN est déjà au Datencenter — classé, retrouvable", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list() });
    expect(dok.some((d) => d.dateiId === "f-ln" && d.kategorie === "ln")).toBe(true);
  });
  it("B9 · 16h00 : l'Einsatzleitung constate la journée FAITE — d'un geste pour tout le chantier", async () => {
    const week = macheWoche();
    const speyer = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === 0);
    const n = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung",
      eintraege: speyer.map((e) => ({ name: e.name, schichtKey: sKey(e) })) });
    expect(n.anzahl).toBe(speyer.length);
  });
  it("B10 · 16h05 : le dossier du chantier raconte la journée — LN, photos, matériel", async () => {
    const week = macheWoche();
    week.blocks[0].mat = [{ tag: 0, name: "ATWS", menge: "2", standort: "Lager" }];
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "f1", fileId: "x1", name: "vorher.jpg" });
    const kaesten = postfachBaustellen([week]);
    expect(kaesten.length).toBeGreaterThanOrEqual(2);
    expect(postfachLn(week, 0, await lnRepository.list()).tage.find((t) => t.d === 0).lnDatei).toBe("f-ln");
    expect(postfachMaterial(week, 0)).toHaveLength(1);
  });
});

// ============================================================
//  C · L'ARGENT ROULE — KRAFTSTOFF DE BOUT EN BOUT (10)
// ============================================================
describe("C · l'argent roule — le carburant de bout en bout", () => {
  const bisTransaktion = async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
      umwege: [{ ziel: "Lager Karlsruhe", grund: "Material abholen", km: 18 }] });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "Route geprüft", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    return { anfrage: a, tx: u.anfragen.find((x) => x.id === a.id).transaktion };
  };
  it("C1 · Anna demande AVANT de partir — adresse exacte, Umweg expliqué", async () => {
    const { anfrage } = await bisTransaktion();
    expect(anfrage.umwege[0].grund).toBe("Material abholen");
  });
  it("C2 · le gestionnaire accepte — les DEUX montants restent lisibles", async () => {
    await bisTransaktion();
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0];
    expect(neu.betragGeschaetzt).toBe(50);
    expect(neu.betragFreigegeben).toBe(50);
  });
  it("C3 · en route, un doute — le chat de LA transaction règle ça en direct", async () => {
    const { tx } = await bisTransaktion();
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "ma", name: ANNA.name, text: "Umleitung wegen Sperrung — ok?" });
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "leitstand", name: "Kraftstoff", text: "Ok, dokumentiert" });
    expect((await kraftstoffRepository.leitstand()).chats.filter((c) => c.transaktionId === tx.id)).toHaveLength(2);
  });
  it("C4 · le soir : Tankbeleg 38 € pour 50 € — la dette de 12 € est posée, une fois", async () => {
    const { tx } = await bisTransaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo).toBe(-12);
  });
  it("C5 · le contrôle du Beleg corrige à 42 € — seul l'écart bouge", async () => {
    const { tx } = await bisTransaktion();
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 42, bearbeiter: "Kraftstoff" });
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo).toBe(-8);
  });
  it("C6 · le Beleg rattaché à SON chantier — les coûts remontent au Statistiker", async () => {
    const { tx } = await bisTransaktion();
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    await lnManagementRepository.tankbelegZuordnen({
      belegId: r.beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: "Kraftstoff" });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[r.beleg.id].baustelleKey).toBe(`${TAG}|0`);
  });
  it("C7 · la dette ne touche JAMAIS le salaire du mois", async () => {
    const { tx } = await bisTransaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    expect(res.rows.find((r2) => r2.name === ANNA.name).brutto).toBeGreaterThan(0);
  });
  it("C8 · la Rückzahlung exigée — Anna reçoit un KRITISCH, le dossier reste ouvert", async () => {
    const { anfrage, tx } = await bisTransaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 12, grund: "Beleg unter Auszahlung", bearbeiter: "Kraftstoff" });
    const n = (await glockeMa(ANNA.id)).find((x) => x.typ === "kraftstoff_rueckzahlung");
    expect(n.prioritaet).toBe("kritisch");
  });
  it("C9 · la conso du chantier n'est jamais gratuite chez le Statistiker (fuelBy)", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const fuelBy = Object.fromEntries(E.map((e) => [e.id, 20]));
    const bs = baustellenBasis({ einsaetze: E, lohnBy: {}, fuelBy, periode: "jahr", ankerIso: new Date("2026-08-05") });
    expect(bs.get("Speyer Bf").kraftstoffCt).toBeGreaterThan(0);
  });
  it("C10 · deux MA demandent au même instant — le Leitstand voit les deux, aucun perdu", async () => {
    await Promise.all([
      kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100, betragGeschaetzt: 40 }),
      kraftstoffRepository.einreichen({ maId: BERND.id, name: BERND.name, zielAdresse: "Talstr. 4, Homburg", km: 80, betragGeschaetzt: 35 }),
    ]);
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(2);
  });
});

// ============================================================
//  D · LES PAPIERS DE L'ENTREPRISE (10)
// ============================================================
describe("D · les papiers — documents, verrous, DSGVO", () => {
  it("D1 · un document Pflicht expire → le MA sort de la planification, motif nommé", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Aufenthaltstitel", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: CARLA.id, typId: typ.id, ablaufAm: "2020-01-01" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "Verwaltung" });
    const vw = await verwaltungRepository.uebersicht();
    const g = nichtPlanbar([CARLA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(g.map((x) => x.id)).toContain(CARLA.id);
    expect(g[0].gruende[0].typName).toBe("Aufenthaltstitel");
  });
  it("D2 · la Verwaltung renouvelle → Carla redevient planifiable le jour même", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Aufenthaltstitel", pflicht: true });
    const alt = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: CARLA.id, typId: typ.id, ablaufAm: "2020-01-01" });
    await verwaltungRepository.dokumentPruefen({ id: alt.id, status: "geprueft", akteur: "Verwaltung" });
    const neu = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: CARLA.id, typId: typ.id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentPruefen({ id: neu.id, status: "geprueft", akteur: "Verwaltung" });
    const vw = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar([CARLA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)).toHaveLength(0);
  });
  it("D3 · le médical s'ouvre — mais CHAQUE regard est loggé (DSGVO)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Psych. Untersuchung", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2027-01-01", dateiId: "f-med" });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "Verwaltung" });
    expect((await verwaltungRepository.uebersicht()).medizinischZugriffe).toHaveLength(1);
  });
  it("D4 · le congé d'Anna : approuvé par la Verwaltung, mais le PLAN attend l'Einsatzleitung", async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: ANNA.id, antragId: "u-1", von: "2026-08-10", bis: "2026-08-11", akteur: "Verwaltung" });
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "u-1", maId: ANNA.id, maName: ANNA.name, von: "2026-08-10", bis: "2026-08-11" });
    const offen = await verwaltungRepository.einsatzFreigaben();
    expect(offen.find((f) => f.antragId === "u-1").status).toBe("offen");
    const e = await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "u-1", status: "freigegeben", akteur: "Einsatzleitung" });
    expect(e.entschiedenVon).toBe("Einsatzleitung");
  });
  it("D5 · le solde de congés reste juste après l'aller-retour storno", async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: ANNA.id, antragId: "u-2", von: "2026-08-10", bis: "2026-08-12", akteur: "V" });
    await verwaltungRepository.urlaubStornieren({ maId: ANNA.id, antragId: "u-2", akteur: "V", grund: "Banc: geprüfte Löschung" });
    const vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-08-05"))).toBe(30);
  });
  it("D6 · l'absence APPROUVÉE bloque le jour dans l'assistant de planification", () => {
    const abs = buildAbsences([{ typ: "urlaub", status: "genehmigt", name: ANNA.name, von: "2026-08-10", bis: "2026-08-11", art: "Urlaub" }]);
    expect(isAbsent(abs, ANNA.name, new Date("2026-08-10"))).toBeTruthy();
    expect(isAbsent(abs, ANNA.name, new Date("2026-08-12"))).toBeFalsy();
  });
  it("D7 · le Vorschuss d'Anna : demandé le matin, tranché l'après-midi, notifié le soir", async () => {
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200, grund: "August" });
    await sonstigeAntraegeRepository.antragBearbeiten({ id: vs.id, status: "genehmigt", notiz: "mit Lohn", bearbeitetVon: "Lohn" });
    const n = (await glockeMa(ANNA.id)).find((x) => x.typ === "antrag_entschieden");
    expect(n).toBeTruthy();
  });
  it("D8 · le PSA livré monte le stock ET finit chez le Statistiker — sans double saisie", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Warnweste", bestand: 10, mindest: 5 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 5, betrag: 150 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.psaArtikel.find((x) => x.id === a.id).bestand).toBe(15);
    expect(vw.kostenPositionen.filter((k) => k.quelleId === b.id)).toHaveLength(1);
  });
  it("D9 · l'annonce du jour au Schwarzes Brett — lue et comptée", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Helmpflicht", text: "Ab sofort", zielgruppe: ["ma"], von: "Teamleiter", vonRolle: "teamleiter" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: ANNA.id });
    expect(hatGelesen(await anschlaegeRepository.lesungen(), anschlag.id, ANNA.id)).toBe(true);
  });
  it("D10 · deux services écrivent leurs papiers au même instant — rien ne s'écrase", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "T" });
    await Promise.all([
      verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2027-01-01" }),
      verwaltungRepository.schulungSpeichern({ mitarbeiterId: BERND.id, thema: "SiPo", von: "2026-08-10" }),
    ]);
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.maDokumente).toHaveLength(1);
    expect(vw.schulungen).toHaveLength(1);
  });
});

// ============================================================
//  E · VÉHICULES EN MOUVEMENT (10)
// ============================================================
describe("E · véhicules en mouvement", () => {
  it("E1 · le matin : GG-JS 1 passe à Anna — période ouverte, auteur connu", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", verbrauch: "7.5", tuevBis: "2027-06-01" });
    // P1-033 (décision le propriétaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-08-03", bis: null, akteur: "Fuhrpark" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.zuordnungen.filter((z) => !z.bis)).toHaveLength(1);
  });
  it("E2 · la prise en main est protocolée — km, état, signature", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-06-01" });
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "FS-A", klasse: "B", gueltigBis: "2030-01-01", geprueftVon: "Fuhrpark" });
    const p = await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "uebernahme", maId: ANNA.id, maName: ANNA.name,
      km: 42000, zustand: "gut", unterschriftId: "sig", bedingungenOk: true, schaedenUebernahme: true, wer: "Fuhrpark" });
    expect((await fuhrparkRepository.uebersicht()).protokolle.some((x) => x.id === p.id)).toBe(true);
  });
  it("E3 · le TÜV proche est signalé AVANT que ça bloque", async () => {
    const inTagen = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 2", typ: "auto", tuevBis: inTagen(15) });
    const { wartungFaellig } = await import("../modules/fuhrpark/logic.js");
    expect(wartungFaellig((await fuhrparkRepository.uebersicht()).fahrzeuge).map((x) => x.fahrzeug.id)).toContain(fz.id);
  });
  it("E4 · la panne en route : signalée par le MA → chiffrée → direction → réparée", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 3", typ: "auto", tuevBis: "2027-06-01" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Kupplung rutscht" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 650 });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "erledigt" });
    const ev = (await fuhrparkRepository.uebersicht()).ereignisse.find((e) => e.id === p.id);
    expect(ev.panneStatus).toBe("erledigt");
    expect(ev.kosten).toBe(650);
  });
  it("E5 · le MA sans voiture demande un véhicule — le Fuhrpark répond, le dossier se ferme", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: BERND.id, maName: BERND.name, grund: "Schicht ohne Auto" });
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: a.id, antwort: "GG-JS 3 ab Dienstag" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeugAnfragen.filter((x) => x.status !== "erledigt")).toHaveLength(0);
  });
  it("E6 · les coûts du véhicule (leasing, Steuer) restent par véhicule — le Statistiker sommera juste", async () => {
    const f1 = await fuhrparkRepository.speichern({ kennzeichen: "GG-A", typ: "auto", tuevBis: "2027-06-01" });
    const f2 = await fuhrparkRepository.speichern({ kennzeichen: "GG-B", typ: "auto", tuevBis: "2027-06-01" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f1.id, art: "leasing", betrag: 199, datum: "2026-08-01" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f2.id, art: "kfz_steuer", betrag: 320, datum: "2026-08-01" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === f1.id).reduce((s, k) => s + k.betrag, 0)).toBe(199);
  });
  it("E7 · le carburant du Bus n'est pas celui de l'Auto — la conso réglée le dit", () => {
    const sd = macheSd();
    expect(sd.verbrauch).toBe(7.5);
    expect(sd.verbrauchBus).toBe(12);
  });
  it("E8 · l'Anfrage carburant nomme le véhicule — Auto ou Bus, deux calculs", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120, betragGeschaetzt: 80, fahrzeugTyp: "bus" });
    expect(a.fahrzeugTyp).toBe("bus");
  });
  it("E9 · la restitution ferme la boucle — km cohérents, deux protocoles au dossier", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-06-01" });
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "FS-A", klasse: "B", gueltigBis: "2030-01-01", geprueftVon: "Fuhrpark" });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "uebernahme", maId: ANNA.id, maName: ANNA.name,
      km: 42000, zustand: "gut", unterschriftId: "s1", bedingungenOk: true, schaedenUebernahme: true, wer: "Fuhrpark" });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "rueckgabe", maId: ANNA.id, maName: ANNA.name,
      km: 42480, zustand: "gut", unterschriftId: "s2", bedingungenOk: true, schaedenUebernahme: true, wer: "Fuhrpark" });
    const [p1, p2] = (await fuhrparkRepository.uebersicht()).protokolle;
    expect(p2.km).toBeGreaterThanOrEqual(p1.km);
  });
  it("E10 · deux gestes Fuhrpark au même instant — les deux survivent", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-06-01" });
    await Promise.all([
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-08-01" }),
      fuhrparkRepository.ereignisSpeichern({ fahrzeugId: fz.id, typ: "wartung", datum: "2026-08-05", beschreibung: "Ölwechsel", wer: "Fuhrpark" }),
    ]);
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten).toHaveLength(1);
    expect(fp.ereignisse).toHaveLength(1);
  });
});

// ============================================================
//  F · LA COORDINATION DU TEAMLEITER (10)
// ============================================================
describe("F · la coordination du Teamleiter", () => {
  it("F1 · 8h00 : il assigne la tournée des tâches — chaque service est prévenu", async () => {
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Inventur ATWS", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "fuhrpark", titel: "TÜV-Liste prüfen", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    expect((await glockeDispo("material")).some((n) => n.typ === "aufgabe_zugewiesen")).toBe(true);
    expect((await glockeDispo("fuhrpark")).some((n) => n.typ === "aufgabe_zugewiesen")).toBe(true);
  });
  it("F2 · 9h00 : le Material propose SON organisation — le Teamleiter la voit revenir", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Inventur", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-08-07T00:00:00Z" });
    expect((await glockeDispo("teamleiter")).some((n) => n.typ === "aufgabe_organisation")).toBe(true);
  });
  it("F3 · 12h00 : le résumé du Teamleiter tombe juste — ouvert / überfällig / kritisch", async () => {
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", prioritaet: "kritisch", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: "2026-08-01T00:00:00Z" });
    await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "B", quelle: "selbst" });
    const z = todoZusammenfassung((await koordinationRepository.uebersicht()).todos, new Date("2026-08-05"));
    expect(z.gesamt).toBe(2);
    expect(z.offen).toBe(2);
    expect(z.ueberfaellig).toBe(1);
    expect(z.kritisch).toBe(1);
  });
  it("F4 · 15h00 : erledigt → le Teamleiter contrôle et pose l'Endabnahme", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Inventur", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "material" });
    const g = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    expect(g.geprueftVon).toBe("teamleiter");
    expect(g.statusVerlauf.map((x) => x.nach)).toEqual(["erledigt", "geprueft"]);
  });
  it("F5 · un incident chantier → Stellungnahme — le fautif s'explique, le chantier s'en souvient", async () => {
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Material vergessen", text: "…", verursacher: [BERND.id], erstelltVon: "Teamleiter" });
    expect((await glockeMa(BERND.id)).some((x) => /Stellungnahme/i.test(txt(x)))).toBe(true);
    const no = await notationRepository.uebersicht();
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf")).toHaveLength(1);
  });
  it("F6 · l'Überwachung du soir : ce qui traîne se voit, ce qui est fait est sorti", async () => {
    const t1 = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "B", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoStatus({ id: t1.id, status: "erledigt" });
    const u = ueberwachung((await koordinationRepository.uebersicht()).todos, new Date("2026-08-05"));
    expect(u.find((x) => x.titel === "A").offen).toBe(false);
    expect(u.find((x) => x.titel === "B").offen).toBe(true);
  });
  it("F7 · la tâche bloquée le dit TOUT DE SUITE — et repart quand ça se débloque", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    // 30.09.2026 · D5 — LE MOTIF DU BLOCAGE EST DÛ ICI AUSSI (règle de D2,
    // `todo/aufgabe.js` : « Ohne Grund wird keine Aufgabe blockiert »). Le banc
    // passe le motif ; la garde ne s'affaiblit pas pour lui faire place.
    await koordinationRepository.todoStatus({ id: t.id, status: "blockiert", wer: "material",
      blockGrund: "Lieferung steht aus" });
    const wieder = await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "material" });
    expect(wieder.statusVerlauf.map((x) => x.nach)).toEqual(["blockiert", "in_arbeit"]);
  });
  it("F8 · le fil de la tâche remplace les appels — question, réponse, tout est écrit", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Stand?" });
    await koordinationRepository.todoNachricht({ id: t.id, von: "material", text: "Halb durch." });
    const neu = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(neu.nachrichten).toHaveLength(2);
  });
  it("F9 · l'escalade LN atteint le Teamleiter le jour même — 2e refus = son affaire", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-x", fname: "x.jpg", wer: ANNA.name, quelle: "ma" });
    let lnState = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], grundId: "unleserlich", note: "1",
      akteur: "LNB", baustelle: "Speyer Bf", wer: ANNA.name, maId: ANNA.id, sprache: "de" });
    lnState = await lnRepository.list();
    _resetDemo();
    const r2 = await lnManagementRepository.ablehnen({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], grundId: "falsche_baustelle", note: "2",
      akteur: "LNB", baustelle: "Speyer Bf", wer: ANNA.name, maId: ANNA.id, sprache: "de" });
    expect(r2.eskalation).toBe(true);
    expect((await glockeDispo("teamleiter")).some((x) => /Eskalation/i.test(txt(x)))).toBe(true);
  });
  it("F10 · deux profils déposent leurs tâches au même instant — la liste est complète", async () => {
    await Promise.all([
      koordinationRepository.todoSpeichern({ besitzerRolle: "material", titel: "A", quelle: "selbst" }),
      koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "B", quelle: "selbst" }),
    ]);
    expect((await koordinationRepository.uebersicht()).todos).toHaveLength(2);
  });
});

// ============================================================
//  G · ABSENCES & REMPLACEMENTS (10)
// ============================================================
describe("G · absences & remplacements — la journée qui change", () => {
  it("G1 · 6h30 : Anna se déclare malade — le vert de sa semaine saute là où elle était planifiée", async () => {
    const week = macheWoche();
    const alle = weekEinsaetze(week).filter((e) => e.name === ANNA.name && e.wirk.zaehlt);
    await bestaetigungRepository.wocheBestaetigen({
      tag: TAG, name: ANNA.name,
      faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) })), alleSchichten: [] });
    const abgleich = await rueckRepository.abwesenheitAbgleichen({
      week, maId: maIdVon,
      istAbwesend: (name, id, tagIso) => (name === ANNA.name && tagIso === "2026-08-04" ? "Krank" : null) });
    expect(abgleich.faelle).toHaveLength(1);
    const di = schichtVon(week, ANNA.name, 0, 1);
    expect((await statusKarte(week)).get(di.id).st).not.toBe("bestaetigt");
  });
  it("G2 · 6h45 : le remplaçant est notifié — il voit sa nouvelle Schicht avant de confirmer", async () => {
    const week = macheWoche();
    week.blocks[0].pers[0].perDay[1].gemeldet = CARLA.name;
    await notificationsRepository.sende({ ...schichtZuweisungNotif(CARLA.id, "Speyer Bf"), id: "ers-g2" });
    expect((await glockeMa(CARLA.id)).some((x) => x.id === "ers-g2")).toBe(true);
    const shifts = nextShifts({ weeks: [week] }, CARLA.name, new Date("2026-08-02T12:00:00"));
    expect(shifts.length).toBeGreaterThan(5); // ses 5 jours Karlsruhe + le remplacement
  });
  it("G3 · 7h00 : le retour WhatsApp du remplaçant est SAISI puis VALIDÉ — jamais appliqué en douce", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, CARLA.name, 1, 0);
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: CARLA.name, umfang: "schicht", schichtKey: sKey(mo),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung" }));
    expect((await statusKarte(week)).get(mo.id).st).not.toBe("bestaetigt");
    await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Einsatzleitung" });
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
  });
  it("G4 · 8h00 : le chantier de Carla saute — chaque planifié reçoit le storno, pas les autres", async () => {
    const week = macheWoche();
    const st = await statusKarte(week);
    const betroffen = weekEinsaetze(week).filter((e) => e.block === 1 && e.tag === 0);
    const payloads = stornoNotifikationen(betroffen, "Storniert", maIdVon, st);
    expect(payloads.map((p) => p.an)).toEqual(["ma:" + CARLA.id]);
  });
  it("G5 · 8h05 : l'Ausfall bezahlt paie quand même — la firme touche l'argent (n°55)", () => {
    const week = macheWoche();
    week.blocks[1].days[0].status = "Ausfallschicht bezahlt";
    const E = weekEinsaetze(week).filter((e) => e.block === 1 && e.tag === 0);
    expect(E.every((e) => !!e.wirk.lohn)).toBe(true);
  });
  it("G6 · le Krank d'Anna (Vollzeit) remonte au Nachweis — payé au Grundlohn nu (n°64)", () => {
    const sdVoll = normSd({ mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }], loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdVoll,
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.stunden).toBe(8);
  });
  // DÉCISION DU 11.08 — LE COLLÈGUE ACCEPTE D'ABORD.
  //
  // le propriétaire : « il doit accepter d'abord ». Jusqu'à ce jour, l'Einsatzleitung
  // accordait un Tausch sans que Bernd — celui qui allait prendre la Schicht —
  // ait été consulté ni même prévenu. Le scénario jouait donc un circuit
  // incomplet : « demandé, ciblé, tranché », sans l'étape où l'on demande à
  // l'intéressé. Elle s'ajoute ici, et le reste du contrôle tient.
  it("G7 · le Tausch entre collègues : demandé, ciblé, ACCEPTÉ par le collègue, tranché", async () => {
    // 06.09.2026 · décision 37 (S29) — LE DÉPÔT EXIGE GRUND ET SCHICHT. Le
    // circuit était encore plus incomplet qu'on ne le croyait : Anna nommait
    // son motif et son collègue, jamais la case. Elle mourait à l'accord
    // (`tauschUmsetzbarFehler`, « Ohne benannte Schicht… ») des jours plus
    // tard. Le dépôt s'aligne sur l'exécution : la case est nommée ici.
    const t = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch", grund: "Familienfeier",
      zielMitarbeiterId: BERND.id, schichtRef: { weekTag: TAG, block: 0, tag: 0 } });
    expect(t.status, "il attend chez Bernd, pas à la Disposition").toBe("kollege");
    expect(t.schichtRef && t.schichtRef.weekTag,
      "la case visée est déposée avec la demande — sinon rien ne s'écrit au plan").toBe(TAG);
    // Sans sa zusage, l'accord est refusé — et c'est le MAGASIN qui refuse.
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: t.id, status: "genehmigt", bearbeitetVon: "Einsatzleitung" }))
      .rejects.toThrow(/noch nicht zugestimmt/);
    const z = await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: t.id, mitarbeiterId: BERND.id, antwort: "ja" });
    expect(z.status).toBe("beantragt");
    const e = await sonstigeAntraegeRepository.antragBearbeiten({
      id: t.id, status: "genehmigt", notiz: "Bernd übernimmt", bearbeitetVon: "Einsatzleitung" });
    expect(e.status).toBe("genehmigt");
  });
  it("G8 · l'heure changée pendant l'absence → au retour d'Anna, sa coche TIENT (ordre de le propriétaire du 22.10, 15 h 12)", async () => {
    // Avant le 22.10, Anna devait re-confirmer. L'ordre (famille clause 553,
    // volet 5 Istzeiten) : l'Uhrzeit ne périme plus une Bestätigung — elle
    // voit le nouvel horaire, rien à re-signer.
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await antworte(week, mo, ANNA.name, "bestaetigt");
    week.blocks[0].days[0].uhrzeit = "05:00-13:00";
    expect((await statusKarte(week)).get(schichtVon(week, ANNA.name, 0, 0).id).st).toBe("bestaetigt");
  });
  it("G9 · le remplaçant PENDELT — le troisième statut vit, l'Einsatzleitung le voit", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, CARLA.name, 1, 0);
    await antworte(week, mo, CARLA.name, "pendeln");
    expect((await statusKarte(week)).get(mo.id).st).toBe("pendeln");
  });
  it("G10 · à midi, la journée mouvementée est ENTIÈREMENT au Verlauf — qui, quoi, quand", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung", rolle: "einsatzleiter" });
    const week = macheWoche();
    await schichtStatusSpur({ week, bi: 1, d: 0, alt: "geplant", neu: "Ausfallschicht bezahlt", grund: "Sturm" });
    await schichtStatusSpur({ week, bi: 1, d: 1, alt: "geplant", neu: "Storniert", grund: "Kunde" });
    const v = await verlaufListe("planung");
    expect(v.length).toBeGreaterThanOrEqual(2);
    expect(v.every((e) => e.akteur === "Einsatzleitung" && e.ts)).toBe(true);
  });
});

// ============================================================
//  H · FIN DE SEMAINE & CLÔTURE (10)
// ============================================================
describe("H · fin de semaine & clôture — tout se referme proprement", () => {
  it("H1 · vendredi 16h : tout Speyer constaté FAIT d'un geste", async () => {
    const week = macheWoche();
    const speyer = weekEinsaetze(week).filter((e) => e.block === 0 && e.wirk.zaehlt);
    expect(await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung",
      eintraege: speyer.map((e) => ({ name: e.name, schichtKey: sKey(e) })) }))
      .toMatchObject({ anzahl: speyer.length, uebersprungen: [] });
  });
  it("H2 · le no-show de jeudi sort du comptage — motivé, sans toucher les autres", async () => {
    const week = macheWoche();
    const doE = schichtVon(week, BERND.name, 0, 3);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: BERND.name, maId: BERND.id, schichtKey: sKey(doE),
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });
    const E = weekEinsaetze(week);
    expect(E.find((e) => e.id === doE.id).wirk.zaehlt).toBe(false);
    expect(E.find((e) => e.name === ANNA.name && e.tag === 3).wirk.zaehlt).toBe(true);
  });
  it("H3 · le LN-Manager vide sa liste : réclame, reçoit, accepte — la liste diminue", async () => {
    const week = macheWoche();
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: ANNA.id, name: ANNA.name }], wer: "LNB" });
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-1", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: "LNB", baustelle: "Speyer Bf", wer: ANNA.name });
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    expect(postfachLn(week, 0, await lnRepository.list()).ohneLn).toBe(4);
    expect(await lnAnfrageRepository.fuerMitarbeiter(ANNA.id, ANNA.name)).toHaveLength(0);
  });
  it("H4 · la facture arrive : chaque chantier de la semaine a LN + RE", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|0`, `${TAG}|1`], nr: "RE-2026-300", betrag: 18000,
      von: "2026-08-03", bis: "2026-08-07", akteur: "LNB",
      baustellen: ["Speyer Bf", "Karlsruhe Gbf"], anr: "A-4711" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr).toBe("RE-2026-300");
    expect(rz[`${TAG}|1`].nr).toBe("RE-2026-300");
  });
  it("H5 · la paie du mois se calcule — seul le confirmé compte, l'arrondi est réglé", async () => {
    await lohnRepository.konfigSetzen({ rundung: "euro" });
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const smAlle = alleBestaetigt(E);
    const carla0 = E.find((e) => e.name === CARLA.name && e.tag === 0);
    smAlle.delete(carla0.id); // Carla n'a pas confirmé lundi
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: smAlle });
    const anna = res.rows.find((r) => r.name === ANNA.name);
    expect(Number.isInteger(anna.bruttoGerundet)).toBe(true);
    expect(res.rows.every((r) => r.brutto >= 0)).toBe(true);
  });
  it("H6 · le Nachweis de la semaine porte le dimanche en SZ — l'argent suit le contrat", () => {
    const sdV = normSd({ mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }], loehne: { m1: { std: 15 } } });
    const NW_MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdV,
      einsaetze: [{ name: "Lili", monday: NW_MONTAG, tag: 6, funktion: "100 SI", von: "07:00", bis: "15:00",
        net: 450, baustelle: "Speyer Bf", anr: "A-1", wirk: { zaehlt: true, lohn: true, zuschl: true, fuel: true }, uhrzeit: "07:00-15:00" }] });
    expect(n.zeilen[0].sz).toBe(7.5);
    expect(n.lohnkosten.zuschlaege.sz.summe).toBeGreaterThan(0);
  });
  it("H7 · la rentabilité de la semaine tombe chez le Statistiker — Speyer gagne", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const lohnBy = Object.fromEntries(E.map((e) => [e.id, 150]));
    const erloes = Object.fromEntries(E.map((e) => [e.id, 400]));
    const bs = baustellenBasis({ einsaetze: E, lohnBy, erloes, periode: "jahr", ankerIso: new Date("2026-08-05") });
    const s = bs.get("Speyer Bf");
    expect(s.erloesCt - s.lohnCt).toBeGreaterThan(0);
  });
  it("H8 · dimanche soir : la semaine copiée pour lundi ne reprend AUCUNE confirmation", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await antworte(week, mo, ANNA.name, "bestaetigt");
    const kopie = JSON.parse(JSON.stringify(week));
    kopie.tag = "10.08-16.08";
    kopie.monday = new Date("2026-08-10T00:00:00.000Z").toISOString();
    const d = await bestaetigungRepository.list(kopie.tag);
    const st = wochenStatus(kopie, d.conf, d.conf2);
    const moKopie = weekEinsaetze(kopie).find((e) => e.name === ANNA.name && e.block === 0 && e.tag === 0);
    expect(st.get(moKopie.id).st).not.toBe("bestaetigt");
  });
  it("H9 · le rapport hebdo part vers la GF — chiffres à l'appui", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "kraftstoff", titel: "KW 32", kennzahlen: { anfragen: 14, betrag: 890 }, datum: "2026-08-07", autor: "Kraftstoff" });
    expect(b.kennzahlen.anfragen).toBe(14);
  });
  it("H10 · l'objectif de la semaine se solde — atteint, et ça se voit", async () => {
    const z = await koordinationRepository.zielSpeichern({ periode: "woche", datum: "2026-08-03", titel: "Jede Baustelle hat LN+RE" });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    const { zielFortschritt } = await import("../modules/koordination/logic.js");
    expect(zielFortschritt((await koordinationRepository.uebersicht()).ziele).quote).toBe(100);
  });
});

// ============================================================
//  I · LA COMMUNICATION EN CONTINU (10)
// ============================================================
describe("I · la communication en continu", () => {
  it("I1 · le message du plan porte TOUT — et jamais un mot d'argent", () => {
    const week = macheWoche();
    const msg = planNachricht(ANNA.name, week, weekEinsaetze(week), 0, {}, macheSd());
    expect(msg).toContain("Speyer Bf");
    expect(msg).not.toContain("€");
  });
  it("I2 · salon du Schicht et privé — deux fils, aucun croisement", async () => {
    const konv = `s_${TAG}_b0_t0`;
    await chatRepository.senden(konv, { id: "m1", text: "Team", vonId: ANNA.id, vonName: ANNA.name });
    const privat = direktKonvId(konv, ANNA.name, BERND.name);
    await chatRepository.senden(privat, { id: "m2", text: "Unter uns", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(konv)).toHaveLength(1);
    expect(await chatRepository.nachrichten(privat)).toHaveLength(1);
  });
  it("I3 · le Sakra-Kanal du LN-Managers — épinglé, lu, la Chefin présente", async () => {
    await kanalRepository.senden({ text: "LN bis Freitag!", vonName: "LNB", vonRolle: "lnb" });
    await kanalRepository.senden({ text: "Bitte alle nachziehen", vonName: "Chefin", vonRolle: "chefin" });
    const { messages } = await kanalRepository.list();
    await kanalRepository.pinnen({ id: messages[messages.length - 2].id, on: true });
    await kanalRepository.alsGelesen({ michId: ANNA.id });
    const neu = await kanalRepository.list();
    expect(neu.messages.some((m) => m.gepinnt)).toBe(true);
    expect(neu.messages.some((m) => m.vonRolle === "chefin")).toBe(true);
  });
  it("I4 · la cloche d'Anna ne porte QUE ses affaires", async () => {
    await notificationsRepository.sende({ an: "ma:" + ANNA.id, typ: "x", id: "i4-anna", titel: "Für Anna", text: "" });
    await notificationsRepository.sende({ an: "ma:" + BERND.id, typ: "x", id: "i4-bernd", titel: "Für Bernd", text: "" });
    expect((await glockeMa(ANNA.id)).some((n) => n.id === "i4-anna")).toBe(true);
    expect((await glockeMa(ANNA.id)).some((n) => n.id === "i4-bernd")).toBe(false);
  });
  it("I5 · l'annonce à TOUS les MA — chacun la voit, les lectures se comptent", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Betriebsversammlung", text: "Freitag 17 Uhr", zielgruppe: ["ma"], von: "Chefin", vonRolle: "chefin" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: ANNA.id });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: BERND.id });
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les[anschlag.id] || {})).toHaveLength(2);
  });
  it("I6 · une annonce périmée disparaît — les lectures de l'autre restent", async () => {
    const { anschlag: a1 } = await anschlaegeRepository.erstellen({
      titel: "Gültig", text: "…", zielgruppe: ["ma"], von: "TL", vonRolle: "teamleiter" });
    const { anschlag: a2 } = await anschlaegeRepository.erstellen({
      titel: "Alt", text: "…", zielgruppe: ["ma"], von: "TL", vonRolle: "teamleiter" });
    await anschlaegeRepository.alsGelesen({ id: a1.id, leserId: ANNA.id });
    await anschlaegeRepository.loeschen({ id: a2.id, grund: "Aushang ist veraltet" });
    const { alleAnschlaege } = await import("../modules/anschlaege/logic.js");
    const items = alleAnschlaege(await anschlaegeRepository.list());
    expect(items.map((x) => x.id)).not.toContain(a2.id);
    expect(hatGelesen(await anschlaegeRepository.lesungen(), a1.id, ANNA.id)).toBe(true);
  });
  it("I7 · le fil d'une TÂCHE et le chat d'un SCHICHT ne se mélangent jamais", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Zur Aufgabe" });
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Zum Schicht", vonId: ANNA.id, vonName: ANNA.name });
    expect((await koordinationRepository.uebersicht()).todos[0].nachrichten).toHaveLength(1);
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
  });
  it("I8 · quatre canaux écrivent au MÊME instant — aucun ne perd un mot", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", quelle: "selbst" });
    await Promise.all([
      chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "1", vonId: ANNA.id, vonName: ANNA.name }),
      kanalRepository.senden({ text: "2", vonName: "LNB", vonRolle: "lnb" }),
      koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "3" }),
      notificationsRepository.sende({ an: "ma:" + ANNA.id, typ: "x", id: "i8", titel: "4", text: "" }),
    ]);
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
    expect((await kanalRepository.list()).messages.some((m) => m.text === "2")).toBe(true);
    expect((await koordinationRepository.uebersicht()).todos[0].nachrichten).toHaveLength(1);
    expect((await glockeMa(ANNA.id)).some((n) => n.id === "i8")).toBe(true);
  });
  it("I9 · la pièce jointe voyage dans le chat — et se retrouve", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, {
      id: "m1", text: "Zugangsfoto", vonId: ANNA.id, vonName: ANNA.name, dateiId: "f-zu", dateiName: "zugang.jpg" });
    expect((await chatRepository.nachrichten(`s_${TAG}_b0_t0`))[0].dateiId).toBe("f-zu");
  });
  it("I10 · le digest du matin réunit escalades, Kacheln et rapports — la Chefin lit tout d'un regard", async () => {
    const { eskalationen, abteilungsKacheln, letzteBerichte } = await import("../modules/koordination/logic.js");
    await koordinationRepository.berichtSpeichern({ abteilung: "material", titel: "KW", datum: "2026-08-05" });
    expect(eskalationen({ bestaetigungOffen: 2 }).length).toBe(1);
    expect(abteilungsKacheln({})).toHaveLength(8);
    expect(letzteBerichte((await koordinationRepository.uebersicht()).berichte).get("material")).toBeTruthy();
  });
});

// ============================================================
//  J · LA SIMULTANÉITÉ DE LA VRAIE VIE (10)
// ============================================================
describe("J · 7h05 un lundi — tout le monde travaille EN MÊME TEMPS", () => {
  it("J1 · cinq profils écrivent au même instant dans cinq modules — rien ne se perd", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS-J1", bestand: 5, kategorie: "ATWS" });
    await Promise.all([
      antworte(week, mo, ANNA.name, "bestaetigt"),
      kraftstoffRepository.einreichen({ maId: BERND.id, name: BERND.name, zielAdresse: "Talstr. 4, Homburg", km: 80, betragGeschaetzt: 35 }),
      materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 1,
        wer: "Material", empfaenger: CARLA.name, empfaengerId: CARLA.id, uebergabeArt: "depot" }),
      verwaltungRepository.schulungSpeichern({ mitarbeiterId: ANNA.id, thema: "SiPo", von: "2026-08-20" }),
      koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "DATEV", quelle: "selbst" }),
    ]);
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(1);
    expect((await materialRepository.uebersicht()).bewegungen.length).toBeGreaterThanOrEqual(1);
    expect((await verwaltungRepository.uebersicht()).schulungen).toHaveLength(1);
    expect((await koordinationRepository.uebersicht()).todos).toHaveLength(1);
  });
  it("J2 · trois MA confirment leurs semaines EN MÊME TEMPS — les trois vertes", async () => {
    const week = macheWoche();
    await Promise.all(ALLE.map((m) => {
      const alle = weekEinsaetze(week).filter((e) => e.name === m.name && e.wirk.zaehlt);
      return bestaetigungRepository.wocheBestaetigen({
        tag: TAG, name: m.name,
        faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) })), alleSchichten: [] });
    }));
    const st = await statusKarte(week);
    for (const m of ALLE) {
      const alle = weekEinsaetze(week).filter((e) => e.name === m.name && e.wirk.zaehlt);
      expect(alle.every((e) => st.get(e.id).st === "bestaetigt"), m.name).toBe(true);
    }
  });
  it("J3 · deux décisions carburant en parallèle sur deux Anfragen — deux transactions propres", async () => {
    const a1 = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100, betragGeschaetzt: 40 });
    const a2 = await kraftstoffRepository.einreichen({ maId: BERND.id, name: BERND.name, zielAdresse: "Talstr. 4, Homburg", km: 80, betragGeschaetzt: 35 });
    await Promise.all([
      kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff" }),
      kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 35, notiz: "ok", bearbeiter: "Kraftstoff" }),
    ]);
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.filter((x) => x.status === "angenommen")).toHaveLength(2);
  });
  it("J4 · LN déposé PENDANT que le manager en accepte un autre — les deux états justes", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-a", fname: "a.jpg", wer: ANNA.name, quelle: "ma" });
    const lnState = await lnRepository.list();
    await Promise.all([
      lnManagementRepository.akzeptieren({ key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: "LNB", baustelle: "Speyer Bf", wer: ANNA.name }),
      lnRepository.einreichen({ key: `${TAG}|0|1`, fileId: "f-b", fname: "b.jpg", wer: ANNA.name, quelle: "ma" }),
    ]);
    const neu = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(neu[`${TAG}|0|0`].st);
    expect(neu[`${TAG}|0|1`].fileId).toBe("f-b");
  });
  it("J5 · la Verwaltung documente PENDANT que le Statistiker décide — aucun conflit", async () => {
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "psa_kleidung", betrag: 100, datum: "2026-08-05" });
    const { statistikRepository } = await import("../modules/statistik/repository.js");
    await Promise.all([
      verwaltungRepository.kostenSpeichern({ kategorie: "ausbildung", betrag: 480, datum: "2026-08-05" }),
      statistikRepository.zuordnungSetzen({ kostenId: k.id, status: "bestaetigt", akteur: "Statistiker" }),
    ]);
    expect((await verwaltungRepository.uebersicht()).kostenPositionen).toHaveLength(2);
    expect((await statistikRepository.uebersicht()).zuordnungen[k.id].status).toBe("bestaetigt");
  });
  it("J6 · dix tâches assignées d'un coup à cinq services — chaque service exactement les siennes", async () => {
    const rollen = ["material", "fuhrpark", "lohn", "kraftstoff", "verwaltung"];
    await Promise.all(Array.from({ length: 10 }, (_, i) =>
      koordinationRepository.todoSpeichern({
        besitzerRolle: rollen[i % 5], titel: "T" + i, quelle: "zugewiesen", zugewiesenVon: "teamleiter" })));
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(10);
    for (const r of rollen) expect(todos.filter((t) => t.besitzerRolle === r)).toHaveLength(2);
  });
  it("J7 · le même MA agit sur DEUX modules au même instant — les deux actes tiennent", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await Promise.all([
      antworte(week, mo, ANNA.name, "bestaetigt"),
      lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" }),
    ]);
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
    expect((await lnRepository.list())[`${TAG}|0|0`].fileId).toBe("f-ln");
  });
  it("J8 · 20 notifications partent d'un coup vers 3 cloches — chacune reçoit les siennes", async () => {
    const ziele = [ANNA.id, BERND.id, CARLA.id];
    await Promise.all(Array.from({ length: 20 }, (_, i) =>
      notificationsRepository.sende({ an: "ma:" + ziele[i % 3], typ: "x", id: "j8-" + i, titel: "N" + i, text: "" })));
    const [na, nb, nc] = await Promise.all(ziele.map((id) => glockeMa(id)));
    expect(na.filter((n) => String(n.id).startsWith("j8-"))).toHaveLength(7);
    expect(nb.filter((n) => String(n.id).startsWith("j8-"))).toHaveLength(7);
    expect(nc.filter((n) => String(n.id).startsWith("j8-"))).toHaveLength(6);
  });
  it("J9 · la journée COMPLÈTE d'Anna traverse sept modules — le bilan final est exact", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await antworte(week, mo, ANNA.name, "bestaetigt");
    await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z1", mitarbeiterId: ANNA.id, startIso: new Date().toISOString(), baustelle: "Speyer Bf" });
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100, betragGeschaetzt: 40 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff" });
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Da", vonId: ANNA.id, vonName: ANNA.name });
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    await durchfuehrungRepository.setzen({
      tag: TAG, name: ANNA.name, maId: ANNA.id, schichtKey: sKey(mo), status: "durchgefuehrt", akteur: "Einsatzleitung" });
    // le bilan : vert, à l'heure, transaction ouverte, LN déposé, journée faite
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion).toBeTruthy();
    expect((await lnRepository.list())[`${TAG}|0|0`].fileId).toBe("f-ln");
    const note = await notationRepository.uebersicht();
    expect(note.bewertungEreignisse.filter((e) => e.mitarbeiterId === ANNA.id && e.delta < 0)).toHaveLength(0);
  });
  it("J10 · à 200 tâches et 30 notifications, l'app tient — les compteurs restent exacts", async () => {
    for (let i = 0; i < 200; i++)
      await koordinationRepository.todoSpeichern({
        besitzerRolle: ["material", "lohn", "fuhrpark"][i % 3], titel: "Masse " + i, quelle: "selbst" });
    await Promise.all(Array.from({ length: 30 }, (_, i) =>
      notificationsRepository.sende({ an: "dispo:material", typ: "x", id: "j10-" + i, titel: "N", text: "" })));
    const z = todoZusammenfassung((await koordinationRepository.uebersicht()).todos, new Date("2026-08-05"));
    expect(z.gesamt).toBe(200);
    const n = await glockeDispo("material");
    expect(n.filter((x) => String(x.id).startsWith("j10-"))).toHaveLength(30);
  });
});
