// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 5 (relecture du tour 4, a1d5f4678) —
//  preuve et sondes : coord/preuves-mae-t4 (PREUVE.md, sondes/zz-probe-p1).
//
//  B1 (BLOQUANT) : le lien wa.me écrivait les clés state:wa de TOUS les noms du
//      maId alors que le texte (Einsätze bruts) ne portait que le lundi « Jon
//      Doe » : le mardi « John Doe » passait pour reçu, la Bestätigung s'ouvrait
//      et D4 rappelait une Schicht jamais envoyée. L'écran WhatsApp travaille
//      PAR PERSONNE (personenKanon : un destinataire par maId, toutes ses
//      cellules), et on n'écrit la clé d'un nom QUE si ses cellules sont dans le
//      texte envoyé.
//  M1 : `sGet` ne lève jamais — une lecture tombée de state:verwaltung donnait
//      `{}` « gelesen » et un Urlaub « abgelehnt » écartait l'homme en silence.
//      La lecture rend un statut (registre lib/leseFehler.js) : « Prüfung nicht
//      möglich », et personne n'est écarté.
//  m4 : en « fehler », la grille et la ligne disent la même chose.
//  MC-P3 : tué par un banc de COMPORTEMENT (rendu), plus seulement une épingle.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";   // m6 : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { planNachricht, planEmpfaenger } = await import("../../lib/planNachricht.js");
const { urlaubFreigabenLesen, freigabenSicht } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerMelden, leseFehlerFrei } = await import("../../lib/leseFehler.js");
const { default: PlanSendenZeile } = await import("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Max Muster" }, { id: "ma-2", name: "Max Muster" }] };
const T = "2026-11-05T10:00:00Z";

// ------------------------------------------------------------------ B1
for (const [TAG, MON, mo, di] of [
  ["09.11-15.11.26", "2026-11-08T23:00:00.000Z", "Montag, 09.11.", "Dienstag, 10.11."],
  ["30.11-06.12.26", "2026-11-29T23:00:00.000Z", "Montag, 30.11.", "Dienstag, 01.12."],   // à cheval sur deux mois
]) {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "", "", ""], days: [tp(), tp(), tp(), tp(), {}, {}, {}],
    pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] },
      { perDay: [{}, {}, z("Max Muster", "ma-1"), z("Max Muster", "ma-2"), {}, {}, {}] }] }] };
  const roh = PS.planSendenEinsaetze(W);                                   // l'écran d'avant (brut)
  const kanon = PS.personenKanon(roh, STAMM).eins;                         // l'écran WhatsApp du tour 5
  const lage = (ws) => PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM });

  describe(`B1 · wa.me (${TAG})`, () => {
    it("la règle : on n'écrit QUE la clé des noms dont les cellules sont dans le texte — sur des Einsätze bruts, « Jon Doe » seul", () => {
      expect(planNachricht("Jon Doe", W, roh, 0, {}, STAMM, {})).not.toMatch(/Dienstag/);
      const keys = PS.waSchluesselImText(W, roh, "Jon Doe");
      expect(keys).toEqual([wKey(TAG, "Jon Doe")]);
      const ws = Object.fromEntries(keys.map((k) => [k, T]));
      expect(lage(ws).zuSenden).toContain("John Doe");                        // la dette reste VISIBLE
      expect(PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: STAMM }).size).toBeGreaterThan(0);
    });
    it("l'écran travaille par personne : un destinataire pour ma-7, son texte porte le lundi ET le mardi, et les deux clés", () => {
      expect(planEmpfaenger(kanon)).toEqual(["John Doe", "Max Muster"]);
      const msg = planNachricht("John Doe", W, kanon, 0, {}, STAMM, {});
      expect(msg).toContain(mo);
      expect(msg).toContain(di);
      expect(msg).toMatch(/2 Einsätze/);
      const keys = PS.waSchluesselImText(W, kanon, "John Doe");
      expect(keys.sort()).toEqual([wKey(TAG, "John Doe"), wKey(TAG, "Jon Doe")].sort());
      const ws = { ...Object.fromEntries(keys.map((k) => [k, T])), [wKey(TAG, "Max Muster")]: T };
      expect(lage(ws).zuSenden).toEqual([]);
      expect(PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: STAMM }).size).toBe(0);
    });
    it("homonymes Max Muster (ma-1 / ma-2, même nom) : le texte porte leurs deux cellules, une seule clé — rien d'autre", () => {
      const msg = planNachricht("Max Muster", W, kanon, 0, {}, STAMM, {});
      expect(msg).toMatch(/Mittwoch[\s\S]*Donnerstag/);
      expect(PS.waSchluesselImText(W, kanon, "Max Muster")).toEqual([wKey(TAG, "Max Muster")]);
    });
  });
}

