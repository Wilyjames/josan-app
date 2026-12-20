// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PLANSPERRE : LA CLOCHE « NICHT PLANBAR —
//  NACHWEIS FEHLT » SE RETIRE QUAND LE NACHWEIS MANQUANT EST DÉPOSÉ ET
//  CONTRÔLÉ (clé AUS `verwaltung:nicht_planbar_rueckzug_1204`).
//
//  Décision de la propriétaire, déléguée à M10 (DECISIONS-M10-1204.md pt 11).
//  Constat (sur ecb654f141) : la cloche `nicht-planbar:<regel>:<maId>` posée
//  par `dokumentRegelSetzen` n'était reprise QUE par un changement de régime
//  (`nichtPlanbarGlockenRaeumen`, seul appelant). Le Mitarbeiter dépose la
//  pièce, la Verwaltung la contrôle (« geprüft ») : il n'est plus bloqué,
//  l'avis « wichtig » lui dit encore le contraire.
//  AN : après « geprüft », si la personne n'est PLUS bloquée sous le régime
//  en vigueur, ses cloches « nicht planbar » sont retirées. Encore bloquée
//  (autre pièce manquante) : rien. Source non lue (Stammdaten illisibles) :
//  rien (« on ne balaie jamais sur une source qu'on n'a pas lue »).
//  AUS : la cloche reste — le comportement d'hier.
//  La RÈGLE de la Plansperre ne change pas : seule la cloche suit le fait.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { dokumentRegelSetzen, VERWALTUNG_KEY, verwaltungRepository } from "../repository.js";

const JETZT = new Date("2026-09-27T20:40:00");
const T1 = { id: "B4-T1", name: "T1 Unterweisung (fiktiv)", pflicht: true };
const T3 = { id: "B4-T3", name: "T3 Erste-Hilfe (fiktiv)", pflicht: true };
const MA = [{ id: "b4-ma3", name: "Person Drei" }, { id: "b4-ma4", name: "Person Vier" }];
const dok = (maId, typId) => ({ id: `B4-D-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm: "2027-06-30", pruefung: { status: "geprueft" } });
const SD = (regel) => ({ mitarbeiter: MA, dokumentRegel: regel });
const KEY = "verwaltung:nicht_planbar_rueckzug_1204";

const glocken = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.typ === "nicht_planbar").map((n) => n.id);

async function aufbau({ stammdatenDa = true } = {}) {
  // ma3 et ma4 : T1 seulement → « T3 fehlt » ; le régime passe à auch_fehlend, les deux reçoivent leur cloche.
  await sSet(VERWALTUNG_KEY, { dokumentTypen: [T1, T3], maDokumente: [dok("b4-ma3", T1.id), dok("b4-ma4", T1.id)], maFunktionen: {} });
  await dokumentRegelSetzen("auch_fehlend", { drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
    schreiben: async (sd) => { if (stammdatenDa) await sSet(STAMMDATEN_KEY, sd); return true; } });
  expect(await glocken("b4-ma3"), "témoin : la cloche est posée").toEqual(["nicht-planbar:auch_fehlend:b4-ma3"]);
}
async function t3Bringen(maId, status = "geprueft") {
  await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: maId, typId: T3.id, ausgestelltAm: "2026-09-01", ablaufAm: "2027-09-01" });
  const S = await verwaltungRepository.uebersicht();
  const d = S.maDokumente.find((x) => x.mitarbeiterId === maId && x.typId === T3.id);
  await verwaltungRepository.dokumentPruefen({ id: d.id, status, akteur: "VW", notiz: status === "geprueft" ? "" : "unleserlich" });
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "VW", rolle: "Verwaltung", drole: "verwaltung" });
});
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); });

describe("B4 · cloche « nicht planbar » : retirée quand le Nachweis manquant est déposé ET contrôlé", () => {
  it("AUS (clé absente) : la cloche reste après « geprüft » — le comportement d'hier", async () => {
    _readFromFuerBank({});
    await aufbau();
    await t3Bringen("b4-ma3");
    expect(await glocken("b4-ma3")).toEqual(["nicht-planbar:auch_fehlend:b4-ma3"]);
  });
  it("AN : « geprüft » rend la personne planifiable → sa cloche est retirée ; l'autre personne, encore bloquée, garde la sienne", async () => {
    _readFromFuerBank({ [KEY]: "an" });
    await aufbau();
    await t3Bringen("b4-ma3");
    expect(await glocken("b4-ma3"), "l'avis dit encore « Nachweis fehlt » à quelqu'un qui n'est plus bloqué").toEqual([]);
    expect(await glocken("b4-ma4"), "ma4 n'a rien apporté : sa cloche reste").toEqual(["nicht-planbar:auch_fehlend:b4-ma4"]);
  });
  it("AN : déposée mais déclarée « unklar » → la cloche reste (déposé ET contrôlé)", async () => {
    _readFromFuerBank({ [KEY]: "an" });
    await aufbau();
    await t3Bringen("b4-ma3", "unklar");
    expect(await glocken("b4-ma3")).toEqual(["nicht-planbar:auch_fehlend:b4-ma3"]);
  });
  it("AN : Stammdaten non lues → rien n'est retiré (jamais de balayage sur une source non lue)", async () => {
    _readFromFuerBank({ [KEY]: "an" });
    await aufbau({ stammdatenDa: false });
    await t3Bringen("b4-ma3");
    expect(await glocken("b4-ma3")).toEqual(["nicht-planbar:auch_fehlend:b4-ma3"]);
  });
  it("« ein » ou toute autre valeur que « an » : AUS", async () => {
    _readFromFuerBank({ [KEY]: "ein" });
    await aufbau();
    await t3Bringen("b4-ma3");
    expect(await glocken("b4-ma3")).toEqual(["nicht-planbar:auch_fehlend:b4-ma3"]);
  });
});
