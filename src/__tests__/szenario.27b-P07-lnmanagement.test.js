// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P07 : LN-MANAGEMENT (lnb)
//  (Wortlaut 83 — 50 scénarios clés : liste de travail ohne-LN,
//   réclamations aux Sakras (relance sans doublon), prüfen/refuser
//   avec escalade au 2e refus, re-zuordnen sans doublon, chaque
//   Baustelle a LN + Rechnung (Abgleich, multi-chantiers, refus/
//   rétablissement), Sakra-Kanal (groupe + épingle + lu), fichiers
//   (suppression tracée), Verlauf, synchro & volume n°85.)
// ============================================================
import "./_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie } from "./_kasten-ohne-paie/kasten.js";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { kanalRepository } from "../modules/ln/kanalRepository.js";
import { lnManagementListe, arbeitsliste } from "../modules/ln/management.js";
import { postfachLn } from "../modules/dateien/logic.js";
import { sammleDokumente, wendeOverlayAn } from "../modules/datencenter/logic.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const LNB = "LN-Management";
const FABIAN = { id: "ma-fabian", name: "Arvid Brachfeld" };
const OMAR = { id: "ma-omar", name: "Omar Bilal" };
const TEAM = { id: "ma-team", name: "Rest Team" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

/** Trois chantiers : Speyer (Sakra Fabian), Karlsruhe (2 Sakras), Homburg. */
function macheWoche() {
  const orte = [
    { titel: "Speyer Bf", anr: "A-4711", leute: [{ ma: FABIAN, fn: "150 SA" }] },
    { titel: "Karlsruhe Gbf", anr: "A-4712", leute: [{ ma: FABIAN, fn: "150 SA" }, { ma: OMAR, fn: "150 SA" }] },
    { titel: "Homburg", anr: "A-4713", leute: [{ ma: TEAM, fn: "200 ARB" }] },
  ];
  const blocks = orte.map((o) => {
    const b = emptyBlock();
    b.addr = `Adresse ${o.titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = o.titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: o.anr,
        ap: "Herr Klein · 0170 111 · klein@db.de" };
    }
    b.pers = o.leute.map((l) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? l.fn : "", gemeldet: d < 5 ? l.ma.name : "", abgerechnet: "", auto: "",
      })),
    }));
    return b;
  });
  return { tag: TAG, monday: MONTAG, blocks };
}
const lnRein = (key, fileId, wer = FABIAN.name) =>
  lnRepository.einreichen({ key, fileId, fname: fileId + ".jpg", wer, quelle: "ma" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · LISTE DE TRAVAIL & RÉCLAMATIONS AUX SAKRAS (8)
// ============================================================
describe("A · la liste ohne-LN & les réclamations", () => {
  itMitPaie("A1 · au départ, TOUT est à faire : 15 jours-chantiers sans LN", () => {
    const liste = lnManagementListe(macheWoche(), {});
    expect(arbeitsliste(liste).filter((e) => e.needsLn)).toHaveLength(15);
  });
  it("A2 · la réclamation atteint le Sakra — notifié ET dans sa liste", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
      von: "2026-08-03", bis: "2026-08-07",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB,
    });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name)).toHaveLength(1);
    expect((await glockeMa(FABIAN.id)).some((x) => /Leistungsnachweis|LN/i.test(txt(x)))).toBe(true);
  });
  it("A3 · un Sakra sur DEUX chantiers reçoit DEUX réclamations distinctes", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|1`, tag: TAG, bi: 1, titel: "Karlsruhe Gbf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }, { maId: OMAR.id, name: OMAR.name }], wer: LNB });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name)).toHaveLength(2);
    expect(await lnAnfrageRepository.fuerMitarbeiter(OMAR.id, OMAR.name)).toHaveLength(1);
  });
  it("A4 · réclamer DEUX FOIS = relance, jamais doublon", async () => {
    for (let i = 0; i < 2; i++)
      await lnAnfrageRepository.anfordern({
        key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
        empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    const alle = await lnAnfrageRepository.list();
    expect(alle.filter((x) => x.key === `${TAG}|0`)).toHaveLength(1);
  });
  it("A5 · la réclamation à TOUTE l'équipe passe aussi", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|2`, tag: TAG, bi: 2, titel: "Homburg",
      empfaenger: [{ maId: TEAM.id, name: TEAM.name }], wer: LNB, ganzesTeam: true });
    expect(await lnAnfrageRepository.fuerMitarbeiter(TEAM.id, TEAM.name)).toHaveLength(1);
  });
  it("A6 · livré → la réclamation se CLÔT : on ne relance pas qui a rendu", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name)).toHaveLength(0);
  });
  itMitPaie("A7 · pour chaque chantier ohne LN : la ligne Ansprechpartner est disponible", () => {
    const week = macheWoche();
    const offen = arbeitsliste(lnManagementListe(week, {})).filter((e) => e.needsLn);
    expect(offen.length).toBeGreaterThan(0);
    expect(week.blocks[0].days[0].ap).toContain("Herr Klein");
    expect(week.blocks[0].days[0].ap).toContain("0170 111");
  });
  it("A8 · la réclamation d'un chantier n'atteint PAS le Sakra d'un autre", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    expect(await lnAnfrageRepository.fuerMitarbeiter(OMAR.id, OMAR.name)).toHaveLength(0);
  });
});

// ============================================================
//  B · PRÜFEN : ACCEPTER, REFUSER, ESCALADE, RE-ZUORDNEN (8)
// ============================================================
describe("B · prüfen — accepter, refuser (escalade), re-zuordnen", () => {
  it("B1 · un LN accepté pose la coche sur SON jour", async () => {
    const week = macheWoche();
    await lnRein(`${TAG}|0|0`, "f-1");
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    const neu = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(neu[`${TAG}|0|0`].st);
    expect(postfachLn(week, 0, neu).ohneLn).toBe(4);
  });
  it("B2 · quatre LN acceptés → il ne reste qu'UN jour sans LN sur ce chantier", async () => {
    const week = macheWoche();
    for (const d of [0, 1, 2, 3]) await lnRein(`${TAG}|0|${d}`, `f-${d}`);
    let lnState = await lnRepository.list();
    for (const d of [0, 1, 2, 3])
      await lnManagementRepository.akzeptieren({
        key: `${TAG}|0|${d}`, rec: lnState[`${TAG}|0|${d}`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    lnState = await lnRepository.list();
    expect(postfachLn(week, 0, lnState).ohneLn).toBe(1);
  });
  it("B3 · un PREMIER refus n'escalade pas — le déposant apprend le refus AVEC le motif", async () => {
    await lnRein(`${TAG}|1|0`, "f-x");
    const lnState = await lnRepository.list();
    _resetDemo();
    const r = await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "unleserlich",
      note: "Unterschrift fehlt", akteur: LNB, baustelle: "Karlsruhe Gbf",
      wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    expect(r.eskalation).toBe(false);
    expect((await glockeMa(FABIAN.id)).some((x) => /abgelehnt|Unterschrift/i.test(txt(x)))).toBe(true);
  });
  it("B4 · le DEUXIÈME refus escalade jusqu'au Teamleiter", async () => {
    await lnRein(`${TAG}|1|0`, "f-x");
    let lnState = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "unleserlich", note: "1",
      akteur: LNB, baustelle: "Karlsruhe Gbf", wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    lnState = await lnRepository.list();
    _resetDemo();
    const r2 = await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "falsche_baustelle", note: "immer noch",
      akteur: LNB, baustelle: "Karlsruhe Gbf", wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    expect(r2.eskalation).toBe(true);
    expect((await glockeDispo("teamleiter")).some((x) => /Eskalation/i.test(txt(x)))).toBe(true);
  });
  it("B5 · après un refus, le Sakra peut REDÉPOSER — le nouveau remplace", async () => {
    await lnRein(`${TAG}|1|0`, "f-alt");
    let lnState = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "unleserlich", note: "neu bitte",
      akteur: LNB, baustelle: "Karlsruhe Gbf", wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    await lnRein(`${TAG}|1|0`, "f-neu");
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|1|0`].fileId).toBe("f-neu");
  });
  it("B6 · un LN juste mais MAL RATTACHÉ se re-zuordne — déplacé, jamais dupliqué", async () => {
    await lnRein(`${TAG}|2|0`, "f-falsch", TEAM.name);
    let lnState = await lnRepository.list();
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|2|0`, zielKey: `${TAG}|2|1`, rec: lnState[`${TAG}|2|0`],
      akteur: LNB, vonBaustelle: "Homburg", zielBaustelle: "Homburg" });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|2|0`]).toBeFalsy();
    expect(lnState[`${TAG}|2|1`].fileId).toBe("f-falsch");
    expect(Object.values(lnState).filter((r) => r && r.fileId === "f-falsch")).toHaveLength(1);
  });
  it("B7 · un LN reçu par un AUTRE canal (mail) se marque « erhalten »", async () => {
    await lnRepository.einreichen({ key: `${TAG}|2|2`, fileId: "f-mail", fname: "Mail.pdf", wer: TEAM.name, quelle: "ln_manager" });
    const lnState = await lnRepository.list();
    await lnManagementRepository.alsErhalten({
      key: `${TAG}|2|2`, rec: lnState[`${TAG}|2|2`], akteur: LNB, baustelle: "Homburg", wer: TEAM.name });
    expect((await lnRepository.list())[`${TAG}|2|2`].st).toBeTruthy();
  });
  it("B8 · le manager téléverse LUI-MÊME un LN (du client) sur une période", async () => {
    await lnManagementRepository.lnHochladen({
      key: `${TAG}|2|3`, fileId: "f-kunde", fname: "Kunde.pdf",
      akteur: LNB, baustelle: "Homburg", von: "2026-08-06", bis: "2026-08-06", tage: [3] });
    expect((await lnRepository.list())[`${TAG}|2|3`].fileId).toBe("f-kunde");
  });
});

