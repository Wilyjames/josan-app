// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P03 : MITARBEITER
//  (Wortlaut 83 : « tu dois egalement tester toutes les fonctions des
//   profil mitarbeiter » — 50 scénarios clés, toutes ses fonctions,
//   y compris le rôle Sakra.)
//
//  Fonctions couvertes : voir/confirmer ses Schichten (bestätigen /
//  ablehnen / pendeln, einzel + dernière décision), le message de plan
//  sans AUCUNE mention d'argent (Wortlaut : « on ne doit pas parler
//  argent »), présence/check-in/absences, la Tank-Anfrage (adresses
//  genau, Auto/Bus, Umwege, Tankbeleg et dette), le LN du Sakra
//  (multi-PDF n°57, Zeitraum n°61, Datencenter), les Anträge (Vorschuss,
//  Tausch), le chat (Schicht / privé / pièces jointes), le matériel
//  (accusé de réception), le Fuhrpark (panne, demande de véhicule),
//  photos, annonces, documents — et la synchronisation (n°85).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, setDurchfuehrung, setBestaetigungsTor, nextShifts, buildAbsences, isAbsent } from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { planNachricht } from "../lib/planNachricht.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { fingerprint, schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { adresseGenau } from "../modules/kraftstoff/logic.js";
import { lnRepository } from "../modules/ln/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { urlaubRest, dokumenteVon } from "../modules/verwaltung/logic.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { hatGelesen } from "../modules/anschlaege/logic.js";
import { schichtTeam, direktKonvId } from "../modules/chat/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";
import { baustelleStorniertNotif } from "../modules/notifications/ereignisse.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheSd() {
  return normSd({
    mitarbeiter: [
      { id: ANNA.id, name: ANNA.name, sprache: "de", tel: "4915112345" },
      { id: BERND.id, name: BERND.name, sprache: "de", tel: "4915199999" },
    ],
    loehne: { [ANNA.id]: { "150 SA": 20 }, [BERND.id]: { "200 ARB": 18 } },
    verbrauch: 7.5, verbrauchBus: 12,
  });
}

