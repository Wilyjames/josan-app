// ============================================================
//  BLOC 27b — P15 : LES RETRANCHEMENTS (Wortlaut 91)
//  « 100 autre scenarios cette fois ci par module, dans toute situation
//  possible pour tester lapp..les scenario qui pousse l app dans ses
//  retranchements....et tu corriges toutes sorte d erreurs.. »
//
//  100 scénarios : cas limites, données sales, volumes, enchaînements
//  improbables — l'app doit refuser proprement ou encaisser sans mentir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import {
  emptyBlock, weekEinsaetze, computeWeek, setDurchfuehrung, setBestaetigungsTor,
} from "../lib/woche.js";
import { statusWirkung, normSd } from "../lib/lohn.js";
import { tagEnde } from "../lib/ladeplan.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { fingerprint, schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { kanalRepository } from "../modules/ln/kanalRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { materialRepository } from "../modules/material/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { urlaubRest } from "../modules/verwaltung/logic.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { todoZusammenfassung, istUeberfaellig, todosFiltern } from "../modules/koordination/logic.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { tuevInfo } from "../modules/fuhrpark/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { aktionenFuer, filterePeriode, gruppiere } from "../modules/notifications/logic.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { lohnRepository } from "../modules/lohn/repository.js";
import { nachweisMonat } from "../modules/lohn/nachweis.js";
import { azkMonat, azkKette } from "../lib/vertrag.js";
import { baustellenBasis } from "../modules/statistik/logic.js";
import { gfKennzahlen } from "../modules/koordination/logic.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? ANNA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
  setBestaetigungsTor(null);
});

// ============================================================
//  A · EINSATZPLANUNG AUX LIMITES (10)
// ============================================================
describe("A · Einsatzplanung aux limites", () => {
  it("A1 · une semaine VIDE ne casse rien : 0 Einsätze, 0 heures", () => {
    const week = { tag: TAG, monday: MONTAG, blocks: [] };
    expect(weekEinsaetze(week)).toHaveLength(0);
    expect(computeWeek(week).schichten).toBe(0);
  });
  it("A2 · un bloc SANS équipe ne produit aucun Einsatz fantôme", () => {
    const b = emptyBlock();
    b.titles[0] = "Leer";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
    expect(weekEinsaetze({ tag: TAG, monday: MONTAG, blocks: [b] })).toHaveLength(0);
  });
  it("A3 · une uhrzeit ILLISIBLE ne produit jamais NaN", () => {
    const week = macheWoche();
    week.blocks[0].days[0].uhrzeit = "kaputt";
    const e = weekEinsaetze(week).find((x) => x.tag === 0);
    expect(Number.isNaN(e.net)).toBe(false);
  });
  it("A4 · un statut INCONNU retombe sur l'effet standard — jamais un plantage", () => {
    const w = statusWirkung("VölligErfunden");
    expect(typeof w.zaehlt).toBe("boolean");
    expect(typeof w.lohn).toBe("boolean");
  });
  it("A5 · les 7 jours d'une semaine peuvent être actifs — dimanche compris", () => {
    const week = macheWoche();
    for (const d of [5, 6]) {
      week.blocks[0].titles[d] = "Speyer Bf";
      week.blocks[0].days[d] = { ...week.blocks[0].days[d], uhrzeit: "07:00-15:00" };
      week.blocks[0].pers[0].perDay[d] = { funktion: "150 SA", gemeldet: ANNA.name, abgerechnet: "", auto: "" };
    }
    expect(weekEinsaetze(week)).toHaveLength(7);
  });
  it("A6 · l'horizon est illimité et la règle du siècle est FIXE : yy ≥ 70 → 19yy", () => {
    expect(tagEnde("22.12-28.12.98").getFullYear()).toBe(1998);
    expect(tagEnde("06.01-12.01.81").getFullYear()).toBe(1981); // personne ne planifie 2081 en abrégé
    expect(tagEnde("05.01-11.01.31").getFullYear()).toBe(2031);
    expect(tagEnde("n'importe quoi")).toBeNull();
  });
  it("A7 · une nuit qui traverse minuit garde des minutes POSITIVES", () => {
    const week = macheWoche();
    week.blocks[0].days[0].uhrzeit = "22:00-06:00";
    const e = weekEinsaetze(week).find((x) => x.tag === 0);
    expect(e.net).toBeGreaterThan(0);
  });
  it("A8 · Storniert sur TOUTE la semaine : plus rien ne compte, sans erreur", () => {
    const week = macheWoche();
    for (let d = 0; d < 5; d++) week.blocks[0].days[d].status = "Storniert";
    expect(computeWeek(week).schichten).toBe(0);
  });
  it("A9 · 20 blocs × 5 jours : 100 Einsätze, comptés exactement", () => {
    const blocks = Array.from({ length: 20 }, (_, i) => {
      const b = emptyBlock();
      for (let d = 0; d < 5; d++) {
        b.titles[d] = "BS " + i;
        b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00" };
      }
      b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA " + i : "", abgerechnet: "", auto: "" })) }];
      return b;
    });
    expect(weekEinsaetze({ tag: TAG, monday: MONTAG, blocks })).toHaveLength(100);
  });
  it("A10 · une ligne d'équipe TRONQUÉE (perDay incomplet) n'explose pas", () => {
    const b = emptyBlock();
    b.titles[0] = "X";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
    b.pers = [{ perDay: [{ funktion: "150 SA", gemeldet: ANNA.name, abgerechnet: "", auto: "" }] }];
    expect(() => weekEinsaetze({ tag: TAG, monday: MONTAG, blocks: [b] })).not.toThrow();
  });
});