// ============================================================
//  C · RECHNUNG-ABGLEICH — chaque Baustelle a LN + RE (8)
// ============================================================
describe("C · le Rechnung-Abgleich", () => {
  it("C1 · une facture confirmée porte nom et acteur sur la Zuordnung", async () => {
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-2026-118", betrag: 4820.5, akteur: LNB, baustelle: "Speyer Bf" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr).toBe("RE-2026-118");
    expect(rz[`${TAG}|0`].von).toBe(LNB);
  });
  it("C2 · une facture qui couvre PLUSIEURS chantiers : les deux portent le même numéro", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|1`, `${TAG}|2`], nr: "RE-2026-119", betrag: 12000,
      von: "2026-08-03", bis: "2026-08-07", akteur: LNB, baustellen: ["Karlsruhe Gbf", "Homburg"], anr: "A-4712" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|1`].nr).toBe("RE-2026-119");
    expect(rz[`${TAG}|2`].nr).toBe("RE-2026-119");
  });
  it("C3 · refuser une proposition — le refus est TRACÉ", async () => {
    await rechnungRepository.ablehnen({ key: `${TAG}|0`, nr: "RE-999", betrag: 100, akteur: LNB, baustelle: "Speyer Bf", grund: "Vorschlag passt nicht" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].abgelehnt_von).toBe(LNB);
  });
  it("C4 · un refus se RÉTABLIT — rien n'est perdu", async () => {
    await rechnungRepository.ablehnen({ key: `${TAG}|0`, nr: "RE-999", betrag: 100, akteur: LNB, baustelle: "Speyer Bf", grund: "Vorschlag passt nicht" });
    await rechnungRepository.vorschlagWiederherstellen({ key: `${TAG}|0`, akteur: LNB, baustelle: "Speyer Bf" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`] && rz[`${TAG}|0`].abgelehnt_am).toBeFalsy();
  });
  it("C5 · une affectation erronée se retire VRAIMENT", async () => {
    await rechnungRepository.bestaetigen({ key: `${TAG}|2`, nr: "RE-77", betrag: 500, akteur: LNB, baustelle: "Homburg" });
    await rechnungRepository.aufheben({ key: `${TAG}|2`, akteur: LNB, baustelle: "Homburg", grund: "Zuordnung war falsch" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|2`]).toBeUndefined();
  });
  it("C6 · l'objectif de la mission : ce chantier a SON LN et SA facture", async () => {
    const week = macheWoche();
    await lnRein(`${TAG}|0|0`, "f-ln");
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|0`], nr: "RE-2026-200", betrag: 9800, von: "2026-08-03", bis: "2026-08-07",
      akteur: LNB, baustellen: ["Speyer Bf"], anr: "A-4711" });
    const dossier = postfachLn(week, 0, await lnRepository.list());
    expect(dossier.tage.find((t) => t.d === 0).lnDatei).toBe("f-ln");
    expect((await rechnungRepository.list())[`${TAG}|0`].nr).toBe("RE-2026-200");
  });
  it("C7 · après un retrait, la facture multi-chantiers ne reste QUE sur l'autre porteur", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|1`, `${TAG}|2`], nr: "RE-2026-119", betrag: 12000,
      von: "2026-08-03", bis: "2026-08-07", akteur: LNB, baustellen: ["Karlsruhe Gbf", "Homburg"], anr: "A-4712" });
    await rechnungRepository.aufheben({ key: `${TAG}|2`, akteur: LNB, baustelle: "Homburg", grund: "Zuordnung war falsch" });
    const rz = await rechnungRepository.list();
    expect(Object.values(rz).filter((r) => r && r.nr === "RE-2026-119")).toHaveLength(1);
  });
  it("C8 · SYNCHRO : deux factures confirmées au même instant — les deux restent", async () => {
    await Promise.all([
      rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-A", betrag: 100, akteur: LNB, baustelle: "Speyer Bf" }),
      rechnungRepository.bestaetigen({ key: `${TAG}|1`, nr: "RE-B", betrag: 200, akteur: LNB, baustelle: "Karlsruhe Gbf" }),
    ]);
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr).toBe("RE-A");
    expect(rz[`${TAG}|1`].nr).toBe("RE-B");
  });
});

