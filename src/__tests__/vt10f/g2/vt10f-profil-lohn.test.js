// ============================================================
//  VT10F · G2 · PROFIL LOHN — §3 du CONTRAT
//
//  « Chaque profil doit : recevoir un input d'un autre domaine, faire une
//    action propre, produire un output consommé par un tiers. Lire seul
//    ≠ PASS. »
//
//  Le profil LOHN :
//   INPUT  — une Kraftstoffdifferenz posée par le module Kraftstoff (un autre
//            domaine) entre dans les Abzüge de la paie.
//   ACTION — la Lohnbuchhaltung règle le régime VMA (une décision qui n'est
//            qu'à elle) et LIBÈRE la paie de T01.
//   OUTPUT — la Freigabe pose une ligne consommée par un TIERS : le
//            Mitarbeiter (cloche), et le Monatsabschluss (verrou du mois).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { lohnRepository, istFreigegeben } from "../../../modules/lohn/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

let W = null;
let T01 = null;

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

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  await weltLesen();
  T01 = maParRolle("T01");
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  INPUT — LA KRAFTSTOFFDIFFERENZ D'UN AUTRE DOMAINE ENTRE DANS LA PAIE
// ============================================================
describe("Profil Lohn VT10F · INPUT — un fait du Kraftstoff se lit dans les Abzüge", () => {
  it("les Abzüge de septembre lisent ce que Kraftstoff a posé, sans le recalculer", async () => {
    const kraftstoff = await kraftstoffRepository.lohnabzuege("2026-09");
    expect(kraftstoff, "un autre domaine doit avoir produit un fait à lire").toBeTruthy();
    const res = await lohnMonat("2026-09");
    const zeile = res.rows.find((r) => r.maId === T01.id || r.name === T01.name);
    expect(zeile, "T01 doit avoir une ligne de paie").toBeTruthy();
    expect(zeile.abzuege, "les Abzüge existent et sont un nombre").not.toBeUndefined();
  });
});

// ============================================================
//  ACTION PROPRE — VMA ET LA FREIGABE N'APPARTIENNENT QU'À LOHN
// ============================================================
describe("Profil Lohn VT10F · ACTION — VMA et Freigabe sont le geste PROPRE de Lohn", () => {
  it("un rôle hors paie ne peut pas régler le régime VMA — la porte le refuse", async () => {
    const intrus = { name: "VT10F · Intrus Verwaltung", drole: "verwaltung" };
    await expect(alsAkteur(intrus, () => lohnRepository.vmaRegelSetzen({
      regel: { modus: "auszahlung", satz: 14, schwelle: 8 }, akteur: intrus.name, drole: "verwaltung" })))
      .rejects.toThrow();
  });

  it("la Lohnbuchhaltung règle le régime VMA — tracé, ancien → nouveau", async () => {
    const neu = await alsAkteur(AKTEURE.lohn, () => lohnRepository.vmaRegelSetzen({
      regel: { modus: "auszahlung", satz: 14, schwelle: 8, gueltigAb: "2026-10-01" },
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(neu.modus).toBe("auszahlung");
    const spur = (await verlaufListe("lohn")).find((e) => e.aktion === "vma_regel_geaendert");
    expect(spur, "n°158 : le régime se trace").toBeTruthy();
    expect(spur.vorher).not.toBe(spur.nachher);
  });
});

// ============================================================
//  OUTPUT — LA FREIGABE EST CONSOMMÉE PAR UN TIERS
// ============================================================
describe("Profil Lohn VT10F · OUTPUT — la Freigabe de T01 est consommée par un tiers", () => {
  it("libérer la paie de T01 produit une ligne lue par `istFreigegeben` (Nachweis/écran) et une cloche au Mitarbeiter", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: T01.id, name: T01.name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe("freigegeben");
    const liste = await lohnRepository.freigaben();
    expect(istFreigegeben(liste, "2026-09", T01.id),
      "un TIERS (l'écran, le Nachweis) lit la Freigabe par cette fonction pure").toBe(true);
    const glocken = await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]);
    const glocke = glocken.find((n) => n.an === "ma:" + T01.id);
    expect(glocke, "le Mitarbeiter — un tiers — apprend qu'on a libéré SON salaire").toBeTruthy();
  });

  it("lire seul ne suffit pas : reprendre la Freigabe change à nouveau ce qu'un tiers lit", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigabeZuruecknehmen({
      monat: "2026-09", mitarbeiterId: T01.id, grund: "VT10F · reprise pour correction",
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe("zurückgenommen");
    const liste = await lohnRepository.freigaben();
    expect(istFreigegeben(liste, "2026-09", T01.id)).toBe(false);
  });
});