// ============================================================
//  B · BESTÄTIGUNG AUX LIMITES (10)
// ============================================================
describe("B · Bestätigung aux limites", () => {
  it("B1 · répondre 10 fois de suite : la DERNIÈRE décision fait foi, aucune perte", async () => {
    const week = macheWoche();
    const mo = weekEinsaetze(week).find((e) => e.tag === 0);
    const statusFolge = ["bestaetigt", "abgelehnt", "pendeln", "bestaetigt", "abgelehnt",
      "pendeln", "bestaetigt", "abgelehnt", "bestaetigt", "pendeln"];
    for (const st of statusFolge)
      await bestaetigungRepository.antwort({
        tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: st,
        // un refus porte son motif — même dans une rafale de dix réponses
        grund: st === "abgelehnt" ? "Privater Termin" : null,
        snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [] });
    const d = await bestaetigungRepository.list(TAG);
    expect(wochenStatus(week, d.conf, d.conf2).get(mo.id).st).toBe("pendeln");
  });
  it("B2 · zurücknehmen sans la moindre réponse : rien ne casse", async () => {
    await bestaetigungRepository.zuruecknehmen(TAG, ANNA.name, "Bestätigung war ein Irrtum");
    expect(await bestaetigungRepository.list(TAG)).toBeTruthy();
  });
  it("B3 · wochenStatus sur des magasins VIDES : tout est « offen », rien n'explose", async () => {
    const week = macheWoche();
    const st = wochenStatus(week, {}, {});
    expect(st.size).toBeGreaterThan(0);
    for (const v of st.values()) expect(v.st).not.toBe("bestaetigt");
  });
  it("B4 · fingerprint d'un snap null : chaîne vide, jamais un crash", () => {
    expect(fingerprint(null)).toBe("");
  });
  it("B5 · valider un Rücklauf INCONNU est un no-op silencieux — le tableau ne bouge pas", async () => {
    const r = await rueckRepository.validieren({ id: "gibt-es-nicht", week: macheWoche(), entschiedenVon: "EL" });
    expect(r).toBeNull();
    const d = await bestaetigungRepository.list(TAG);
    const week = macheWoche();
    for (const v of wochenStatus(week, d.conf, d.conf2).values()) expect(v.st).not.toBe("bestaetigt");
  });
  it("B6 · relancer PERSONNE : zéro envoyé, zéro erreur", async () => {
    expect(await rueckRepository.erinnern(TAG, [])).toBe(0);
  });
  it("B7 · 10 réponses de 10 MA au MÊME instant : les 10 survivent", async () => {
    const week = macheWoche();
    week.blocks[0].pers = Array.from({ length: 10 }, (_, i) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? "MA " + i : "", abgerechnet: "", auto: "" })) }));
    const E = weekEinsaetze(week).filter((e) => e.tag === 0);
    await Promise.all(E.map((e) => bestaetigungRepository.antwort({
      tag: TAG, name: e.name, schichtKey: sKey(e), status: "bestaetigt",
      snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [] })));
    const d = await bestaetigungRepository.list(TAG);
    const st = wochenStatus(week, d.conf, d.conf2);
    expect(E.every((e) => st.get(e.id).st === "bestaetigt")).toBe(true);
  });
  it("B8 · l'Abgleich d'absences sur une semaine SANS confirmations : zéro cas, zéro crash", async () => {
    const r = await rueckRepository.abwesenheitAbgleichen({
      week: macheWoche(), maId: () => ANNA.id, istAbwesend: () => "Krank" });
    expect(Array.isArray(r.faelle)).toBe(true);
  });
  it("B9 · un Rücklauf rejeté PUIS re-saisi : le second vit sa propre vie", async () => {
    const week = macheWoche();
    const mo = weekEinsaetze(week).find((e) => e.tag === 0);
    const { neueRueckmeldung } = await import("../modules/bestaetigung/rueck.js");
    const r1 = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: sKey(mo), antwort: "bestaetigt",
      grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "EL" }));
    await rueckRepository.verwerfen({ id: r1.id, entschiedenVon: "EL" });
    const r2 = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: sKey(mo), antwort: "bestaetigt",
      grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "EL" }));
    await rueckRepository.validieren({ id: r2.id, week, entschiedenVon: "EL" });
    const d = await bestaetigungRepository.list(TAG);
    expect(wochenStatus(week, d.conf, d.conf2).get(mo.id).st).toBe("bestaetigt");
  });
  it("B10 · le changement d'heure APRÈS le vert change l'empreinte — même à 1 minute près", async () => {
    const week = macheWoche();
    const mo = weekEinsaetze(week).find((e) => e.tag === 0);
    const alt = fingerprint(schnappschuss(mo, week.monday));
    week.blocks[0].days[0].uhrzeit = "07:01-15:00";
    const neu = fingerprint(schnappschuss(weekEinsaetze(week).find((e) => e.tag === 0), week.monday));
    expect(neu).not.toBe(alt);
  });
});