// ============================================================
//  D · SAKRA-KANAL (6)
// ============================================================
describe("D · le Sakra-Kanal (groupe — Chefin/Teamleiter présents)", () => {
  it("D1 · un message part dans le canal et se lit", async () => {
    await kanalRepository.senden({ text: "Bitte LN bis Freitag", vonName: LNB, vonRolle: "lnb" });
    const kanal = await kanalRepository.list();
    expect(kanal.messages.some((m) => /bis Freitag/.test(m.text))).toBe(true);
  });
  it("D2 · un message s'ÉPINGLE", async () => {
    await kanalRepository.senden({ text: "Wichtig", vonName: LNB, vonRolle: "lnb" });
    const { messages } = await kanalRepository.list();
    await kanalRepository.pinnen({ id: messages[messages.length - 1].id, on: true });
    const neu = await kanalRepository.list();
    expect(neu.messages[neu.messages.length - 1].gepinnt).toBe(true);
  });
  it("D3 · la LECTURE d'un Sakra est visible", async () => {
    await kanalRepository.senden({ text: "Gelesen?", vonName: LNB, vonRolle: "lnb" });
    await kanalRepository.alsGelesen({ michId: FABIAN.id });
    const { messages } = await kanalRepository.list();
    expect((messages[messages.length - 1].gelesenVon || []).includes(FABIAN.id)).toBe(true);
  });
  it("D4 · la Chefin et le Teamleiter peuvent AUSSI interagir dans le groupe", async () => {
    await kanalRepository.senden({ text: "Von der Chefin: gut gemacht", vonName: "Chefin", vonRolle: "chefin" });
    await kanalRepository.senden({ text: "TL: bitte Tempo", vonName: "Teamleiter", vonRolle: "teamleiter" });
    const { messages } = await kanalRepository.list();
    expect(messages.some((m) => m.vonRolle === "chefin")).toBe(true);
    expect(messages.some((m) => m.vonRolle === "teamleiter")).toBe(true);
  });
  it("D5 · SYNCHRO : deux messages au même instant — les deux restent", async () => {
    const vorher = (await kanalRepository.list()).messages.length;
    await Promise.all([
      kanalRepository.senden({ text: "A", vonName: LNB, vonRolle: "lnb" }),
      kanalRepository.senden({ text: "B", vonName: FABIAN.name, vonRolle: "ma" }),
    ]);
    expect((await kanalRepository.list()).messages.length).toBe(vorher + 2);
  });
  it("D6 · le fil garde l'ordre d'arrivée", async () => {
    await kanalRepository.senden({ text: "eins", vonName: LNB, vonRolle: "lnb" });
    await kanalRepository.senden({ text: "zwei", vonName: LNB, vonRolle: "lnb" });
    const { messages } = await kanalRepository.list();
    const iEins = messages.findIndex((m) => m.text === "eins");
    const iZwei = messages.findIndex((m) => m.text === "zwei");
    expect(iEins).toBeLessThan(iZwei);
  });
});

