// P022-1 (parcours 022, repris sans « .rouge » par M1.c-zeit) : une Schicht À VENIR ne se déclare ni « durchgeführt » ni « anwesend » — portes `qualifizieren` et `durchfuehrungSetzen`, gestes de masse du Kasten
// ============================================================
//  PARCOURS 022 (11.11.2026) · Einsatzleiter · Leistungsnachweise et heures.
//
//  GESTES JOUÉS (build de prod local, monde de banc PGlite, Playwright,
//  1366×768, horloge du poste : mercredi 11.11.2026, 02:06 Berlin) :
//   ① Kommunikation › Durchführung › 🕐 Zeiterfassung › BÜ Wiesloch, kasten
//     « 14.11.2026 » (samedi, dans 3 jours) › « Kasten durchgeführt » ›
//     « Befunden » → toast « Befundet: 1 » ; `state:durchfuehrung` porte
//     { st: "durchgefuehrt" } pour Timon (erfunden) le 14.11. La même
//     chose par le menu « Durchführung » de la ligne.
//   ② Durchführungs-Board › Präsenz-Kontrolle › BÜ Wiesloch Fr 13.11.26 ›
//     « 🟢 anwesend » → écrit sans un mot (`state:anwesen` « anwesend »,
//     Verlauf « praesenz_gesetzt ») pour une Schicht qui n'a pas eu lieu.
//
//  OBTENU → ATTENDU : la porte voisine de l'Ist refuse déjà le jour à venir
//  (IST_IN_DER_ZUKUNFT, P092-1) et « Situation bestätigen » refuse avant le
//  début (NOCH_NICHT_BEGONNEN) ; le Board lui-même dit « Nach der Schicht »
//  et n'offre que les Schichten beendet. Le constat positif (durchgeführt,
//  anwesend) d'un jour futur doit être refusé de la même façon, rien écrit.
//  « Eine nicht durchgeführte Schicht wird nicht vergütet » : le constat
//  « durchgeführt » ouvre la paie (Lohn erst nach Durchführung).
//
//  CORRECTION PROPOSÉE (zeitbefund/repository.js, nombre de lignes inchangé) :
//   l. 403 `if (stFehler) throw new Error(stFehler);` →
//     `if (stFehler) throw new Error(stFehler); if (clean(status) === "anwesend" && /^\d{4}-\d{2}-\d{2}$/.test(String(tag || "").slice(0, 10)) && String(tag).slice(0, 10) > heuteIso()) throw new Error(tt(IST_IN_DER_ZUKUNFT));`
//   l. 627 `if (kFehler) throw new Error(kFehler);` (dans durchfuehrungSetzen) →
//     `if (kFehler) throw new Error(kFehler); { const t = String(schichtDatum || tag || "").slice(0, 10); if (status === "durchgefuehrt" && /^\d{4}-\d{2}-\d{2}$/.test(t) && t > heuteIso()) throw new Error(tt(IST_IN_DER_ZUKUNFT)); }`
//   (même texte que l'Ist : « Diese Schicht hat noch nicht stattgefunden … ») ;
//   et `kastenDurchfuehrungAuftrag` / `kastenAnwesendAuftrag`
//   (zeitbefund/zeiterfassung.js l. 405-473) sautent la ligne future avec ce
//   motif, pour que le geste de masse le NOMME au lieu de casser en chemin.
//   Les constats NÉGATIFS à l'avance (abwesend, nicht durchgeführt) : décision
//   du propriétaire (ils passent aujourd'hui ; le banc ne les juge pas).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { zeitbefundRepository } from "../repository.js";

const WOCHE = "09.11-15.11.26";
const ORT_FR = { weekTag: WOCHE, bi: 1, d: 4, pi: 0 };   // vendredi 13.11.2026
const ORT_SA = { weekTag: WOCHE, bi: 1, d: 5, pi: 1 };   // samedi 14.11.2026
const PERSON = { name: "Muster, Erika (erfunden)" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T01:06:00.000Z"));   // mercredi 11.11.2026, 02:06 à Berlin
});
afterEach(() => { vi.useRealTimers(); });