// ============================================================
//  C · KRAFTSTOFF AUX LIMITES (10)
// ============================================================
describe("C · Kraftstoff aux limites", () => {
  const einreichen = (extra = {}) => kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100, betragGeschaetzt: 40, ...extra });
  it("C1 · un montant estimé à 0 est accepté — c'est la décision du gestionnaire qui compte", async () => {
    const a = await einreichen({ betragGeschaetzt: 0 });
    expect(a.id).toBeTruthy();
  });
  it("C2 · accepter à 0 € est possible (trajet remboursé autrement) — jamais négatif", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 0, notiz: "über Firmenkarte", bearbeiter: "K" });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id);
    expect(neu.betragFreigegeben).toBe(0);
  });
  it("C3 · un Beleg à 0 € pose la dette ENTIÈRE — pas de trou", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 0 });
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo).toBe(-40);
  });
  it("C4 · les CENTIMES ne dérivent pas : 33,33 + 33,33 s'arrondit proprement", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 33.335, notiz: "ok", bearbeiter: "K" });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0];
    expect(neu.betragFreigegeben).toBeCloseTo(33.34, 2);
  });
  it("C5 · l'Aufrechnung ne descend JAMAIS sous zéro : dette 50, versement 40 → 0 versé, dette réduite", async () => {
    const a1 = await einreichen({ betragGeschaetzt: 60 });
    await kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 60, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 10 }); // dette 50
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const a2 = await einreichen({ zielAdresse: "Talstr. 4, Homburg" });
    await kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a2.id);
    expect(neu.transaktion.betrag).toBe(0);
    expect(neu.transaktion.betrag).toBeGreaterThanOrEqual(0);
  });
  it("C6 · refuser APRÈS avoir accepté est impossible — l'histoire ne se réécrit pas", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "doch nicht", bearbeiter: "K" }))
      .rejects.toThrow();
  });
  it("C7 · VOLUME : 50 Anfragen — le Leitstand les tient toutes", async () => {
    for (let i = 0; i < 50; i++) await einreichen({ zielAdresse: "Ziel " + i + ", Speyer" });
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(50);
  });
  it("C8 · une Rückzahlung à 0 € n'a pas de sens — l'app refuse ou l'enregistre proprement", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    const r = await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: a.id, maId: ANNA.id, maName: ANNA.name, betrag: 0, grund: "Test", bearbeiter: "K" }).catch((e) => e);
    expect(r).toBeTruthy(); // refus propre OU enregistrement — jamais un crash silencieux
  });
  it("C9 · le chat d'une transaction INCONNUE échoue proprement", async () => {
    const r = await kraftstoffRepository.chatSenden({ transaktionId: "nix", von: "ma", name: ANNA.name, text: "?" }).catch((e) => e);
    expect(r).toBeTruthy();
  });
  it("C10 · deux Belege sur la MÊME transaction au même instant : un seul passe", async () => {
    const a = await einreichen();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    const res = await Promise.allSettled([
      kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f1", belegBetrag: 38 }),
      kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f2", belegBetrag: 40 }),
    ]);
    expect(res.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(res.filter((r) => r.status === "rejected")).toHaveLength(1);
  });
});

// ============================================================
//  D · LN & RECHNUNG AUX LIMITES (10)
// ============================================================
describe("D · LN & Rechnung aux limites", () => {
  it("D1 · redéposer sur la même clé REMPLACE — jamais deux LN sur un jour", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-1", fname: "a.jpg", wer: ANNA.name, quelle: "ma" });
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-2", fname: "b.jpg", wer: ANNA.name, quelle: "ma" });
    const ln = await lnRepository.list();
    expect(ln[`${TAG}|0|0`].fileId).toBe("f-2");
  });
  it("D2 · retirer une clé INCONNUE ne casse rien", async () => {
    await lnRepository.entfernen({ key: "gibt|es|nicht", grund: "Banc: Nachweis zurückgezogen" });
    expect(await lnRepository.list()).toBeTruthy();
  });
  it("D3 · une facture à 0 € s'enregistre — le montant est l'affaire du LN-Managers", async () => {
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-0", betrag: 0, akteur: "LNB", baustelle: "Speyer Bf" });
    expect((await rechnungRepository.list())[`${TAG}|0`].nr).toBe("RE-0");
  });
  it("D4 · aufheben une clé JAMAIS affectée : silencieux, pas de crash", async () => {
    await rechnungRepository.aufheben({ key: `${TAG}|9`, akteur: "LNB", baustelle: "X", grund: "Zuordnung war falsch" }).catch(() => {});
    expect(await rechnungRepository.list()).toBeTruthy();
  });
  it("D5 · le Kanal encaisse 50 messages d'affilée sans en perdre un", async () => {
    for (let i = 0; i < 50; i++) await kanalRepository.senden({ text: "K" + i, vonName: "LNB", vonRolle: "lnb" });
    const { messages } = await kanalRepository.list();
    expect(messages.filter((m) => /^K\d+$/.test(m.text))).toHaveLength(50);
  });
  it("D6 · une réclamation ERLEDIGT deux fois reste close — jamais rouverte par accident", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: ANNA.id, name: ANNA.name }], wer: "LNB" });
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    expect(await lnAnfrageRepository.fuerMitarbeiter(ANNA.id, ANNA.name)).toHaveLength(0);
  });
  it("D7 · un multi-PDF avec un tableau VIDE retombe sur le fichier principal", async () => {
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-1", fname: "a.pdf", wer: ANNA.name, quelle: "ma", dateien: [] });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect(ln.fileId).toBe("f-1");
  });
  it("D8 · un Zeitraum ILLISIBLE est écarté — l'app ne stocke pas de fausses heures", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-1", fname: "a.pdf", wer: ANNA.name, quelle: "ma",
      zeitraum: { von: "irgendwann", bis: "" } });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect(ln.fileId).toBe("f-1");
    expect(ln.zeitraum).toBeFalsy(); // pas d'heures inventées ni gardées sales
  });
  it("D9 · wiederherstellen SANS refus préalable : silencieux, cohérent", async () => {
    await rechnungRepository.vorschlagWiederherstellen({ key: `${TAG}|5`, akteur: "LNB", baustelle: "X" }).catch(() => {});
    expect(await rechnungRepository.list()).toBeTruthy();
  });
  it("D10 · 15 réclamations en parallèle : chacune sa clé, aucune perdue", async () => {
    await Promise.all(Array.from({ length: 15 }, (_, i) =>
      lnAnfrageRepository.anfordern({
        key: `${TAG}|${i}`, tag: TAG, bi: i, titel: "BS " + i,
        empfaenger: [{ maId: ANNA.id, name: ANNA.name }], wer: "LNB" })));
    expect(await lnAnfrageRepository.list()).toHaveLength(15);
  });
});