describe("B1 · l'écran WhatsApp branche CES règles (lignes remplacées)", () => {
  it("Einsätze canonisés ; « gesendet » écrit les clés du TEXTE ; « gesendet » s'affiche quand CHAQUE nom l'est", () => {
    expect(APP).toContain("const eins=useMemo(()=>mae?personenKanon(weekEinsaetze(week).filter(geplanteSchicht),data.stammdaten).eins:weekEinsaetze(week).filter(geplanteSchicht),[mae,week,data.stammdaten]);");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).toContain('if(mae){waGesendet({week,eins,name:cur,stammdaten:data.stammdaten,waState,setWaState}).then((ok)=>{if(ok===false)toast(tt("Sendezeit nicht gespeichert — bitte erneut senden."),"err");});return;}');   // D5 (39) : recalé sur la forme sous la clé mae:client (après la garde P077-1 du 39)
    expect(APP).toContain("const curSent=mae?waPersonGesendet(week,eins,cur,waState,data.stammdaten):!!waState[curKey];");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).toContain("const nSent=names.filter(n=>mae?waPersonGesendet(week,eins,n,waState,data.stammdaten):waState[wKey(week.tag,n)]).length;");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).toContain("const sent=mae?waPersonGesendet(week,eins,n,waState,data.stammdaten):!!waState[wKey(week.tag,n)];");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).not.toContain("waSchluesselDerPerson");
  });
  it("les reprises restent sous la clé de la CELLULE (jour) et de CHAQUE nom (semaine)", () => {
    expect(APP).toContain("await bestaetigungRepository.antwort({tag:week.tag,name:mae?((z.e&&(z.e.zellName||z.e.name))||cur):cur,");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).toContain("alleSchichten:bstAlleSchichten(week,mae?((z.e&&(z.e.zellName||z.e.name))||cur):cur)});");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).toContain("try{await bestaetigungRepository.zuruecknehmen(week.tag,name,a.text.trim());for(const x of zellen)if(!gleicherName(x,name))await bestaetigungRepository.zuruecknehmen(week.tag,x,a.text.trim());");
  });
});

// ------------------------------------------------------------------ M1 · m4 · MC-P3
describe("M1 · une lecture tombée de state:verwaltung n'est pas un « {} » lu", () => {
  afterEach(() => leseFehlerFrei("state:verwaltung"));
  it("le registre des lectures tombées (ce que sGet signale) → « fehler », freigaben null", async () => {
    leseFehlerMelden("state:verwaltung", Object.assign(new Error("offline"), { status: 0 }));
    expect(await urlaubFreigabenLesen({ lesen: async () => null })).toEqual({ stand: "fehler", freigaben: null });
  });
  it("une lecture qui lève → « fehler » ; une lecture saine → « gelesen », `{}` si rien n'est saisi", async () => {
    expect(await urlaubFreigabenLesen({ lesen: async () => { throw new Error("x"); } })).toEqual({ stand: "fehler", freigaben: null });
    expect(await urlaubFreigabenLesen({ lesen: async () => ({ urlaubFreigaben: { u1: { status: "abgelehnt" } } }) }))
      .toEqual({ stand: "gelesen", freigaben: { u1: { status: "abgelehnt" } } });
    expect(await urlaubFreigabenLesen({ lesen: async () => null })).toEqual({ stand: "gelesen", freigaben: {} });
  });
  it("freigabenSicht : lu → les freigaben ; tombé ou erreur de requête → « fehler » ; sinon « laedt »", () => {
    expect(freigabenSicht({ data: { stand: "gelesen", freigaben: { u1: 1 } } })).toEqual({ urlaubFreigaben: { u1: 1 }, urlaubFreigabenStand: "gelesen" });
    expect(freigabenSicht({ data: { stand: "fehler", freigaben: null } })).toEqual({ urlaubFreigaben: undefined, urlaubFreigabenStand: "fehler" });
    expect(freigabenSicht({ isError: true })).toEqual({ urlaubFreigaben: undefined, urlaubFreigabenStand: "fehler" });
    expect(freigabenSicht({})).toEqual({ urlaubFreigaben: undefined, urlaubFreigabenStand: "laedt" });
  });

  // la chaîne entière, rendue : panne → « Prüfung nicht möglich », Anna (Urlaub genehmigt, Freigabe
  // réelle « abgelehnt » : elle travaille) n'est PAS écartée, et la marque dit la même chose que la ligne
  const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
  const SD = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  it("MC-P3 / M1 / m4 — rendu : panne de lecture → « Prüfung nicht möglich », Anna comptée ET marquée", async () => {
    leseFehlerMelden("state:verwaltung", new Error("offline"));
    const sicht = freigabenSicht({ data: await urlaubFreigabenLesen({ lesen: async () => null }) });
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: sicht.urlaubFreigaben, monday: MON });
    const html = renderToStaticMarkup(createElement(PlanSendenZeile, { data: { stammdaten: SD, weeks: [W] }, week: W, wi: 0, hinweise: {},
      drole: "master", toast() {}, setMsgs() {}, setWaState() {}, waState: {}, ausser, pruefung: sicht.urlaubFreigabenStand }));
    expect(html).toMatch(/Prüfung nicht möglich/);
    expect(html).not.toMatch(/wird geprüft/);
    expect(html).toMatch(/Plan an alle senden \(2\)/);
    const ws = { [wKey(TAG, "Bernd B")]: T };
    expect([...PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: SD, ausser }).values()]).toEqual(["neu"]);
    expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: SD, ausser }).zuSenden).toEqual(["Anna Muster"]);
  });
  it("le hook useVerwaltung joue CETTE lecture et CETTE vue", () => {
    const hook = readFileSync(new URL("../../modules/verwaltung/hooks.js", import.meta.url), "utf8");
    expect(hook).toContain('const fq = useQuery({ queryKey: ["verwaltung", "urlaubFreigaben"], queryFn: () => urlaubFreigabenLesen() });');
    expect(hook).toContain("const fSicht = freigabenSicht({ data: fq.data, isError: fq.isError });");
    expect(hook).toContain("}, [q.data, q.isLoading, fq.data, fq.isError]);");
  });
});
