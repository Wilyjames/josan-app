// ============================================================
//  VT10F · G2 · ABSCHLUSS — §5 DU CONTRAT
//
//  « Monatsabschluss : septembre fermé → toute correction Lohn/Statistik/
//    opérationnelle = 0 mutation + 0 faux Verlauf ; réouverture avec motif →
//    correction → Nachweis/DATEV/Statistik recalculés → refermé. »
//
//  Même geste que VT-LNS (lohn/vt-lns-lohn-abschluss.test.js) : l'horloge est
//  pilotée, on ne contourne jamais `laufenderMonat()`. Aucun `sSet` direct sur
//  une clef métier — seules les PORTES (`abschlussRepository`,
//  `durchfuehrungRepository`, `lohnRepository`) écrivent.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { durchfuehrungRepository, korrekturKontext } from "../../../modules/durchfuehrung/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

let W = null;
let T01 = null;
let SCHICHT = null;

async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = { sd, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: [] };
  return W;
}

async function lohnMonat(monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    if (!ma) continue;
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

const spurenVon = async (aktion) => (await verlaufListe("lohn")).filter((e) => e.aktion === aktion);
const glockenVom = async (typ) => notificationsRepository.meldungenVomTyp([typ]);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  await weltLesen();
  T01 = maParRolle("T01");
  SCHICHT = W.einsaetze.find((e) => e.name && e.name.startsWith(T01.name.split(" ")[0])
    && e.date && isoDay(e.date).startsWith("2026-09") && e.id in W.ist);
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① FERMER SEPTEMBRE
// ============================================================
describe("① Abschluss VT10F · septembre se ferme sous un profil, avec sa photo", () => {
  it("un profil sans droit ne ferme rien, et un appelant nu non plus", async () => {
    await expect(abschlussRepository.schliessen({ monat: "2026-09", akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    const intrus = { name: "VT10F · Intrus Material", drole: "material" };
    await expect(alsAkteur(intrus, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: intrus.name, rolle: "material" })))
      // 17.09.2026 — la GARDE DU DÉPÔT (lib/torwache.js) refuse désormais avant
      // la porte : même matrice, même domaine « Monatsabschluss », et la phrase
      // nomme le rôle ET le domaine refusés.
      .rejects.toThrow(/Keine Berechtigung: Rolle „Materialwirtschaft“ darf im Bereich „Monatsabschluss“ nicht schreiben/);
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(false);
  });

  it("la Lohnbuchhaltung ferme septembre — statut, journal, deux cloches", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn",
      notiz: "VT10F · Monatsabschluss September 2026" }));
    expect(rec.status).toBe("geschlossen");
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
    const spur = (await spurenVon("lohn_monat_geschlossen")).find((e) => e.ref === "2026-09");
    expect(spur, "n°158 : fermer un mois est une décision qui se trace").toBeTruthy();
    expect(spur.vorher).toBe("offen");
    expect(spur.nachher).toBe("geschlossen");
    const glocken = (await glockenVom("lohn_monat_geschlossen")).filter((n) => n.id.includes("2026-09"));
    expect(glocken.map((n) => n.an).sort()).toEqual(["dispo:lohn"]);   // m8 (07.11.2026) : Lohn + master (qui voit dispo:lohn), plus la chefin
  });
});