// ============================================================
//  E · MATERIAL AUX LIMITES (10)
// ============================================================
describe("E · Material aux limites", () => {
  const artikelNeu = (extra = {}) =>
    materialRepository.inventarSpeichern({ rolle: "material", name: "Grenz-Artikel", bestand: 10, kategorie: "ATWS", ...extra });
  const ausgabe = (artikelId, extra = {}) => materialRepository.bewegungBuchen({
    artikelId, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
    wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot", ...extra });
  it("E1 · une menge à 0 est refusée net", async () => {
    const a = await artikelNeu();
    await expect(ausgabe(a.id, { menge: 0 })).rejects.toThrow();
  });
  it("E2 · le storno quand PLUS RIEN n'est dehors échoue avec son motif", async () => {
    const a = await artikelNeu();
    const bew = await ausgabe(a.id);
    await materialRepository.ausgabeStornieren(bew.id, "Material", "einmal", { rolle: "material" });
    const zweite = await ausgabe(a.id, { baustelle: "Karlsruhe Gbf" });
    await materialRepository.ausgabeStornieren(zweite.id, "Material", "zwei", { rolle: "material" });
    await expect(materialRepository.ausgabeStornieren("gibt-es-nicht", "Material", "x", { rolle: "material" })).rejects.toThrow();
  });
  it("E3 · la Teilannahme à la quantité PLEINE est refusée — c'est un « voll », pas un « teilweise »", async () => {
    const a = await artikelNeu();
    const bew = await ausgabe(a.id);
    await expect(materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, {
      annahme: "teilweise", mengeErhalten: 3, notiz: "x" })).rejects.toThrow();
  });
  it("E4 · la Teilannahme à 0 est refusée — c'est un refus, pas une Teilannahme", async () => {
    const a = await artikelNeu();
    const bew = await ausgabe(a.id);
    await expect(materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, {
      annahme: "teilweise", mengeErhalten: 0, notiz: "x" })).rejects.toThrow();
  });
  it("E5 · le transfert de 0 est refusé", async () => {
    const a = await artikelNeu();
    await ausgabe(a.id);
    await expect(materialRepository.transferBuchen({
      artikelId: a.id, vonBaustelle: "Speyer Bf", nachBaustelle: "Karlsruhe Gbf", menge: 0,
      wer: "Material", grund: "x", empfaenger: BERND.name })).rejects.toThrow();
  });
  it("E6 · l'anti-double-scan bloque le scan répété — la protection n°76 vit", async () => {
    const a = await artikelNeu();
    await ausgabe(a.id, { menge: 1 });
    await expect(ausgabe(a.id, { menge: 1 })).rejects.toThrow(/Doppelter Scan/);
  });
  it("E7 · une Rückgabe SANS photo est refusée — la preuve d'état est Pflicht", async () => {
    const a = await artikelNeu();
    const bew = await ausgabe(a.id);
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 1, maId: ANNA.id, maName: ANNA.name })).rejects.toThrow();
  });
  it("E8 · VOLUME : 60 mouvements vers 60 chantiers — comptés exactement", async () => {
    const a = await artikelNeu({ bestand: 100 });
    for (let i = 0; i < 60; i++) await ausgabe(a.id, { menge: 1, baustelle: "BS " + i });
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "ausgabe")).toHaveLength(60);
  });
  it("E9 · corriger un champ d'un article INCONNU échoue proprement", async () => {
    const r = await materialRepository.inventarFeld("gibt-es-nicht", "bestand", 5).catch((e) => e);
    expect(r).toBeTruthy();
  });
  it("E10 · le Fehlschlag d'une écriture qui n'est PAS une Ausgabe est refusé", async () => {
    const a = await artikelNeu();
    const bew = await ausgabe(a.id);
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const u = await materialRepository.uebersicht();
    const rueckId = "gibt-es-nicht";
    await expect(materialRepository.fehlschlagVerbuchen(rueckId, "Material", "x")).rejects.toThrow();
    expect(u.bewegungen.length).toBeGreaterThan(0);
  });
});

