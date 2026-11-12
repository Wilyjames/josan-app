// ============================================================
//  06.11.2026 · hotfix Schicht — point c) de la coordinatrice (m1 du
//  relecteur) : la cloche « Schicht erfasst » (durchfuehrung/repository.js,
//  constat `durchgefuehrt`) n'était pas filtrée par l'envoi. Scénario : une
//  Schicht de la semaine en cours importée par Excel, jamais envoyée, la
//  Kontrolle la marque « durchgeführt » → « Deine Schicht … wurde als
//  durchgeführt erfasst » au-dessus d'un Plan vide. Ordre de le propriétaire du 06.11 :
//  « un Mitarbeiter ne voit SA planification QUE lorsque l'Einsatzleiter
//  clique Plan senden. Aucune exception. » (Wortlaut 558 ①, la cloche).
//  Même juge que le portail : envoyée (state:wa) — ou semaine entièrement
//  passée (variante b, lecture seule).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { glockeFuerMaGesendet } from "../../einsatzsteuerung/planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { weekTagFor, isoDay } from "../../../lib/dates.js";
import { setActiveLang } from "../../../i18n.js";

const AYS = "P-HOTFIX-AYSE";
const NAME = "Ayşe Demir";
const montag = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
const JETZT_TAG = weekTagFor(montag);
const ALT = new Date(montag); ALT.setDate(ALT.getDate() - 14);
const ALT_TAG = weekTagFor(ALT);
let n = 0; let ID = AYS;
const fall = (tag, mo) => ({ tag, name: NAME, maId: ID, schichtKey: "b0:t0:p0", status: "durchgefuehrt",
  akteur: "Nina Brandt", baustelle: "P-1 Baustelle", datumLabel: "Mo", schichtDatum: isoDay(mo) });
const erfasst = async () => (await notificationsRepository.list({ art: "ma", id: ID })).filter((x) => x.typ === "schicht_erfasst");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  ID = `${AYS}-${++n}`;   //  les cloches vivent hors de MEM : un homme par cas
});

describe("c) la cloche « Schicht erfasst » suit l'envoi", () => {
  it("semaine en cours JAMAIS envoyée → aucune cloche", async () => {
    await durchfuehrungRepository.setzen(fall(JETZT_TAG, montag));
    expect(await erfasst()).toEqual([]);
  });
  it("semaine en cours envoyée → la cloche part", async () => {
    await sSet("state:wa", { [wKey(JETZT_TAG, NAME)]: new Date(montag.getTime() - 86400000).toISOString() });
    await durchfuehrungRepository.setzen(fall(JETZT_TAG, montag));
    expect(await erfasst()).toHaveLength(1);
  });
  it("(b) semaine entièrement passée, jamais envoyée (visible en lecture seule) → la cloche part", async () => {
    await durchfuehrungRepository.setzen(fall(ALT_TAG, ALT));
    expect(await erfasst()).toHaveLength(1);
  });
  it("le constat lui-même est écrit dans tous les cas (seule la cloche se tait)", async () => {
    await durchfuehrungRepository.setzen(fall(JETZT_TAG, montag));
    const S = await durchfuehrungRepository.list();
    expect(JSON.stringify(S)).toContain("durchgefuehrt");
  });
});

describe("c) le juge, pur", () => {
  const H = "2026-11-04";
  it("envoyée → oui ; clé par nom normalisé", () => {
    expect(glockeFuerMaGesendet({ tag: "02.11-08.11.26", name: " anna  MUSTER ", waState: { "02.11-08.11.26_anna muster": "x" }, heute: H })).toBe(true);
  });
  it("non envoyée : en cours / à venir → non ; passée → oui ; le dimanche même → non", () => {
    expect(glockeFuerMaGesendet({ tag: "02.11-08.11.26", name: "Anna", waState: {}, heute: H })).toBe(false);
    expect(glockeFuerMaGesendet({ tag: "09.11-15.11.26", name: "Anna", waState: {}, heute: H })).toBe(false);
    expect(glockeFuerMaGesendet({ tag: "26.10-01.11.26", name: "Anna", waState: {}, heute: H })).toBe(true);
    expect(glockeFuerMaGesendet({ tag: "26.10-01.11.26", name: "Anna", waState: {}, heute: "2026-11-01" })).toBe(false);
  });
  it("semaine illisible → non (aucune exception)", () => {
    expect(glockeFuerMaGesendet({ tag: "KW44", name: "Anna", waState: {}, heute: H })).toBe(false);
  });
});