const anwesend = (tag, ort) => zeitbefundRepository.qualifizieren({ sid: "sid-p022-" + tag, tag, person: PERSON,
  ort, status: "anwesend", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
const durchgefuehrt = (tag, ort) => zeitbefundRepository.durchfuehrungSetzen({ sid: "sid-p022-" + tag, tag,
  person: PERSON, ort, schichtDatum: tag, status: "durchgefuehrt",
  akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });

const hatEintrag = (o) => Object.keys(o || {}).length > 0;

describe("PARCOURS 022 · P022-1 · pas de constat positif pour une Schicht à venir", () => {
  it("Präsenz « anwesend » du vendredi 13.11, vu du mercredi 11.11 : refusé, rien écrit", async () => {
    await expect(anwesend("2026-11-13", ORT_FR)).rejects.toThrow(/noch nicht/i);
    expect(hatEintrag(await sGet("state:anwesen", {})), "aucune présence future dans state:anwesen").toBe(false);
  });

  it("« durchgeführt » du samedi 14.11, vu du mercredi 11.11 : refusé, rien écrit", async () => {
    await expect(durchgefuehrt("2026-11-14", ORT_SA)).rejects.toThrow(/noch nicht/i);
    expect(hatEintrag(await sGet("state:durchfuehrung", {})), "aucun constat futur dans state:durchfuehrung").toBe(false);
  });

  it("témoin : la Schicht du lundi 09.11 (passée) se constate", async () => {
    await anwesend("2026-11-09", { weekTag: WOCHE, bi: 0, d: 0, pi: 0 });
    expect(hatEintrag(await sGet("state:anwesen", {}))).toBe(true);
    await durchgefuehrt("2026-11-09", { weekTag: WOCHE, bi: 0, d: 0, pi: 0 });
    expect(hatEintrag(await sGet("state:durchfuehrung", {}))).toBe(true);
  });
});

// ── M1.c-zeit : les gestes de masse NOMMENT la ligne future, ils ne butent pas sur la porte ──
import { kastenAnwesendAuftrag, kastenDurchfuehrungAuftrag } from "../zeiterfassung.js";
import { BEFUND_IN_DER_ZUKUNFT, tagInDerZukunft } from "../logic.js";

const zeile = (tag, name) => ({ sid: "s-" + tag, tag, person: { name }, ort: { weekTag: WOCHE, bi: 0, d: 0, pi: 0 },
  praesenz: { status: "offen" }, durchfuehrung: { status: "offen" } });
const KASTEN = { zeilen: [zeile("2026-11-10", "Gestern (erfunden)"), zeile("2026-11-11", "Heute (erfunden)"), zeile("2026-11-14", "Samstag (erfunden)")] };

describe("P022-1 · gestes de masse du Kasten", () => {
  it("« Alle anwesend » : hier et aujourd'hui partent, samedi est sauté avec son motif", () => {
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag(KASTEN, { heute: "2026-11-11" });
    expect(auftraege.map((a) => a.tag)).toEqual(["2026-11-10", "2026-11-11"]);
    expect(uebersprungen).toEqual([{ name: "Samstag (erfunden)", grund: BEFUND_IN_DER_ZUKUNFT }]);
  });
  it("« Kasten durchgeführt » : samedi est sauté ; « nicht durchgeführt » connu d'avance reste permis", () => {
    const pos = kastenDurchfuehrungAuftrag(KASTEN, { status: "durchgefuehrt", heute: "2026-11-11" });
    expect(pos.auftraege.map((a) => a.tag)).toEqual(["2026-11-10", "2026-11-11"]);
    expect(pos.uebersprungen[0].grund).toBe(BEFUND_IN_DER_ZUKUNFT);
    const neg = kastenDurchfuehrungAuftrag(KASTEN, { status: "nicht_durchgefuehrt", heute: "2026-11-11" });
    expect(neg.auftraege).toHaveLength(3);
  });
  it("sans jour connu (heute vide), rien n'est sauté ici — la porte juge", () => {
    expect(kastenAnwesendAuftrag(KASTEN).auftraege).toHaveLength(3);
    expect(tagInDerZukunft("2026-11-14", "")).toBe(false);
    expect(tagInDerZukunft("2026-11-11", "2026-11-11")).toBe(false);
  });
  it("constat négatif d'avance : « abwesend » avec motif pour vendredi reste accepté", async () => {
    await zeitbefundRepository.qualifizieren({ sid: "sid-p022-neg", tag: "2026-11-13", person: PERSON, ort: ORT_FR,
      status: "abwesend", grund: "krank", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    expect(hatEintrag(await sGet("state:anwesen", {}))).toBe(true);
  });
});