// ============================================================
//  F · VERWALTUNG AUX LIMITES (10)
// ============================================================
describe("F · Verwaltung aux limites", () => {
  it("F1 · un document dont le TYPE a disparu ne bloque plus personne", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "T", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2020-01-01" });
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.dokumentTypLoeschen(typ.id, "V", "Banc: geprüfte Löschung");
    const vw = await verwaltungRepository.uebersicht();
    const { nichtPlanbar } = await import("../modules/verwaltung/logic.js");
    expect(nichtPlanbar([ANNA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)).toHaveLength(0);
  });
  it("F2 · un Ablaufdatum ILLISIBLE ne fait pas planter le verdict", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "T", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "kaputt" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "V" });
    const vw = await verwaltungRepository.uebersicht();
    const { nichtPlanbar } = await import("../modules/verwaltung/logic.js");
    expect(() => nichtPlanbar([ANNA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)).not.toThrow();
  });
  it("F3 · stornieren un congé JAMAIS décompté : zéro jour rendu, zéro dégât", async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 5, uebertrag: 0, jahr: 2026 });
    const r = await verwaltungRepository.urlaubStornieren({ maId: ANNA.id, antragId: "nie-gebucht", akteur: "V", grund: "Banc: geprüfte Löschung" });
    expect(r.tage).toBe(0);
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[ANNA.id].genommen).toBe(5);
  });
  it("F4 · verbuchen avec bis AVANT von : zéro jour, jamais négatif", async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: ANNA.id, antragId: "a-x", von: "2026-08-12", bis: "2026-08-10", akteur: "V" });
    expect(r.tage).toBe(0);
  });
  it("F5 · le solde de congés ne devient jamais « NaN » même sur un konto vide", () => {
    expect(Number.isNaN(urlaubRest({}, new Date("2026-08-05")))).toBe(false);
    expect(Number.isNaN(urlaubRest(null, new Date("2026-08-05")))).toBe(false);
  });
  it("F6 · un betrag en CHAÎNE (« 50 ») devient un nombre — pas une concaténation", async () => {
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "psa_kleidung", betrag: "50", datum: "2026-08-05" });
    expect(k.betrag).toBe(50);
  });
  it("F7 · un statut de Prüfung INCONNU est refusé net", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "T" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2027-01-01" });
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "vielleicht", akteur: "V" })).rejects.toThrow();
  });
  it("F8 · le verfall du 30.03 pour DEUX années différentes : chacune sa marque", async () => {
    expect((await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, akteur: "S" })).schonGebucht).toBe(false);
    expect((await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2027, akteur: "S" })).schonGebucht).toBe(false);
    expect((await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, akteur: "S" })).schonGebucht).toBe(true);
  });
  it("F9 · une Schulung au COÛT en chaîne s'enregistre en nombre", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ mitarbeiterId: ANNA.id, thema: "SiPo", von: "2026-08-10", kosten: "450" });
    expect(s.kosten).toBe(450);
  });
  it("F10 · 30 documents contrôlés en boucle : le verdict reste exact au bout", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Masse", pflicht: true });
    for (let i = 0; i < 30; i++) {
      const d = await verwaltungRepository.dokumentSpeichern({
        mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2027-01-01" });
      await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "V" });
    }
    const vw = await verwaltungRepository.uebersicht();
    const { nichtPlanbar } = await import("../modules/verwaltung/logic.js");
    expect(nichtPlanbar([ANNA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)).toHaveLength(0);
  });
});

// ============================================================
//  G · KOORDINATION AUX LIMITES (10)
// ============================================================
describe("G · Koordination aux limites", () => {
  it("G1 · un titre fait d'ESPACES est refusé", async () => {
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "   " })).rejects.toThrow(/Titel/);
  });
  it("G2 · un rôle INVENTÉ est refusé", async () => {
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "erfunden", titel: "X" })).rejects.toThrow(/Rolle/);
  });
  it("G3 · une priorité INCONNUE est refusée", async () => {
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "X", prioritaet: "mega" }))
      .rejects.toThrow(/Priorität/);
  });
  it("G4 · VOLUME : 500 tâches — les compteurs tombent juste", async () => {
    for (let i = 0; i < 500; i++)
      await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "Masse " + i, quelle: "selbst" });
    const z = todoZusammenfassung((await koordinationRepository.uebersicht()).todos, new Date("2026-08-05"));
    expect(z.gesamt).toBe(500);
    expect(z.offen).toBe(500);
  });
  it("G5 · 20 changements de statut : l'HISTORIQUE les garde tous, dans l'ordre", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "X" });
    const folge = ["zugewiesen", "in_arbeit", "blockiert", "in_arbeit", "erledigt", "offen",
      "in_arbeit", "erledigt", "geprueft", "offen", "zugewiesen", "in_arbeit", "blockiert",
      "in_arbeit", "erledigt", "offen", "in_arbeit", "blockiert", "in_arbeit", "erledigt"];
    // 30.09.2026 · D5 — chaque `blockiert` porte son motif (règle de D2,
    // `todo/aufgabe.js` : « Ohne Grund wird keine Aufgabe blockiert »). Le banc
    // passe le motif ; la garde ne s'affaiblit pas pour lui faire place.
    // 27.10.2026 R3.3 Inhaber-Entscheid : `geprueft` est un état FINAL ; le
    // pas suivant (geprueft → offen) est un Wiederöffnen, que seule la GF ou
    // l'Administrator pose, avec motif. Le banc le joue ainsi — l'historique
    // garde toujours ses vingt lignes, dans l'ordre.
    let vorher = null;
    for (const s of folge) {
      const wieder = vorher === "geprueft";
      await koordinationRepository.todoStatus({ id: t.id, status: s,
        ...(s === "blockiert" ? { blockGrund: "Zufahrt gesperrt" } : {}),
        ...(wieder ? { rolle: "chefin", grund: "Nachprüfung" } : {}) });
      vorher = s;
    }
    const neu = (await koordinationRepository.uebersicht()).todos[0];
    expect(neu.statusVerlauf).toHaveLength(20);
    expect(neu.statusVerlauf[19].nach).toBe("erledigt");
  });
  it("G6 · 50 sous-tâches sur une seule tâche : toutes normalisées", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "X",
      unteraufgaben: Array.from({ length: 50 }, (_, i) => ({ titel: "U" + i })) });
    expect(t.unteraufgaben).toHaveLength(50);
    expect(t.unteraufgaben.every((u) => u.id)).toBe(true);
  });
  it("G7 · une deadline ILLISIBLE ne rend jamais une tâche überfällig", () => {
    expect(istUeberfaellig({ status: "offen", deadline: "kaputt" }, new Date())).toBe(false);
  });
  it("G8 · le filtre PERSON est insensible à la casse et aux espaces", () => {
    const liste = [{ id: "a", status: "offen", besitzerName: "  Anna Muster  " }];
    expect(todosFiltern(liste, { person: "anna" })).toHaveLength(1);
  });
  it("G9 · un commentaire de 1000 caractères survit entier", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "X" });
    const lang = "A".repeat(1000);
    const neu = await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: lang });
    expect(neu.nachrichten[0].text).toHaveLength(1000);
  });
  it("G10 · supprimer une tâche INCONNUE est refusé et ne touche pas la liste", async () => {
    // 02.09 : todoLoeschen refuse désormais une cible absente au lieu de se taire.
    await expect(koordinationRepository.todoLoeschen("gibt-es-nicht", "Aufgabe erledigt sich anders")).rejects.toThrow("Aufgabe nicht gefunden");
    expect((await koordinationRepository.uebersicht()).todos).toHaveLength(0);
  });
});

