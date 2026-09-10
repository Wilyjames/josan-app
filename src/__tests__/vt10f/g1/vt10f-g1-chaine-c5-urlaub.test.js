// ============================================================
//  VT10F · G1 · CHAÎNE C5 — URLAUB (§4 du CONTRAT)
//
//  « C5 Urlaub : Urlaub → GF/TL → Einsatz-Freigabe → Ersatz → neue
//    Bestätigung → Ist → Lohn/Nachweis. »
//
//  T5-Regel : vert seulement si l'AVAL réagit visiblement. Chaque maillon
//  est une porte d'un module DIFFÉRENT, sous son propre acteur :
//   ① Urlaub          — `abwesenheitTor` (module 3)
//   ② GF/TL            — `abwesenheitTor.entscheiden('genehmigt')`
//   ③ Einsatz-Freigabe — `verwaltungRepository.einsatzFreigabe*`
//                         (Wortlaut 25.07 n°33 : « pour les urlaub
//                         l'influence sur le insatz doit préalablement
//                         être freigegeben par le einsatzleiter »)
//   ④ Ersatz            — `planungRepository.writeWeek` (module 1)
//   ⑤ neue Bestätigung  — `bestaetigungRepository.antwort` (module 6)
//   ⑥ Ist               — `durchfuehrungRepository.setzen` (module 12)
//   ⑦ Lohn/Nachweis      — `allEinsaetze` (source unique lue par la paie)
//
//  Profil EINSATZLEITER (§3) COMPLET ici : input (la demande de
//  libération posée par la Verwaltung, domaine Abwesenheit/Verwaltung),
//  action PROPRE (`einsatzFreigabeEntscheiden`, sous son nom, décision
//  IRRÉVERSIBLE sauf retour motivé), output consommé par un tiers
//  (le Plan reprend la main — Ersatz —, puis Bestätigung, Durchführung,
//  Lohn).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sSet, sGet } from "../../../lib/storage.js";
import { verlaufListe, logEreignis } from "../../../lib/verlauf.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { wKey } from "../../../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { dwKey } from "../../../modules/durchfuehrung/logic.js";
import { darfEingeplantWerden, planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};
const schreibeAntraege = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const schichtKeyOf = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const antraege = await sGet(ABWESENHEIT_KEY, []);
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    // `dayDate` rend un objet Date : comparé à "2026-09-24" il ne vaut jamais
    // rien. On porte le jour en ISO (`isoDay`), comme vt10f-abschluss.test.js.
    .map((e) => ({ ...e, date: isoDay(dayDate(e.monday, e.tag)) })).filter((e) => e.date);
  return { sd, weeks, index, antraege, einsaetze };
}