/** La semaine d'Anna : lundi–jeudi (jeudi = nuit). Bernd avec elle lundi. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, Speyer";
  const tage = [0, 1, 2, 3];
  for (const d of tage) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d],
      uhrzeit: d === 3 ? "22:00-06:00" : "07:00-15:00",
      kunde: "DB Netz", anr: "A-4711", tp: "Parkplatz Süd", ap: "Herr Klein · 0170 111" };
  }
  b.mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", standort: "Lager" }];
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? ANNA.name : "",
      abgerechnet: "", auto: d === 0 ? "X" : "" })) },
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "200 ARB" : "", gemeldet: d === 0 ? BERND.name : "",
      abgerechnet: "", auto: "" })) },
  ];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const schichtVon = (week, d) => weekEinsaetze(week).find((e) => e.name === ANNA.name && e.tag === d);
const antworte = (week, e, status, extra = {}) => bestaetigungRepository.antwort({
  tag: TAG, name: ANNA.name, schichtKey: sKey(e), status,
  snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [], ...extra,
});
const statusKarte = async (week) => {
  const d = await bestaetigungRepository.list(TAG);
  return wochenStatus(week, d.conf, d.conf2);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
  setBestaetigungsTor(null);
});

// ============================================================
//  A · MES SCHICHTEN & LA BESTÄTIGUNG (8)
// ============================================================
describe("A · mes Schichten & la Bestätigung", () => {
  it("A1 · je vois mes quatre Schichten, y compris celle de nuit", () => {
    const week = macheWoche();
    const meine = weekEinsaetze(week).filter((e) => e.name === ANNA.name);
    expect(meine).toHaveLength(4);
    expect(meine.find((e) => e.tag === 3).uhrzeit).toBe("22:00-06:00");
  });
  it("A2 · je vois mes prochaines Schichten AVANT de confirmer — triées par départ", () => {
    const week = macheWoche();
    const shifts = nextShifts({ weeks: [week] }, ANNA.name, new Date("2026-08-02T12:00:00"));
    expect(shifts).toHaveLength(4);
    for (let i = 1; i < shifts.length; i++) expect(shifts[i].start >= shifts[i - 1].start).toBe(true);
  });
  it("A3 · bestätigen → la Schicht passe au vert", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, 0), "bestaetigt");
    expect((await statusKarte(week)).get(schichtVon(week, 0).id).st).toBe("bestaetigt");
  });
  it("A4 · ablehnen avec motif → statut ET motif conservés", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, 2), "abgelehnt", { grund: "Arzttermin" });
    expect((await statusKarte(week)).get(schichtVon(week, 2).id).st).toBe("abgelehnt");
    const d = await bestaetigungRepository.list(TAG);
    expect(JSON.stringify(d.conf2)).toContain("Arzttermin");
  });
  it("A5 · pendeln = en attente de décision — le troisième statut", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, 3), "pendeln");
    expect((await statusKarte(week)).get(schichtVon(week, 3).id).st).toBe("pendeln");
  });
  it("A6 · einzel einzel : accepter lundi ET refuser mercredi — indépendants", async () => {
    const week = macheWoche();
    await antworte(week, schichtVon(week, 0), "bestaetigt");
    await antworte(week, schichtVon(week, 2), "abgelehnt", { grund: "Privater Termin" });
    const st = await statusKarte(week);
    expect(st.get(schichtVon(week, 0).id).st).toBe("bestaetigt");
    expect(st.get(schichtVon(week, 2).id).st).toBe("abgelehnt");
  });
  it("A7 · je change d'avis : pendeln → bestätigt, la DERNIÈRE décision gagne", async () => {
    const week = macheWoche();
    const doE = schichtVon(week, 3);
    await antworte(week, doE, "pendeln");
    await antworte(week, doE, "bestaetigt");
    expect((await statusKarte(week)).get(doE.id).st).toBe("bestaetigt");
  });
  it("A8 · l'heure change après mon vert → l'empreinte la garde, ma coche TIENT (ordre de le propriétaire du 22.10, 15 h 12)", async () => {
    // Avant le 22.10 la coche sautait. L'ordre (famille clause 553, volet 5
    // Istzeiten) : l'empreinte stockée garde l'heure, la COMPARAISON l'ignore
    // — je vois le nouvel horaire, rien à re-signer.
    const week = macheWoche();
    const mo = schichtVon(week, 0);
    const alt = fingerprint(schnappschuss(mo, week.monday));
    await antworte(week, mo, "bestaetigt");
    week.blocks[0].days[0].uhrzeit = "05:30-13:30";
    const neu = schichtVon(week, 0);
    expect(fingerprint(schnappschuss(neu, week.monday)), "l'empreinte garde l'heure").not.toBe(alt);
    expect((await statusKarte(week)).get(neu.id).st, "et la coche tient").toBe("bestaetigt");
  });
});

// ============================================================
//  B · MON MESSAGE DE PLAN — JAMAIS D'ARGENT (3)
// ============================================================
describe("B · le message de plan — heures oui, argent jamais", () => {
  it("B1 · mon message porte tout ce qu'il me faut : chantier, adresse, RDV, équipe, Sakra, matériel, véhicule", () => {
    const week = macheWoche();
    const msg = planNachricht(ANNA.name, week, weekEinsaetze(week), 0, {}, macheSd());
    expect(msg).toContain("Speyer Bf");
    expect(msg).toContain("Bahnhofstr. 1, Speyer");
    expect(msg).toContain("Parkplatz Süd");
    expect(msg).toContain("Du bist Sakra");
    expect(msg).toContain("Bernd Klein (200 HELFER · +4915199999)"); // Wortlaut 552 : 200 HELFER
    expect(msg).toContain("ATWS-Signalgeber");
    expect(msg).toContain("Du fährst");
    expect(msg).toMatch(/h netto/);
  });
  it("B2 · « on ne doit pas parler argent » : ni euro, ni Brutto, ni Lohn dans mon message", () => {
    const week = macheWoche();
    const msg = planNachricht(ANNA.name, week, weekEinsaetze(week), 0, {}, macheSd());
    expect(msg).not.toContain("€");
    expect(msg).not.toMatch(/Brutto|Lohn|Gehalt/i);
  });
  it("B3 · le message de Bernd est un AUTRE message — aucune fuite entre collègues", () => {
    const week = macheWoche();
    const E = weekEinsaetze(week);
    const sd = macheSd();
    const msgB = planNachricht(BERND.name, week, E, 0, {}, sd);
    expect(msgB).toContain(BERND.name);
    expect(msgB, "Bernd ne travaille que lundi — pas les jours d'Anna").not.toContain("Dienstag");
    expect(msgB).not.toBe(planNachricht(ANNA.name, week, E, 0, {}, sd));
  });
});

// ============================================================
//  C · PRÉSENCE, CHECK-IN & ABSENCES (5)
// ============================================================
describe("C · présence, check-in & absences", () => {
  it("C1 · check-in à l'heure : aucun retard compté, aucune pénalité de note", async () => {
    const ci = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z1", mitarbeiterId: ANNA.id, startIso: new Date().toISOString(), baustelle: "Speyer Bf",
    });
    expect(ci.minuten).toBeLessThanOrEqual(5);
    const note = await notationRepository.uebersicht();
    expect(note.bewertungEreignisse.filter((e) => e.mitarbeiterId === ANNA.id && e.delta < 0)).toHaveLength(0);
  });
  it("C2 · 40 minutes de retard : compté, et la note en garde la trace UNE seule fois", async () => {
    const start = new Date(Date.now() - 40 * 60000).toISOString();
    const ci = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z2", mitarbeiterId: ANNA.id, startIso: start, baustelle: "Speyer Bf",
    });
    expect(ci.minuten).toBeGreaterThan(30);
    // 05.09.2026 — décision n°20 de le propriétaire (S65) : « le retard mesuré au
    // check-in devient une proposition d'événement, la note ne bouge qu'après
    // un OK humain ». La trace est gardée UNE seule fois, là où elle s'écrit.
    const note = await notationRepository.uebersicht();
    expect(note.notenVorschlaege.filter((v) => v.quelle === "puenktlichkeit")).toHaveLength(1);
    expect(note.bewertungEreignisse.filter((e) => e.quelle === "puenktlichkeit")).toHaveLength(0);
  });
  it("C3 · ma Schulung est enregistrée avec son Ablaufdatum", async () => {
    await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: ANNA.id, thema: "Sicherheitsunterweisung", datum: "2026-08-07", ablaufAm: "2027-08-07",
    });
    const vw = await verwaltungRepository.uebersicht();
    expect((vw.schulungen || []).some((s) => s.mitarbeiterId === ANNA.id && /Sicherheits/.test(s.thema))).toBe(true);
  });
  it("C4 · mon solde de congés : 30 + 5 de report − 12 pris = 23", async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 12, uebertrag: 5, jahr: 2026 });
    const vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15"))).toBe(23);
  });
  it("C5 · mon congé APPROUVÉ bloque le jour dans la planification — pas la demande en attente", () => {
    const abs = buildAbsences([
      { typ: "urlaub", status: "genehmigt", name: ANNA.name, von: "2026-08-06", bis: "2026-08-07", art: "Urlaub" },
      { typ: "urlaub", status: "beantragt", name: BERND.name, von: "2026-08-06" },
    ]);
    expect(isAbsent(abs, ANNA.name, new Date("2026-08-06"))).toBeTruthy();
    expect(isAbsent(abs, BERND.name, new Date("2026-08-06"))).toBeFalsy();
  });
});

// ============================================================
//  D · MA TANK-ANFRAGE (8)
// ============================================================
describe("D · ma Tank-Anfrage (adresses genau, Auto/Bus, Umwege, Beleg)", () => {
  it("D1 · l'adresse doit être GENAU : rue + ville — sinon pas d'Anfrage (n°76)", () => {
    expect(adresseGenau("Bahnhofstr. 1, Speyer")).toBe(true);
    expect(adresseGenau("Talstr. 4 67433 Neustadt")).toBe(true);
    expect(adresseGenau("Speyer")).toBe(false);
    expect(adresseGenau("")).toBe(false);
  });
  it("D2 · mon Anfrage porte mes Umwege AVEC leur explication", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
      umwege: [{ ziel: "Lager Karlsruhe", grund: "Material abholen", km: 18 }],
    });
    expect(a.umwege).toHaveLength(1);
    expect(a.umwege[0].grund).toBe("Material abholen");
  });
  it("D3 · Auto et Bus sont deux consommations différentes — deux Anfragen distinctes", async () => {
    const a1 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 80, fahrzeugTyp: "bus", schichtId: `${TAG}_0_1_0`,
    });
    expect(a1.fahrzeugTyp).toBe("auto");
    expect(a2.fahrzeugTyp).toBe("bus");
    expect(a1.id).not.toBe(a2.id);
  });
  it("D4 · acceptée → une transaction naît avec le montant freigegeben", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const neu = ks.anfragen.find((x) => x.id === a.id);
    expect(neu.status).toBe("angenommen");
    expect(neu.betragFreigegeben).toBe(50);
    expect(neu.transaktion && neu.transaktion.betrag, "la transaction porte le montant envoyé").toBe(50);
  });
  it("D5 · mon Tankbeleg de 38 € pour 50 € reçus → dette de 12 € — pas 24", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = (ks.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo).toBe(-12);
  });
  it("D6 · un Beleg au montant exact → aucune dette", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = (ks.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 50 });
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo).toBe(0);
  });
  it("D7 · je ne vois que MES Anfragen — pas celles de Bernd", async () => {
    await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100,
      betragGeschaetzt: 40, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.einreichen({
      maId: BERND.id, name: BERND.name, zielAdresse: "Talstr. 4, Homburg", km: 80,
      betragGeschaetzt: 35, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_1`,
    });
    const meine = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(meine.anfragen.every((x) => x.maId === ANNA.id)).toBe(true);
  });
  it("D8 · SYNCHRONISATION : deux Anfragen déposées au même instant survivent toutes les deux", async () => {
    await Promise.all([
      kraftstoffRepository.einreichen({
        maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100,
        betragGeschaetzt: 40, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0` }),
      kraftstoffRepository.einreichen({
        maId: BERND.id, name: BERND.name, zielAdresse: "Talstr. 4, Homburg", km: 80,
        betragGeschaetzt: 35, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_1` }),
    ]);
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).anfragen).toHaveLength(1);
    expect((await kraftstoffRepository.uebersicht(BERND.id)).anfragen).toHaveLength(1);
  });
});

// ============================================================
//  E · MON LN DE SAKRA (5)
// ============================================================
describe("E · mon LN de Sakra", () => {
  it("E1 · je dépose le LN de mon Schicht — il est rattaché à la bonne clé", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN_Speyer.jpg", wer: ANNA.name, quelle: "ma" });
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|0`].fileId).toBe("f-ln");
  });
  it("E2 · PLUSIEURS PDF sur le même LN (n°57) — tous conservés, le 1er reste la référence", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-1", fname: "Seite1.pdf", wer: ANNA.name, quelle: "ma",
      dateien: [{ fileId: "f-1", fname: "Seite1.pdf" }, { fileId: "f-2", fname: "Seite2.pdf" }],
    });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect((ln.dateien || []).length).toBe(2);
    expect(ln.fileId).toBe("f-1");
  });
  it("E3 · le LN porte son ZEITRAUM (n°61 : la période vient du Sakra)", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.pdf", wer: ANNA.name, quelle: "ma",
      zeitraum: { von: "06:45", bis: "15:10" },
    });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect(ln.zeitraum).toMatchObject({ von: "06:45", bis: "15:10" });
  });
  it("E4 · mon LN remonte au DATENCENTER, classé dans sa catégorie", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list() });
    expect(dok.some((x) => x.dateiId === "f-ln" && x.kategorie === "ln")).toBe(true);
  });
  it("E5 · un LN déposé par erreur se retire", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|1`, fileId: "f-x", fname: "falsch.jpg", wer: ANNA.name, quelle: "ma" });
    await lnRepository.entfernen({ key: `${TAG}|0|1`, grund: "Falsche Datei hochgeladen" });
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`] && lnState[`${TAG}|0|1`].fileId).toBeFalsy();
  });
});

// ============================================================
//  F · MES ANTRÄGE (6)
// ============================================================
describe("F · mes Anträge (Vorschuss, Tausch, décision, suivi)", () => {
  it("F1 · Vorschuss avec pièce jointe → beantragt, le document est accroché", async () => {
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200,
      grund: "Vorschuss August", dateiId: "f-anhang",
    });
    expect(vs.status).toBe("beantragt");
    expect(vs.dateiId).toBe("f-anhang");
  });
  it("F2 · Schichttausch avec un collègue ciblé", async () => {
    // 06.09.2026 · décision 37 (S29) — LE DÉPÔT EXIGE GRUND ET SCHICHT. Le
    // formulaire du Mitarbeiter ne laisse plus le « — egal — » dans ses deux
    // <select> : la demande nomme la case qu'elle vise, comme l'exécution
    // (`tauschUmsetzbarFehler`) l'exigeait déjà en aval. Anna vise donc son
    // lundi de la semaine du plan, pas « une Schicht quelconque ».
    const t = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch",
      grund: "Tausch mit Bernd", zielMitarbeiterId: BERND.id,
      schichtRef: { weekTag: TAG, block: 0, tag: 1 },
    });
    expect(t.typ).toBe("tausch");
    expect(t.zielMitarbeiterId).toBe(BERND.id);
    expect(t.schichtRef && t.schichtRef.weekTag,
      "la case visée survit au dépôt — sans elle rien ne s'écrit au plan").toBe(TAG);
  });
  it("F3 · genehmigt : la décision est documentée (qui, note)", async () => {
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200, grund: "August",
    });
    const e = await sonstigeAntraegeRepository.antragBearbeiten({
      id: vs.id, status: "genehmigt", notiz: "Auszahlung mit Lohn", bearbeitetVon: "Lohn",
    });
    expect(e.status).toBe("genehmigt");
    expect(e.bearbeitungNotiz).toBe("Auszahlung mit Lohn");
    expect(e.bearbeitetVon).toBe("Lohn");
  });
  it("F4 · abgelehnt : le refus porte sa note — je sais pourquoi", async () => {
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 900, grund: "…",
    });
    const e = await sonstigeAntraegeRepository.antragBearbeiten({
      id: vs.id, status: "abgelehnt", notiz: "Betrag zu hoch", bearbeitetVon: "Lohn",
    });
    expect(e.status).toBe("abgelehnt");
    expect(e.bearbeitungNotiz).toBe("Betrag zu hoch");
    // le demandeur reçoit la décision AVEC sa raison (audit 24.07)
    const n = (await glockeMa(ANNA.id)).find((x) => x.typ === "antrag_entschieden");
    expect(n && n.text).toContain("Betrag zu hoch");
  });
  it("F5 · le suivi liste mes Anträge avec leur état", async () => {
    await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 100, grund: "A" });
    // 06.09.2026 · décision 37 (S29) — le Tausch nomme sa case au dépôt.
    await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch", grund: "B",
      zielMitarbeiterId: BERND.id, schichtRef: { weekTag: TAG, block: 0, tag: 2 } });
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.filter((a) => a.mitarbeiterId === ANNA.id)).toHaveLength(2);
  });
  it("F6 · un Antrag déposé par erreur se supprime", async () => {
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 100, grund: "Fehler" });
    await sonstigeAntraegeRepository.antragLoeschen(vs.id, "Antrag hat sich erledigt");
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.some((a) => a.id === vs.id)).toBe(false);
  });
});

// ============================================================
//  G · MES CHATS (5)
// ============================================================
describe("G · mes chats (Schicht, privé, pièces jointes, synchro)", () => {
  it("G1 · l'équipe de MON Schicht — je sais avec qui je tchatte", () => {
    const week = macheWoche();
    const team = schichtTeam(week, 0, 0).map((x) => x.name || x);
    expect(team).toContain(BERND.name);
  });
  it("G2 · mon message vit dans le salon de MON Schicht — pas ailleurs", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Bin 06:45 da", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t1`)).toHaveLength(0);
  });
  it("G3 · le privé avec un collègue est un AUTRE fil", async () => {
    const konv = `s_${TAG}_b0_t0`;
    const privat = direktKonvId(konv, ANNA.name, BERND.name);
    await chatRepository.senden(privat, { id: "m2", text: "Fährst du mit?", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(privat)).toHaveLength(1);
    expect(await chatRepository.nachrichten(konv)).toHaveLength(0);
  });
  it("G4 · une pièce jointe dans le chat garde son fichier", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, {
      id: "m3", text: "Foto vom Zugang", vonId: ANNA.id, vonName: ANNA.name, dateiId: "f-foto", dateiName: "zugang.jpg",
    });
    const msgs = await chatRepository.nachrichten(`s_${TAG}_b0_t0`);
    expect(msgs[0].dateiId).toBe("f-foto");
  });
  it("G5 · SYNCHRONISATION : deux messages au même instant — les deux restent", async () => {
    const konv = `s_${TAG}_b0_t0`;
    await Promise.all([
      chatRepository.senden(konv, { id: "mA", text: "A", vonId: ANNA.id, vonName: ANNA.name }),
      chatRepository.senden(konv, { id: "mB", text: "B", vonId: BERND.id, vonName: BERND.name }),
    ]);
    expect(await chatRepository.nachrichten(konv)).toHaveLength(2);
  });
});

// ============================================================
//  H · MATÉRIEL, FUHRPARK, PHOTOS, ANNONCES, DOCUMENTS (7)
// ============================================================
describe("H · matériel, Fuhrpark, photos, annonces, documents", () => {
  it("H1 · matériel remis au dépôt : MON accusé de réception engage ma responsabilité", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS-Signalgeber", bestand: 5, kategorie: "ATWS" });
    const bew = await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot",
    });
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const mat = await materialRepository.uebersicht();
    expect(mat.bewegungen.find((b) => b.id === bew.id).empfangBestaetigtTs).toBeTruthy();
  });
  it("H2 · « Mein Material » : je vois ce qui est sorti à MON nom", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Funkgerät", bestand: 3, kategorie: "Funk" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 1,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot",
    });
    const mat = await materialRepository.uebersicht();
    expect(mat.bewegungen.filter((b) => b.empfaengerId === ANNA.id).length).toBeGreaterThan(0);
  });
  it("H3 · ma panne atteint le FUHRPARK — pas le Kraftstoff", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.5" });
    await fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, melder: ANNA.name, beschreibung: "Motorkontrollleuchte",
    });
    expect((await glockeDispo("fuhrpark")).some((x) => /panne|Fahrzeug/i.test(txt(x)))).toBe(true);
    expect((await glockeDispo("kraftstoff")).some((x) => /Motorkontrollleuchte/i.test(txt(x)))).toBe(false);
  });
  it("H4 · ma demande de véhicule est enregistrée chez le Fuhrpark", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: ANNA.id, maName: ANNA.name, grund: "Schicht ohne Auto" });
    const fp = await fuhrparkRepository.uebersicht();
    expect((fp.fahrzeugAnfragen || []).length).toBeGreaterThan(0);
  });
  it("H5 · mes photos de chantier : j'ajoute deux, j'en retire une — la bonne reste", async () => {
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "foto-1", fileId: "f1", name: "vorher.jpg", von: ANNA.name });
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "foto-2", fileId: "f2", name: "unscharf.jpg", von: ANNA.name });
    await dateienRepository.fotoLoeschen(`${TAG}|0`, "foto-2", "", "", "Doppelt hochgeladen");
    const fotos = await dateienRepository.fotosList();
    expect(fotos[`${TAG}|0`]).toHaveLength(1);
    expect(fotos[`${TAG}|0`][0].id).toBe("foto-1");
  });
  it("H6 · je lis l'annonce du Schwarzes Brett — ma lecture est enregistrée", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Helmpflicht", text: "Ab sofort", zielgruppe: ["ma"], von: "Teamleiter", vonRolle: "teamleiter",
    });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: ANNA.id });
    expect(hatGelesen(await anschlaegeRepository.lesungen(), anschlag.id, ANNA.id)).toBe(true);
  });
  it("H7 · mes documents administratifs me sont visibles — enrichis et datés", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Sehtest G25" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2027-08-01" });
    const vw = await verwaltungRepository.uebersicht();
    const meine = dokumenteVon(vw.maDokumente, vw.dokumentTypen, ANNA.id);
    expect(meine).toHaveLength(1);
    expect(meine[0].typName).toBe("Sehtest G25");
  });
});

// ============================================================
//  I · MA JOURNÉE COMPLÈTE — le bilan de vérité (3)
// ============================================================
describe("I · la journée complète du Mitarbeiter", () => {
  it("I1 · confirmer, refuser, rouler, déposer le LN — à la fin, chaque chiffre tombe juste", async () => {
    const week = macheWoche();
    for (const d of [0, 1, 3]) await antworte(week, schichtVon(week, d), "bestaetigt");
    await antworte(week, schichtVon(week, 2), "abgelehnt", { grund: "Arzttermin" });
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = (ks.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38 });
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });

    const st = await statusKarte(week);
    expect(st.get(schichtVon(week, 0).id).st).toBe("bestaetigt");
    expect(st.get(schichtVon(week, 2).id).st).toBe("abgelehnt");
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "la dette reste −12 € après toute la journée").toBe(-12);
    expect((await lnRepository.list())[`${TAG}|0|0`].fileId).toBe("f-ln");
  });
  it("I2 · mon chantier est storniert → je suis prévenue, et mes heures ne comptent plus", async () => {
    const week = macheWoche();
    week.blocks[0].days[0].status = "Storniert";
    expect(weekEinsaetze(week).filter((e) => e.tag === 0).every((e) => !e.wirk.zaehlt)).toBe(true);
    await notificationsRepository.sende({ ...baustelleStorniertNotif(ANNA.id, "Speyer Bf", "Storniert"), id: "st:anna" });
    const n = (await glockeMa(ANNA.id)).find((x) => x.id === "st:anna");
    expect(n).toBeTruthy();
    expect(n.text).toContain("Speyer Bf");
  });
  it("I3 · rien ne fuit : l'affaire disciplinaire de Bernd n'atteint jamais ma cloche", async () => {
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Ausfall Fahrzeug", text: "…", verursacher: [BERND.id], erstelltVon: "Einsatzleitung",
    });
    expect((await glockeMa(BERND.id)).some((x) => /Stellungnahme/i.test(txt(x)))).toBe(true);
    expect((await glockeMa(ANNA.id)).some((x) => /Ausfall Fahrzeug/i.test(txt(x)))).toBe(false);
  });
});