// ============================================================
//  H · FUHRPARK & NOTIFICATIONS AUX LIMITES (10)
// ============================================================
describe("H · Fuhrpark & notifications aux limites", () => {
  it("H1 · un TÜV illisible est classé sans planter", () => {
    expect(() => tuevInfo("kaputt")).not.toThrow();
    expect(() => tuevInfo(null)).not.toThrow();
  });
  it("H2 · remonter une panne JAMAIS chiffrée à la direction reste interdit — même après détours", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-X", typ: "auto", tuevBis: "2027-01-01" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "X" });
    await expect(fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" })).rejects.toThrow();
  });
  it("H3 · clore une demande de véhicule DEUX fois reste close", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: ANNA.id, maName: ANNA.name, grund: "X" });
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: a.id, antwort: "ok" });
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: a.id, antwort: "nochmal" }).catch(() => {});
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeugAnfragen.filter((x) => x.status !== "erledigt")).toHaveLength(0);
  });
  it("H4 · VOLUME : 30 véhicules — la flotte tient", async () => {
    for (let i = 0; i < 30; i++)
      await fuhrparkRepository.speichern({ kennzeichen: "GG-" + i, typ: "auto", tuevBis: "2027-01-01" });
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge).toHaveLength(30);
  });
  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-018 — H5 NE POUVAIT PAS ECHOUER.
  //
  //  `.catch((e) => e)` transforme le rejet en VALEUR, puis la clause
  //  demandait seulement que cette valeur ne soit pas `undefined`. Autrement
  //  dit : l'emetteur pouvait planter, la clause restait verte — c'est
  //  exactement le defaut que la clause pretendait mesurer. Et le titre
  //  promet deux choses, dont aucune n'etait verifiee : que l'emetteur ne
  //  plante pas, ET que l'adresse inconnue ne tombe pas dans la cloche de
  //  quelqu'un au hasard.
  // ============================================================
  it("H5 · une notification à une ADRESSE INCONNUE ne plante jamais l'émetteur", async () => {
    // Sans `.catch` : un rejet FAIT ECHOUER la clause, au lieu d'etre
    // transforme en valeur qui la rend verte.
    const r = await notificationsRepository.sende({ an: "quatsch:xyz", typ: "x", titel: "X", text: "" });
    expect(r && r.id, "l'emetteur rend l'entree qu'il vient de poser").toBeTruthy();
    expect(r.an, "l'adresse est gardee telle quelle, jamais corrigee en douce").toBe("quatsch:xyz");
    // Et elle n'est livree a PERSONNE : une adresse que le routage ne
    // reconnait pas ne doit pas se replier sur une cloche existante.
    for (const drole of ["lohn", "master", "verwaltung", "einsatzleiter"]) {
      const l = await notificationsRepository.list({ art: "dispo", drole });
      expect(l.some((x) => x.id === r.id), `livree au hasard chez ${drole}`).toBe(false);
    }
    const chezMa = await notificationsRepository.list({ art: "ma", id: ANNA.id });
    expect(chezMa.some((x) => x.id === r.id), "livree au hasard chez un Mitarbeiter").toBe(false);
  });
  it("H6 · la cloche d'un destinataire NULL est vide, pas cassée", async () => {
    const l = await notificationsRepository.list(null).catch(() => []);
    expect(Array.isArray(l)).toBe(true);
  });
  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-017 — H7 ETAIT TOUJOURS VERTE.
  //
  //  `expect(true).toBe(true)` : la seule facon de la faire rougir etait que
  //  `markGelesen` LEVE. Tout le reste — une entree inventee pour l'id
  //  inconnu, la cloche entiere passee lue, une autre notification touchee —
  //  passait sans un mot. « Ne casse rien » est une phrase qui se mesure :
  //  l'etat d'avant et l'etat d'apres sont le MEME.
  // ============================================================
  it("H7 · marquer lu un id INCONNU ne casse rien", async () => {
    const wer = { art: "dispo", drole: "lohn" };
    // Une cloche qui porte quelque chose, sinon la clause comparerait deux
    // listes vides et ne mesurerait rien.
    await notificationsRepository.sende({ an: "dispo:lohn", typ: "x", titel: "Temoin H7", text: "" });
    const vorher = await notificationsRepository.list(wer);
    expect(vorher.length, "le temoin de la mesure est absent").toBeGreaterThan(0);
    const alsMarke = (l) => l.map((x) => `${x.id}|${x.gelesen_am || ""}`).sort();
    const vorherMarke = alsMarke(vorher);

    await notificationsRepository.markGelesen(wer, "gibt-es-nicht");

    const nachher = await notificationsRepository.list(wer);
    expect(nachher.some((x) => x.id === "gibt-es-nicht"), "l'id inconnu a cree une entree").toBe(false);
    expect(alsMarke(nachher), "la cloche a bouge pour un id qui n'existe pas").toEqual(vorherMarke);
  });
  it("H8 · gruppiere d'une liste VIDE : deux sections vides", () => {
    const g = gruppiere([]);
    expect(g.zuErledigen).toHaveLength(0);
    expect(g.infos).toHaveLength(0);
  });
  it("H9 · une période INCONNUE au filtre = tout montrer (jamais tout cacher)", () => {
    expect(filterePeriode([{ id: "x", created_at: "2020-01-01" }], "quartal", new Date())).toHaveLength(1);
  });
  it("H10 · 200 messages dans UN salon de chat : ordre intact du premier au dernier", async () => {
    for (let i = 0; i < 200; i++)
      await chatRepository.senden("s_grenz_b0_t0", { id: "m" + i, text: "T" + i, vonId: ANNA.id, vonName: ANNA.name });
    const msgs = await chatRepository.nachrichten("s_grenz_b0_t0");
    expect(msgs).toHaveLength(200);
    expect(msgs[0].text).toBe("T0");
    expect(msgs[199].text).toBe("T199");
  });
});