let TITULAIRE = null;   // part en congé
let ERSATZ = null;      // le remplaçant
let SCHICHT = null;     // la Schicht du titulaire, touchée par le congé
const URLAUB_ID = "vt10f-c5-urlaub";
let ANTRAG_ID = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  TITULAIRE = maParRolle("T01");
  ERSATZ = maParRolle("T02");
  const W = await weltLesen();
  SCHICHT = W.einsaetze.find((e) => e.name === TITULAIRE.name && e.date >= "2026-09-24" && e.date <= "2026-09-29");
  expect(SCHICHT, "T01 a une Schicht entre le 24 et le 29.09 (P1/P2) que le congé va toucher").toBeTruthy();
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① → ② URLAUB, PUIS LA GF/TL DÉCIDE
// ============================================================
describe("① + ② C5 · l'Urlaub est déposé puis genehmigt", () => {
  it("le titulaire dépose, la GF genehmigt — la Schicht touchée est identifiée", async () => {
    const neu = { id: URLAUB_ID, typ: "urlaub", name: TITULAIRE.name, mitarbeiterId: TITULAIRE.id,
      von: SCHICHT.date, bis: SCHICHT.date, status: "beantragt", grund: "Urlaubsantrag",
      createdAt: "2026-09-20T07:00:00.000Z" };
    const depose = await alsAkteur(AKTEURE.ma[TITULAIRE.id],
      () => abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    expect(depose.ok).toBe(true);
    const genehmigt = await alsAkteur(AKTEURE.master,
      () => abwesenheitTor.entscheiden({ id: URLAUB_ID, status: "genehmigt", schreibe: schreibeAntraege }));
    expect(genehmigt.ok).toBe(true);
    await logEreignis({ domaene: "antraege", aktion: "antrag_genehmigt",
      akteur: AKTEURE.master.name, vorher: "beantragt", nachher: "genehmigt", ref: URLAUB_ID });
  });
});

// ============================================================
//  ③ EINSATZ-FREIGABE — LE PROFIL EINSATZLEITER, COMPLET
// ============================================================
describe("③ C5 · Einsatz-Freigabe — la Verwaltung saisit, l'Einsatzleitung tranche", () => {
  it("input : la Verwaltung demande la libération, avec la Schicht en jeu", async () => {
    const demande = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: URLAUB_ID, maId: TITULAIRE.id, maName: TITULAIRE.name,
      von: SCHICHT.date, bis: SCHICHT.date, schichten: [schichtKeyOf(SCHICHT)] }));
    expect(demande.status).toBe("offen");
    ANTRAG_ID = URLAUB_ID;
    const spur = (await verlaufListe("verwaltung")).find((e) => e.aktion === "einsatz_freigabe_angefordert");
    expect(spur, "n°158 : la demande elle-même se trace").toBeTruthy();
  });

  it("action propre : l'Einsatzleiter libère — sous SON nom, jamais un rôle (n°159)", async () => {
    const rec = await alsAkteur(AKTEURE.einsatzleiter, () => verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG_ID, status: "freigegeben", grund: "VT10F · remplacement possible",
      akteur: AKTEURE.einsatzleiter.name, drole: "einsatzleiter" }));
    expect(rec.status).toBe("freigegeben");
    expect(rec.entschiedenVon).toBe(AKTEURE.einsatzleiter.name);
    const spur = (await verlaufListe("verwaltung")).find((e) => e.aktion === "einsatz_freigabe_freigegeben");
    expect(spur.akteur).toBe(AKTEURE.einsatzleiter.name);
    expect(spur.vorher).toBe("offen");
    expect(spur.nachher).toBe("freigegeben");
  });

  it("garde négative : un rôle non habilité ne peut pas trancher une SECONDE Freigabe", async () => {
    // On ouvre une seconde demande (même Schicht, id différent) pour mesurer
    // le refus sur une décision ENCORE OUVERTE — la première est déjà tranchée.
    const id2 = URLAUB_ID + "-second-test";
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: id2, maId: TITULAIRE.id, maName: TITULAIRE.name,
      von: SCHICHT.date, bis: SCHICHT.date, schichten: [schichtKeyOf(SCHICHT)] }));
    await expect(alsAkteur({ name: "Intrus · VT10F", drole: "mitarbeiter" },
      () => verwaltungRepository.einsatzFreigabeEntscheiden({
        antragId: id2, status: "freigegeben", grund: "tentative",
        akteur: "Intrus · VT10F", drole: "mitarbeiter" })))
      .rejects.toThrow(/Berechtigung/);
    const S = await sGet("state:verwaltung", {});
    expect(S.urlaubFreigaben[id2].status, "0 mutation — la Freigabe reste 'offen'").toBe("offen");
  });
});