// ============================================================
//  E · FICHIERS, VERLAUF & DATENCENTER (8)
// ============================================================
describe("E · fichiers, Verlauf & Datencenter", () => {
  it("E1 · la pièce d'un LN remplacé se supprime — avec TRACE", async () => {
    await lnManagementRepository.lnHochladen({
      key: `${TAG}|2|3`, fileId: "f-alt", fname: "alt.pdf", akteur: LNB, baustelle: "Homburg", tage: [3] });
    const lnState = await lnRepository.list();
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|2|3`, rec: lnState[`${TAG}|2|3`], akteur: LNB, baustelle: "Homburg", art: "ln", grund: "Falsche Datei hochgeladen" });
    expect(((await lnRepository.list())[`${TAG}|2|3`] || {}).fileId).toBeFalsy();
    const verlauf = await lnManagementRepository.verlaufListe();
    expect(verlauf.some((e) => /geloescht/.test(e.aktion))).toBe(true);
  });
  it("E2 · supprimer un DOUBLON ne touche pas le LN valable", async () => {
    await lnRein(`${TAG}|0|0`, "f-gut");
    await lnRein(`${TAG}|0|1`, "f-doppelt");
    const lnState = await lnRepository.list();
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|0|1`, rec: lnState[`${TAG}|0|1`], akteur: LNB, baustelle: "Speyer Bf", art: "ln", grund: "Falsche Datei hochgeladen" });
    const neu = await lnRepository.list();
    expect((neu[`${TAG}|0|1`] || {}).fileId).toBeFalsy();
    expect(neu[`${TAG}|0|0`].fileId).toBe("f-gut");
  });
  it("E3 · un LN accepté est au DATENCENTER — et pas comme « neu »", async () => {
    const week = macheWoche();
    await lnRein(`${TAG}|0|0`, "f-ln");
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    const dok = wendeOverlayAn(sammleDokumente({ weeks: [week], lnState: await lnRepository.list() }), {});
    const lnDok = dok.find((d) => d.dateiId === "f-ln");
    expect(lnDok).toBeTruthy();
    expect(lnDok.bearbStatus).toBe("bearbeitet");
  });
  it("E4 · le Verlauf porte CHAQUE décision — acteur et heure", async () => {
    await lnRein(`${TAG}|0|0`, "f-1");
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    const verlauf = await lnManagementRepository.verlaufListe();
    expect(verlauf.length).toBeGreaterThan(0);
    expect(verlauf.every((e) => e.akteur && e.ts)).toBe(true);
  });
  it("E5 · le LN conserve sa SOURCE (ma / ln_manager)", async () => {
    await lnRein(`${TAG}|0|0`, "f-ma");
    await lnRepository.einreichen({ key: `${TAG}|2|2`, fileId: "f-mgr", fname: "m.pdf", wer: LNB, quelle: "ln_manager" });
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|0`].quelle).toBe("ma");
    expect(lnState[`${TAG}|2|2`].quelle).toBe("ln_manager");
  });
  it("E6 · multi-PDF (n°57) : toutes les pièces restent, la 1re fait référence", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-1", fname: "S1.pdf", wer: FABIAN.name, quelle: "ma",
      dateien: [{ fileId: "f-1", fname: "S1.pdf" }, { fileId: "f-2", fname: "S2.pdf" }] });
    const ln = (await lnRepository.list())[`${TAG}|0|0`];
    expect((ln.dateien || []).length).toBe(2);
    expect(ln.fileId).toBe("f-1");
  });
  it("E7 · la ré-affectation d'un LN multi-PDF garde TOUTES ses pièces", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-1", fname: "S1.pdf", wer: FABIAN.name, quelle: "ma",
      dateien: [{ fileId: "f-1", fname: "S1.pdf" }, { fileId: "f-2", fname: "S2.pdf" }] });
    const lnState = await lnRepository.list();
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|0|0`, zielKey: `${TAG}|0|1`, rec: lnState[`${TAG}|0|0`],
      akteur: LNB, vonBaustelle: "Speyer Bf", zielBaustelle: "Speyer Bf" });
    const neu = await lnRepository.list();
    expect((neu[`${TAG}|0|1`].dateien || []).length).toBe(2);
  });
  it("E8 · le Zeitraum du Sakra (n°61) survit à l'acceptation", async () => {
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-1", fname: "S1.pdf", wer: FABIAN.name, quelle: "ma",
      zeitraum: { von: "06:45", bis: "15:10" } });
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    expect((await lnRepository.list())[`${TAG}|0|0`].zeitraum).toMatchObject({ von: "06:45", bis: "15:10" });
  });
});