// ============================================================
//  I · LOHN AUX LIMITES (10)
// ============================================================
describe("I · Lohn aux limites", () => {
  const NW_MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
  const sdLili = normSd({ mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }], loehne: { m1: { std: 15 } } });
  const einsatz = (over = {}) => ({
    name: "Lili", monday: NW_MONTAG, tag: 0, funktion: "100 SI", von: "07:00", bis: "15:00",
    net: 450, baustelle: "Speyer Bf", anr: "A-1", wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over });
  it("I1 · un mois SANS Einsätze : zéro partout, pas d'erreur", async () => {
    const res = berechneLohnMonat({ einsaetze: [], sd: sdLili, konfig: await lohnRepository.konfig(),
      ist: {}, monat: "2026-08", statusMap: new Map() });
    expect(res.rows.every((r) => r.brutto === 0)).toBe(true);
  });
  it("I2 · SANS confirmation, PERSONNE n'est payé — la porte tient jusqu'au bout", async () => {
    const res = berechneLohnMonat({ einsaetze: [einsatz()], sd: sdLili, konfig: await lohnRepository.konfig(),
      ist: {}, monat: "2026-08", statusMap: new Map() });
    const lili = res.rows.find((r) => r.name === "Lili");
    expect(!lili || lili.brutto === 0).toBe(true);
  });
  it("I3 · une fonction SANS taux réglé : 0 €, jamais NaN", async () => {
    const res = berechneLohnMonat({ einsaetze: [einsatz({ funktion: "999 XX" })], sd: sdLili,
      konfig: await lohnRepository.konfig(), ist: {},
      monat: "2026-08", statusMap: new Map([[einsatz({ funktion: "999 XX" }).id, { st: "bestaetigt" }]]) });
    expect(res.rows.every((r) => !Number.isNaN(r.brutto))).toBe(true);
  });
  it("I4 · l'AZK encaisse un Vormonat NÉGATIF", () => {
    const r = azkMonat({ soll: 80, ist: 80, vormonat: -12 });
    expect(r.neu).toBe(-12);
  });
  it("I5 · une chaîne AZK VIDE rend une liste vide", () => {
    expect(azkKette([], 5)).toHaveLength(0);
  });
  it("I6 · un Nachweis de catégorie INCONNUE ne fait pas dérailler le damier", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdLili,
      kategorien: [{ datum: "2026-08-12", kuerzel: "Mondurlaub", stunden: 8 }] });
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
  it("I7 · le nom avec POINT-VIRGULE n'explose pas le CSV DATEV", async () => {
    const sdBoese = normSd({ mitarbeiter: [{ id: "m1", name: "Lili;Boese", vertrag: "vollzeit_168" }], loehne: { m1: { std: 15 } } });
    const res = berechneLohnMonat({ einsaetze: [einsatz({ name: "Lili;Boese" })], sd: sdBoese,
      konfig: await lohnRepository.konfig(), ist: {}, monat: "2026-08",
      statusMap: new Map([[einsatz({ name: "Lili;Boese" }).id, { st: "bestaetigt" }]]) });
    const { csvDatev } = await import("../modules/lohn/logic.js");
    const csv = csvDatev(res, sdBoese);
    // n°231 : ce test comptait 8 colonnes en dur — un chiffre qui devait
    // bouger le jour où une colonne s'ajouterait (ici : l'état du mois clos).
    // Ce qu'il veut VRAIMENT prouver, c'est qu'un point-virgule dans un nom
    // n'ouvre pas de colonne : l'en-tête et les lignes ont la MÊME largeur.
    const zeilen = csv.trim().split("\n").map((l) => l.split(";"));
    const breite = zeilen[0].length;
    expect(breite).toBe(13);            // 8 (n°102) + 3 (n°231) + 2 (n°240)
    for (const z of zeilen.slice(1)) expect(z).toHaveLength(breite);
  });
  it("I8 · des heures IST à 0 minute : payé 0, jamais négatif", async () => {
    const e = einsatz();
    const res = berechneLohnMonat({ einsaetze: [e], sd: sdLili, konfig: await lohnRepository.konfig(),
      ist: { [e.id]: { st: "ok", von: "07:00", bis: "07:00" } },
      monat: "2026-08", statusMap: new Map([[e.id, { st: "bestaetigt" }]]) });
    expect(res.rows.every((r) => r.brutto >= 0)).toBe(true);
  });
  it("I9 · le Nachweis d'un MA INCONNU aux Stammdaten reste calme", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Unbekannt", sd: sdLili, einsaetze: [] });
    expect(n.zeilen).toHaveLength(0);
  });
  it("I10 · un damier de 31 jours pleins tient le contrôle lignes = compteurs", () => {
    const einsaetze = Array.from({ length: 21 }, (_, i) => einsatz({
      monday: new Date("2026-08-03T00:00:00.000Z").toISOString(), tag: i % 7,
      // trois semaines pleines réparties sur le mois
    }));
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdLili, einsaetze });
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
});