// ============================================================
//  ④ ERSATZ — LE PLAN REPREND LA MAIN (MODULE 1)
// ============================================================
describe("④ C5 · Ersatz — le remplaçant entre dans le plan, sous garde", () => {
  it("l'Ersatz est planifiable (aucune absence ne le couvre ce jour-là)", async () => {
    const W = await weltLesen();
    const kontext = planungsKontext({ stammdaten: W.sd, antraege: W.antraege, maFunktionen: {} });
    const verdikt = darfEingeplantWerden(ERSATZ, { datum: SCHICHT.date, name: ERSATZ.name }, kontext);
    expect(verdikt.erlaubt, `${ERSATZ.name} doit être planifiable le ${SCHICHT.date}`).toBe(true);
  });

  it("l'Einsatzleiter pose le remplaçant sur la cellule libérée par le congé", async () => {
    const week = await planungRepository.readWeek(SCHICHT.weekTag);
    const cellule = week.blocks[SCHICHT.block].pers[SCHICHT.pi].perDay[SCHICHT.tag];
    expect(cellule.gemeldet).toBe(TITULAIRE.name); // état AVANT Ersatz
    cellule.gemeldet = ERSATZ.name; cellule.abgerechnet = ERSATZ.name;
    cellule.maId = ERSATZ.id; cellule.abMaId = ERSATZ.id;
    await alsAkteur(AKTEURE.einsatzleiter, async () => {
      await planungRepository.writeWeek(SCHICHT.weekTag, week);
      await logEreignis({ domaene: "plan", aktion: "schicht_zugewiesen",
        akteur: AKTEURE.einsatzleiter.name, ref: SCHICHT.weekTag,
        vorher: TITULAIRE.name, nachher: ERSATZ.name,
        details: { grund: "Ersatz — Urlaub freigegeben", antragId: ANTRAG_ID } });
    });
    const relu = await planungRepository.readWeek(SCHICHT.weekTag);
    expect(relu.blocks[SCHICHT.block].pers[SCHICHT.pi].perDay[SCHICHT.tag].gemeldet).toBe(ERSATZ.name);
  });
});

// ============================================================
//  ⑤ NEUE BESTÄTIGUNG — LE REMPLAÇANT CONFIRME (MODULE 6)
// ============================================================
describe("⑤ C5 · neue Bestätigung — l'Ersatz confirme sa nouvelle Schicht", () => {
  it("antwort('bestaetigt') écrit sous le nom de l'Ersatz, pas du titulaire", async () => {
    const cle = schichtKeyOf(SCHICHT);
    const res = await alsAkteur(AKTEURE.ma[ERSATZ.id],
      () => bestaetigungRepository.antwort({ tag: SCHICHT.weekTag, name: ERSATZ.name,
        schichtKey: cle, status: "bestaetigt", snap: { b: SCHICHT.baustelle || "" }, quelle: "app" }));
    expect(res.st).toBe("bestaetigt");
    const { conf2 } = await bestaetigungRepository.list(SCHICHT.weekTag);
    const k = wKey(SCHICHT.weekTag, ERSATZ.name);
    expect(conf2[k].schichten[cle].st).toBe("bestaetigt");
  });
});

// ============================================================
//  ⑥ IST — LA DURCHFÜHRUNG CONSTATE (MODULE 12)
// ============================================================
describe("⑥ C5 · Ist — la Schicht de l'Ersatz est constatée effectuée", () => {
  it("setzen('durchgefuehrt') journalise sous l'Einsatzleitung, sur le NOM de l'Ersatz", async () => {
    const cle = schichtKeyOf(SCHICHT);
    await alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
      tag: SCHICHT.weekTag, name: ERSATZ.name, maId: ERSATZ.id, schichtKey: cle,
      status: "durchgefuehrt", akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
      baustelle: SCHICHT.baustelle, schichtDatum: SCHICHT.date }));
    const S = await sGet("state:durchfuehrung", {});
    const k = dwKey(SCHICHT.weekTag, ERSATZ.name);
    expect(S[k].schichten[cle].st).toBe("durchgefuehrt");
    expect(S[k].schichten[cle].maId).toBe(ERSATZ.id);
  });
});

// ============================================================
//  ⑦ LOHN/NACHWEIS — L'AVAL FINAL : LA SOURCE UNIQUE A CHANGÉ DE NOM
// ============================================================
describe("⑦ C5 · Lohn/Nachweis — allEinsaetze porte désormais l'Ersatz, plus le titulaire", () => {
  it("la Schicht du jour appartient à l'Ersatz dans la source que la paie agrège", async () => {
    const W = await weltLesen();
    const ligne = W.einsaetze.find((e) => e.weekTag === SCHICHT.weekTag
      && e.block === SCHICHT.block && e.tag === SCHICHT.tag && e.pi === SCHICHT.pi);
    expect(ligne.name, "la chaîne C5 s'est bien propagée jusqu'à la source du Lohn").toBe(ERSATZ.name);
    const ancien = W.antraege.find((a) => a.id === URLAUB_ID);
    expect(ancien.status, "le congé du titulaire reste genehmigt — aucune ancienne Zuordnung active")
      .toBe("genehmigt");
  });
});