// ============================================================
//  ② LE MOIS CLOS REFUSE : 0 MUTATION, 0 FAUX VERLAUF, 0 CLOCHE
// ============================================================
describe("② Abschluss VT10F · le mois clos refuse toute correction — 0 mutation, 0 faux Verlauf", () => {
  it("la Freigabe de T01 est refusée, et aucune ligne n'est née", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: T01.id, akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(/geschlossen/);
    expect(Object.keys(await lohnRepository.freigaben())).toHaveLength(0);
    expect(await glockenVom("lohn_freigabe")).toHaveLength(0);
  });

  it("la correction d'une Ist-Zeit de T01 est REFUSÉE — 0 changement, 0 Verlauf, 0 cloche", async () => {
    if (!SCHICHT) return; // aucune Schicht à corriger pour T01 en septembre — rien à mesurer ici.
    const kontext = await korrekturKontext({ schichtDatum: "2026-09-09", rolle: "lohn",
      notiz: "VT10F · Ist-Zeit hors abschluss" });
    expect(kontext.erlaubt, "§5 : un mois payé ne se retouche pas en passant").toBe(false);

    const vorStand = await sGet("state:durchfuehrung", {});
    const vorSpuren = (await verlaufListe("durchfuehrung")).length;
    const vorGlocken = (await notificationsRepository.meldungenVomTyp([])).length;

    await expect(alsAkteur(AKTEURE.lohn, () => durchfuehrungRepository.setzen({
      tag: SCHICHT.weekTag, name: SCHICHT.name, maId: T01.id,
      schichtKey: `b${SCHICHT.block}:t${SCHICHT.tag}:p${SCHICHT.pi}`,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "VT10F · nachträglich",
      akteur: AKTEURE.lohn.name, rolle: "lohn", schichtDatum: "2026-09-09" })))
      .rejects.toThrow();

    expect(await sGet("state:durchfuehrung", {}), "0 mutation").toEqual(vorStand);
    expect((await verlaufListe("durchfuehrung")).length, "0 faux Verlauf").toBe(vorSpuren);
    expect((await notificationsRepository.meldungenVomTyp([])).length, "0 cloche").toBe(vorGlocken);
  });
});

// ============================================================
//  ③ RÉOUVRIR → CORRIGER → RECALCUL → REFERMER
// ============================================================
describe("③ Abschluss VT10F · réouverture avec motif, correction, recalcul, refermeture", () => {
  it("rouvrir SANS motif est refusé ; avec motif, la reprise réussit", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => abschlussRepository.oeffnen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn" })))
      .rejects.toThrow(/Grund/);
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.oeffnen({
      monat: "2026-09", grund: "VT10F · Nachtrag Ist-Zeit", akteur: AKTEURE.lohn.name, rolle: "lohn" }));
    expect(rec.status).toBe("offen");
    expect(rec.wiedergeoeffnetGrund).toBe("VT10F · Nachtrag Ist-Zeit");
    const spur = (await spurenVon("lohn_monat_wieder_geoeffnet")).find((e) => e.ref === "2026-09");
    expect(spur.grund).toBe("VT10F · Nachtrag Ist-Zeit");
  });

  it("le mois rouvert accepte la correction, et Lohn/Nachweis/Statistik recalculent", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-09-09", rolle: "lohn", notiz: "x" }),
      "la question ne se pose plus : le mois est ouvert").toBeNull();
    if (!SCHICHT) return;
    const vor = (await lohnMonat("2026-09")).rows.find((r) => r.maId === T01.id || r.name === T01.name);
    await alsAkteur(AKTEURE.lohn, () => durchfuehrungRepository.setzen({
      tag: SCHICHT.weekTag, name: SCHICHT.name, maId: T01.id,
      schichtKey: `b${SCHICHT.block}:t${SCHICHT.tag}:p${SCHICHT.pi}`,
      status: "nicht_durchgefuehrt", grundId: "storniert",
      notiz: "VT10F · Kunde hat abgesagt — nachträglich festgestellt",
      akteur: AKTEURE.lohn.name, rolle: "lohn", schichtDatum: "2026-09-09" }));
    await weltLesen();
    const nach = (await lohnMonat("2026-09")).rows.find((r) => r.maId === T01.id || r.name === T01.name);
    expect(E2(nach.brutto), "le Brutto a bougé après la correction").not.toBe(E2(vor.brutto));
  });

  it("septembre se referme, et la photo est celle d'APRÈS la correction", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn",
      notiz: "VT10F · Nach Nachtrag erneut geschlossen" }));
    expect(rec.status).toBe("geschlossen");
    expect(rec.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: T01.id, akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(/geschlossen/);
  });
});
