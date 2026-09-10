// ============================================================
//  VT10F · G1 · MODULE 6 — BESTÄTIGUNG (§3 du CONTRAT)
//
//  La porte : `bestaetigungRepository` (`src/modules/bestaetigung/
//  repository.js`, `state:conf2`, extension tri-état KONF2). Elle ÉCRIT
//  elle-même (contrairement à `abwesenheitTor`) et journalise sous
//  `domaene:"bestaetigung"` (`spure`, l.156).
//
//  Profil MITARBEITER/SAKRA (§3) : reçoit l'input d'un autre domaine (une
//  Schicht posée par le Plan, module 1), répond par sa propre action
//  (`antwort`), et l'output (le statut `bestaetigt`/`abgelehnt`) est
//  consommé par un tiers — la Durchführung (module 12) et la cloche à
//  l'Einsatzleitung (Wortlaut 18.07).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { wKey } from "../../../modules/bestaetigung/logic.js";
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
let EINSATZ = null; // une Schicht réelle de T01, déjà semée par le calendrier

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
  expect(EINSATZ, "le calendrier a semé au moins une Schicht pour T01").toBeTruthy();
}, 180000);

afterAll(() => vi.useRealTimers());

const schichtKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ============================================================
//  ① LA PORTE — RÉPONSE UNITAIRE DU MITARBEITER/SAKRA
// ============================================================
describe("① Bestätigung VT10F · T01 répond à sa Schicht par la porte", () => {
  it("antwort('bestaetigt') écrit, journalise sous son nom, et se relit dans list()", async () => {
    const args = { tag: EINSATZ.weekTag, name: SAKRA.name, schichtKey: schichtKey(EINSATZ),
      status: "bestaetigt", snap: { b: EINSATZ.baustelle || "" }, quelle: "app" };
    const vorSpuren = (await verlaufListe("bestaetigung")).length;
    const res = await alsAkteur(AKTEURE.ma[SAKRA.id],
      () => bestaetigungRepository.antwort(args));
    expect(res.st).toBe("bestaetigt");

    const { conf2 } = await bestaetigungRepository.list(EINSATZ.weekTag);
    const k = wKey(EINSATZ.weekTag, SAKRA.name);
    expect(conf2[k], "l'entrée existe sous la clé déterministe de la semaine/du nom").toBeTruthy();
    expect(conf2[k].schichten[schichtKey(EINSATZ)].st).toBe("bestaetigt");

    const spuren = await verlaufListe("bestaetigung");
    expect(spuren.length, "une ligne de Verlauf de plus").toBe(vorSpuren + 1);
    const derniere = spuren[spuren.length - 1];
    expect(derniere.aktion).toBe("schicht_bestaetigt");
    expect(derniere.akteur, "l'auteur RÉEL, pas un rôle (n°159)").toBe(SAKRA.name);
  });

  it("l'AVAL (module 12) : la Durchführung peut désormais constater cette Schicht", async () => {
    const { conf2 } = await bestaetigungRepository.list(EINSATZ.weekTag);
    const k = wKey(EINSATZ.weekTag, SAKRA.name);
    expect(conf2[k].schichten[schichtKey(EINSATZ)].st, "précondition consommée en aval par le module 12")
      .toBe("bestaetigt");
  });
});

// ============================================================
//  ② GARDE NÉGATIVE — UN REFUS SANS MOTIF EST REFUSÉ À LA FRONTIÈRE
// ============================================================
describe("② Bestätigung VT10F · garde négative — 'abgelehnt' sans motif est rejeté", () => {
  it("antwort('abgelehnt', grund manquant) jette — rien n'est écrit pour cette Schicht", async () => {
    const avant = (await bestaetigungRepository.list(EINSATZ.weekTag)).conf2;
    const args = { tag: EINSATZ.weekTag, name: SAKRA.name, schichtKey: "b9:t9:p9",
      status: "abgelehnt", quelle: "app" }; // pas de `grund`
    await expect(alsAkteur(AKTEURE.ma[SAKRA.id],
      () => bestaetigungRepository.antwort(args))).rejects.toThrow();
    const apres = (await bestaetigungRepository.list(EINSATZ.weekTag)).conf2;
    const k = wKey(EINSATZ.weekTag, SAKRA.name);
    expect((apres[k] || { schichten: {} }).schichten["b9:t9:p9"], "aucune entrée créée pour ce refus invalide")
      .toBeUndefined();
    expect(Object.keys((apres[k] || { schichten: {} }).schichten).length)
      .toBe(Object.keys((avant[k] || { schichten: {} }).schichten).length);
  });
});

// ============================================================
//  ③ CONSTAT — AUCUN DROIT À LA FRONTIÈRE DE `bestaetigungRepository.antwort`
//     (§5 NEGATIVE RIGHTS) — DOCUMENTÉ, PAS RÉPARÉ (§1 du CONTRAT)
// ============================================================
describe("③ Bestätigung VT10F · défaut réel — antwort() n'a AUCUNE garde de rôle", () => {
  it("VT10F-G1-004 (réparé 10.09) : un tiers ne peut pas répondre à la place d'un autre Mitarbeiter", async () => {
    const AUTRE = maParRolle("T02");
    // Attendu : seul T01 (ou une procuration explicite, `stellvertretend`)
    // peut répondre pour SA Schicht. Constaté : `antwort()` ne lit ni
    // `drole` ni l'identité de l'appelant — n'importe quel acteur peut
    // écrire au nom de `name` sans le champ `stellvertretend`. Voir
    // BEFUNDE-g1.jsonl VT10F-G1-004.
    await expect(alsAkteur(AKTEURE.ma[AUTRE.id],
      () => bestaetigungRepository.antwort({ tag: EINSATZ.weekTag, name: SAKRA.name,
        schichtKey: schichtKey(EINSATZ), status: "abgelehnt", grund: "Usurpation VT10F",
        quelle: "app" })))
      .rejects.toThrow(/Berechtigung|Recht|eigene/i);
  });
});