// ============================================================
//  F · SYNCHRO & VOLUME (6)
// ============================================================
describe("F · synchro & volume (n°85)", () => {
  it("F1 · deux Sakras déposent au même instant — les deux LN restent", async () => {
    await Promise.all([
      lnRein(`${TAG}|0|0`, "f-a", FABIAN.name),
      lnRein(`${TAG}|1|0`, "f-b", OMAR.name),
    ]);
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|0`].fileId).toBe("f-a");
    expect(lnState[`${TAG}|1|0`].fileId).toBe("f-b");
  });
  it("F2 · deux acceptations au même instant (jours différents) — les deux coches tombent", async () => {
    await lnRein(`${TAG}|0|0`, "f-a");
    await lnRein(`${TAG}|0|1`, "f-b");
    const lnState = await lnRepository.list();
    await Promise.all([
      lnManagementRepository.akzeptieren({ key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name }),
      lnManagementRepository.akzeptieren({ key: `${TAG}|0|1`, rec: lnState[`${TAG}|0|1`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name }),
    ]);
    const neu = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(neu[`${TAG}|0|0`].st);
    expect(["akzeptiert", "geprueft"]).toContain(neu[`${TAG}|0|1`].st);
  });
  itMitPaie("F3 · VOLUME : les 15 jours livrés et acceptés → plus RIEN d'ouvert", async () => {
    const week = macheWoche();
    for (let bi = 0; bi < 3; bi++)
      for (let d = 0; d < 5; d++) await lnRein(`${TAG}|${bi}|${d}`, `f-${bi}-${d}`);
    let lnState = await lnRepository.list();
    for (let bi = 0; bi < 3; bi++)
      for (let d = 0; d < 5; d++)
        await lnManagementRepository.akzeptieren({
          key: `${TAG}|${bi}|${d}`, rec: lnState[`${TAG}|${bi}|${d}`], akteur: LNB, baustelle: "B" + bi, wer: FABIAN.name });
    lnState = await lnRepository.list();
    expect(arbeitsliste(lnManagementListe(week, lnState)).filter((e) => e.needsLn)).toHaveLength(0);
  });
  it("F4 · deux réclamations lancées au même instant — chacune vit", async () => {
    await Promise.all([
      lnAnfrageRepository.anfordern({ key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
        empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB }),
      lnAnfrageRepository.anfordern({ key: `${TAG}|1`, tag: TAG, bi: 1, titel: "Karlsruhe Gbf",
        empfaenger: [{ maId: OMAR.id, name: OMAR.name }], wer: LNB }),
    ]);
    expect(await lnAnfrageRepository.list()).toHaveLength(2);
  });
  itMitPaie("F5 · la liste de travail DIMINUE avec le travail — elle ne grandit jamais", async () => {
    const week = macheWoche();
    const avant = arbeitsliste(lnManagementListe(week, {})).filter((e) => e.needsLn).length;
    await lnRein(`${TAG}|0|0`, "f-1");
    const lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    const nach = arbeitsliste(lnManagementListe(week, await lnRepository.list())).filter((e) => e.needsLn).length;
    expect(nach).toBeLessThan(avant);
  });
  it("F6 · 10 messages du canal — aucun perdu, ordre conservé", async () => {
    for (let i = 0; i < 10; i++) await kanalRepository.senden({ text: "M" + i, vonName: LNB, vonRolle: "lnb" });
    const { messages } = await kanalRepository.list();
    const meine = messages.filter((m) => /^M\d$/.test(m.text));
    expect(meine).toHaveLength(10);
    expect(meine[0].text).toBe("M0");
    expect(meine[9].text).toBe("M9");
  });
});

// ============================================================
//  G · GARDES & CYCLES COMPLETS (6)
// ============================================================
describe("G · gardes & cycles complets", () => {
  it("G1 · re-confirmer une facture REMPLACE la Zuordnung — jamais deux par chantier", async () => {
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-ALT", betrag: 100, akteur: LNB, baustelle: "Speyer Bf" });
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-NEU", betrag: 120, akteur: LNB, baustelle: "Speyer Bf" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr).toBe("RE-NEU");
  });
  it("G2 · retirer la facture d'un chantier n'affecte PAS l'autre", async () => {
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-A", betrag: 100, akteur: LNB, baustelle: "Speyer Bf" });
    await rechnungRepository.bestaetigen({ key: `${TAG}|1`, nr: "RE-B", betrag: 200, akteur: LNB, baustelle: "Karlsruhe Gbf" });
    await rechnungRepository.aufheben({ key: `${TAG}|0`, akteur: LNB, baustelle: "Speyer Bf", grund: "Zuordnung war falsch" });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`]).toBeUndefined();
    expect(rz[`${TAG}|1`].nr).toBe("RE-B");
  });
  it("G3 · après suppression de la pièce, le jour accepte un NOUVEAU dépôt", async () => {
    await lnRein(`${TAG}|0|0`, "f-alt");
    const lnState = await lnRepository.list();
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", art: "ln", grund: "Falsche Datei hochgeladen" });
    await lnRein(`${TAG}|0|0`, "f-neu");
    expect((await lnRepository.list())[`${TAG}|0|0`].fileId).toBe("f-neu");
  });
  it("G4 · la réclamation porte sa PÉRIODE (von/bis)", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf", von: "2026-08-03", bis: "2026-08-07",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    const [a] = await lnAnfrageRepository.list();
    expect(a.von).toBe("2026-08-03");
    expect(a.bis).toBe("2026-08-07");
  });
  it("G5 · le cycle COMPLET d'un jour : réclamé → livré → refusé → relivré → accepté → facturé", async () => {
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB });
    await lnRein(`${TAG}|0|0`, "f-v1");
    let lnState = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], grundId: "unleserlich", note: "bitte neu",
      akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    await lnRein(`${TAG}|0|0`, "f-v2");
    lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    await rechnungRepository.bestaetigen({ key: `${TAG}|0`, nr: "RE-END", betrag: 900, akteur: LNB, baustelle: "Speyer Bf" });
    const fin = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(fin[`${TAG}|0|0`].st);
    expect(fin[`${TAG}|0|0`].fileId).toBe("f-v2");
    expect((await rechnungRepository.list())[`${TAG}|0`].nr).toBe("RE-END");
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name)).toHaveLength(0);
  });
  it("G6 · le Verlauf distingue les ACTIONS (accepté / refusé / supprimé)", async () => {
    await lnRein(`${TAG}|0|0`, "f-1");
    let lnState = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], grundId: "unleserlich", note: "x",
      akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name, maId: FABIAN.id, sprache: "de" });
    await lnRein(`${TAG}|0|0`, "f-2");
    lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name });
    await lnRein(`${TAG}|0|1`, "f-3");
    lnState = await lnRepository.list();
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|0|1`, rec: lnState[`${TAG}|0|1`], akteur: LNB, baustelle: "Speyer Bf", art: "ln", grund: "Falsche Datei hochgeladen" });
    const verlauf = await lnManagementRepository.verlaufListe();
    const aktionen = new Set(verlauf.map((e) => e.aktion));
    expect(aktionen.size).toBeGreaterThanOrEqual(3);
  });
});