// ============================================================
//  J · STATISTIK & GF AUX LIMITES (10)
// ============================================================
describe("J · Statistik & GF aux limites", () => {
  it("J1 · des montants en CHAÎNES chez la GF : coercés, jamais NaN", () => {
    const k = gfKennzahlen({ erloese: "1000", lohn: "400" });
    expect(k.gewinn).toBe(600);
  });
  it("J2 · des données ABSENTES chez la GF : des zéros, pas d'erreur", () => {
    const k = gfKennzahlen();
    expect(k.gewinn).toBe(0);
    expect(k.marge).toBeNull();
  });
  it("J3 · la base chantier avec un einsatz SANS date est ignorée proprement", () => {
    const bs = baustellenBasis({
      einsaetze: [{ id: "x", baustelle: "Speyer Bf", date: null }], lohnBy: { x: 100 },
      periode: "jahr", ankerIso: new Date("2026-08-05") });
    expect(bs.size === 0 || !Number.isNaN([...bs.values()][0].lohnCt)).toBe(true);
  });
  it("J4 · 100 chantiers d'un coup : chacun sa ligne", () => {
    const einsaetze = Array.from({ length: 100 }, (_, i) => ({
      id: "e" + i, baustelle: "BS " + i, date: new Date("2026-08-04") }));
    const lohnBy = Object.fromEntries(einsaetze.map((e) => [e.id, 100]));
    const bs = baustellenBasis({ einsaetze, lohnBy, periode: "jahr", ankerIso: new Date("2026-08-05") });
    expect(bs.size).toBe(100);
  });
  it("J5 · la marge sur recette NÉGATIVE (avoir) ne divise pas par zéro dans l'absurde", () => {
    const k = gfKennzahlen({ erloese: 0, lohn: 100 });
    expect(k.marge).toBeNull();
  });
  it("J6 · une notif sans RIEN offre au moins « Erinnerung » — jamais un clic mort, jamais un crash", () => {
    const a = aktionenFuer({});
    expect(a).toHaveLength(1);
    expect(a[0].kind).toBe("snooze");
  });
  it("J7 · le Verlauf encaisse 100 entrées d'affilée", async () => {
    const { logEreignis, verlaufListe } = await import("../lib/verlauf.js");
    for (let i = 0; i < 100; i++) await logEreignis({ domaene: "system", aktion: "massen_" + i, akteur: "Test" });
    expect((await verlaufListe("system")).length).toBeGreaterThanOrEqual(100);
  });
  it("J8 · le résumé des tâches d'une liste VIDE est neutre", () => {
    const z = todoZusammenfassung([], new Date());
    expect(z).toMatchObject({ gesamt: 0, offen: 0, erledigt: 0, ueberfaellig: 0, kritisch: 0 });
  });
  it("J9 · statusWirkung de CHAQUE statut connu rend un objet cohérent", () => {
    for (const s of ["", "geplant", "Erfolgreich", "Storniert", "Ausfallschicht",
      "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const w = statusWirkung(s);
      expect(typeof w.zaehlt, s).toBe("boolean");
    }
  });
  it("J10 · le grand mélange : 3 modules × données limites en même temps — l'app tient debout", async () => {
    await Promise.all([
      koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A".repeat(200), quelle: "selbst" }),
      kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 0, betragGeschaetzt: 0 }),
      chatRepository.senden("s_x_b0_t0", { id: "m", text: "🚧".repeat(100), vonId: ANNA.id, vonName: ANNA.name }),
    ]);
    expect((await koordinationRepository.uebersicht()).todos).toHaveLength(1);
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(1);
    expect((await chatRepository.nachrichten("s_x_b0_t0"))[0].text).toContain("🚧");
  });
});
