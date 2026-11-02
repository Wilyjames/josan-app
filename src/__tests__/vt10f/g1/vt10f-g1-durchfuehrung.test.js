// ============================================================
//  VT10F · G1 · MODULE 12 — DURCHFÜHRUNG (§3 du CONTRAT)
//
//  La porte : `durchfuehrungRepository` (`src/modules/durchfuehrung/
//  repository.js`, `state:durchfuehrung`). Deux gestes distincts :
//   · `sakraMeldung` — le Mitarbeiter/Sakra CONSTATE (qui est là/absent),
//     sans juger (décision 38, S05) ;
//   · `setzen` — l'Einsatzleitung QUALIFIE (`durchgefuehrt` /
//     `nicht_durchgefuehrt`), motif obligatoire pour un constat négatif
//     (S-072), et ce constat COMMANDE LA PAIE (`betrifftGeld: true`).
//
//  Profil MITARBEITER/SAKRA (§3) : `sakraMeldung` EST son geste propre —
//  input (l'équipe du jour), action (constate), output consommé par un
//  tiers (l'Einsatzleitung qui qualifie ensuite via `setzen`, et le Lohn
//  qui lit `state:durchfuehrung`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { dwKey } from "../../../modules/durchfuehrung/logic.js";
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

let SAKRA = null;
let EINSATZ = null;

async function einsatzVon(name) {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  return einsaetze.find((e) => e.name === name);
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  SAKRA = maParRolle("T01");
  EINSATZ = await einsatzVon(SAKRA.name);
  expect(EINSATZ).toBeTruthy();
}, 180000);

afterAll(() => vi.useRealTimers());

const schichtKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ============================================================
//  ① LE CONSTAT DU SAKRA — NOMME, NE JUGE PAS
// ============================================================
describe("① Durchführung VT10F · le Sakra constate — input propre, aucun jugement", () => {
  it("sakraMeldung('abwesend') laisse UNE ligne de Verlauf, nommée, sans motif exigé", async () => {
    const vorSpuren = (await verlaufListe("durchfuehrung")).length;
    const res = await alsAkteur(AKTEURE.sakra,
      () => durchfuehrungRepository.sakraMeldung({
        weekTag: EINSATZ.weekTag, bi: EINSATZ.block, d: EINSATZ.tag, pi: EINSATZ.pi,
        schichtDatum: EINSATZ.date, baustelle: EINSATZ.baustelle,
        name: SAKRA.name, melder: AKTEURE.sakra.name, status: "abwesend", vorher: null }));
    expect(res, "un statut et un nom valides produisent un constat").toBeTruthy();
    expect(res.name).toBe(SAKRA.name);
    const spuren = await verlaufListe("durchfuehrung");
    expect(spuren.length).toBe(vorSpuren + 1);
    // `verlaufListe` rend le plus récent D'ABORD (lib/verlauf.js) : la ligne
    // que le constat vient d'écrire est en tête, pas en queue.
    expect(spuren[0].aktion).toBe("praesenz_sakra_gemeldet");
    expect(spuren[0].akteur).toBe(AKTEURE.sakra.name);
  });

  it("le MÊME constat répété n'archive rien de plus (pas un doigt qui se repose)", async () => {
    const avant = (await verlaufListe("durchfuehrung")).length;
    const res = await alsAkteur(AKTEURE.sakra,
      () => durchfuehrungRepository.sakraMeldung({
        weekTag: EINSATZ.weekTag, bi: EINSATZ.block, d: EINSATZ.tag, pi: EINSATZ.pi,
        schichtDatum: EINSATZ.date, baustelle: EINSATZ.baustelle,
        name: SAKRA.name, melder: AKTEURE.sakra.name, status: "abwesend", vorher: "abwesend" }));
    expect(res, "un clic qui ne change rien n'est pas un acte").toBeNull();
    expect((await verlaufListe("durchfuehrung")).length).toBe(avant);
  });
});

// ============================================================
//  ② L'EINSATZLEITUNG QUALIFIE — L'AVAL SUR LA PAIE
// ============================================================
describe("② Durchführung VT10F · setzen() qualifie, commande la paie, sous un acteur", () => {
  it("'nicht_durchgefuehrt' avec motif écrit, journalise, et sonne kritisch chez le Mitarbeiter", async () => {
    const vorStand = await sGet("state:durchfuehrung", {});
    const cle = schichtKey(EINSATZ);
    const res = await alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
      tag: EINSATZ.weekTag, name: SAKRA.name, maId: SAKRA.id, schichtKey: cle,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "VT10F · G1",
      akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
      baustelle: EINSATZ.baustelle, schichtDatum: EINSATZ.date }));
    expect(res.st).toBe("nicht_durchgefuehrt");
    const nachStand = await sGet("state:durchfuehrung", {});
    expect(nachStand).not.toEqual(vorStand);
    const k = dwKey(EINSATZ.weekTag, SAKRA.name);
    expect(nachStand[k], "l'entrée de la semaine/du nom existe").toBeTruthy();
    expect(nachStand[k].schichten[cle].st).toBe("nicht_durchgefuehrt");
    expect(nachStand[k].schichten[cle].grundId).toBe("krank");

    const spur = (await verlaufListe("durchfuehrung"))
      .find((e) => e.aktion === "durchfuehrung_nicht_durchgefuehrt" && e.ref && e.ref.schichtKey === cle);
    expect(spur, "n°62 corrigé dans la maison : le cas ORDINAIRE se journalise aussi").toBeTruthy();
    expect(spur.akteur).toBe(AKTEURE.einsatzleiter.name);
  });
});

// ============================================================
//  ③ GARDE NÉGATIVE — UN CONSTAT NÉGATIF SANS MOTIF EST REFUSÉ (S-072)
// ============================================================
describe("③ Durchführung VT10F · garde négative — motif obligatoire sur un constat négatif", () => {
  it("setzen('nicht_durchgefuehrt', grundId manquant) jette — 0 mutation, 0 faux Verlauf", async () => {
    const FAHRER = maParRolle("T02");
    const EINSATZ2 = (await einsatzVon(FAHRER.name)) || EINSATZ;
    const cle = "b8:t8:p8";
    const vorStand = await sGet("state:durchfuehrung", {});
    const vorSpuren = (await verlaufListe("durchfuehrung")).length;
    await expect(alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
      tag: EINSATZ2.weekTag, name: FAHRER.name, maId: FAHRER.id, schichtKey: cle,
      status: "nicht_durchgefuehrt", grundId: null, notiz: "",
      akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
      baustelle: EINSATZ2.baustelle, schichtDatum: EINSATZ2.date })))
      .rejects.toThrow(/Grund ist Pflicht/);
    expect(await sGet("state:durchfuehrung", {}), "0 mutation").toEqual(vorStand);
    expect((await verlaufListe("durchfuehrung")).length, "0 faux Verlauf").toBe(vorSpuren);
  });
});
