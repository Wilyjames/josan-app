// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 3 (relecture du delta b3c4e6aba) —
//  sondes de la coordination (coord/preuves-mae @ 8277e76f8,
//  client-sonde C1/C2, base-c2) reprises en bancs.
//
//  R1 (BLOQUANT) : PlanEdit passait `freigaben:null` à planAusschluss — tout
//      Urlaub « genehmigt » écartait la personne, même quand l'Einsatzleitung
//      avait refusé (« abgelehnt ») ou pas encore tranché (« offen ») la
//      Freigabe : Anna, qui doit travailler, ne recevait plus son plan. Les
//      VRAIES urlaubFreigaben (state:verwaltung, useVerwaltung) ; inconnues
//      (pas encore lues) → un Urlaub n'écarte personne.
//  R2 : une personne ma-7 sous deux noms de cellule recevait deux Mitteilungen
//      au total partiel. Une par personne (maId), toutes ses cellules.
//  R6 : la réponse unitaire pose la projection v1 sous le nom de la CELLULE
//      (le mutant X18 — sans e.name — survivait).
//  DONNÉES INVENTÉES.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { readFileSync } from "node:fs";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { MEM, setDemo } = await import("../../lib/storage.js");
const { _resetDemo } = await import("../../modules/notifications/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { schichtBestaetigen, antwortProjektion } = await import("../../modules/bestaetigung/befehle.js");
const { weekEinsaetze } = await import("../../lib/woche.js");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../../legacy/App.jsx");
const VW_HOOK = lies("../../modules/verwaltung/hooks.js");
const B_HOOK = lies("../../modules/bestaetigung/hooks.js");

const TAG = "09.11-15.11.26";
const MON = "2026-11-08T23:00:00.000Z";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });

async function senden({ W, STAMM, eins, antraege = [], freigaben = null, waState = {} }) {
  let msgs = [], ws = { ...waState };
  await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins, waState, nurNeue: true,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast() {},
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege, freigaben, statusMap: new Map() });
  return { msgs, ws };
}

// ------------------------------------------------------------------ R1
describe("R1 · Urlaub genehmigt : seule une Freigabe « freigegeben » écarte la personne", () => {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
  const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  const lageMit = (freigaben) => {
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben, monday: MON });
    return { ausser, lage: PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM, ausser }) };
  };
  for (const status of ["abgelehnt", "offen"]) {
    it(`Freigabe « ${status} » : Anna (elle travaille) est comptée, envoyée, marquée`, async () => {
      const freigaben = { u1: { status } };
      const { ausser, lage } = lageMit(freigaben);
      expect(lage.zuSenden).toEqual(["Anna Muster", "Bernd B"]);
      const { msgs } = await senden({ W, STAMM, eins: lage.einsaetze, antraege, freigaben });
      expect(msgs.map((m) => m.name).sort()).toEqual(["Anna Muster", "Bernd B"]);
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: { [wKey(TAG, "Bernd B")]: "2026-11-05T10:00:00Z" }, stammdaten: STAMM, ausser });
      expect([...ng.values()]).toEqual(["neu"]);
    });
  }
  it("Freigabe « freigegeben » (elle sort de la Schicht) : ni comptée, ni envoyée, ni marquée", async () => {
    const freigaben = { u1: { status: "freigegeben" } };
    const { ausser, lage } = lageMit(freigaben);
    expect(lage.zuSenden).toEqual(["Bernd B"]);
    const { msgs } = await senden({ W, STAMM, eins: lage.einsaetze, antraege, freigaben });
    expect(msgs.map((m) => m.name)).toEqual(["Bernd B"]);
    expect(PS.nichtGesendeteSchichten({ week: W, waState: { [wKey(TAG, "Bernd B")]: "2026-11-05T10:00:00Z" }, stammdaten: STAMM, ausser }).size).toBe(0);
  });
  it("Urlaub genehmigt sans saisine de l'Einsatzleitung (freigaben lues, vides) : écartée, comme avant", () => {
    expect(lageMit({}).lage.zuSenden).toEqual(["Bernd B"]);
  });
  it("freigaben PAS ENCORE lues (undefined) : un Urlaub n'écarte personne ; un Krank accordé, si", () => {
    expect(lageMit(undefined).lage.zuSenden).toEqual(["Anna Muster", "Bernd B"]);
    const krank = PS.planAusschluss({ statusMap: new Map(), monday: MON,
      antraege: [{ ...antraege[0], typ: "krank", status: "genehmigt" }] });
    expect(PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM, ausser: krank }).zuSenden).toEqual(["Bernd B"]);
  });
  it("PlanEdit lit les VRAIES urlaubFreigaben (useVerwaltung), plus `freigaben:null`", () => {
    expect(APP).toContain("planAusschluss({statusMap:best.statusMap,antraege,freigaben:vw.urlaubFreigaben,monday:week&&week.monday}):null,[mae,best.statusMap,antraege,vw.urlaubFreigaben,week]);");   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(APP).not.toMatch(/planAusschluss\(\{[^}]*freigaben:null/);
    expect(VW_HOOK).toContain("urlaubFreigaben: fSicht.urlaubFreigaben,");   // tour 5 (M1) : lues avec leur état (urlaubFreigabenLesen)
  });
});

// ------------------------------------------------------------------ R2
describe("R2 · une personne (maId) sous deux noms de cellule : UN message, toutes ses cellules", () => {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "", "", "", "", ""], days: [tp(), tp(), {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] },
      { perDay: [z("Max Muster", "ma-1"), z("Max Muster", "ma-2"), {}, {}, {}, {}, {}] }] }] };
  const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Max Muster" }, { id: "ma-2", name: "Max Muster" }] };
  it("le compteur dit une personne pour ma-7 ; un seul message, deux jours, le total juste ; state:wa sous les deux noms", async () => {
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM });
    expect(lage.zuSenden.filter((n) => /doe/i.test(n))).toEqual(["John Doe"]);
    const { msgs, ws } = await senden({ W, STAMM, eins: lage.einsaetze });
    const doe = msgs.filter((m) => m.maId === "ma-7");
    expect(doe.length).toBe(1);
    expect(doe[0].text).toMatch(/Deine Woche im Überblick:\* 2 Einsätze · 15:00 Std\./);
    expect(doe[0].text).toMatch(/Montag, 09\.11\.[\s\S]*Dienstag, 10\.11\./);
    expect(ws[wKey(TAG, "Jon Doe")]).toBeTruthy();
    expect(ws[wKey(TAG, "John Doe")]).toBeTruthy();
  });
  it("renvoi : une fois envoyée sous ses deux noms, plus rien à envoyer ; un seul nom reçu → la personne a reçu", () => {
    const ws = { [wKey(TAG, "Jon Doe")]: "2026-11-05T10:00:00Z", [wKey(TAG, "John Doe")]: "2026-11-05T10:00:00Z", [wKey(TAG, "Max Muster")]: "2026-11-05T10:00:00Z" };
    expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM }).zuSenden).toEqual([]);
    // Tour 4 (P1, relecture du tour 3) — CORRIGÉ, ce n'est pas une borne relâchée :
    // ce banc figeait « un seul nom reçu → la personne a reçu ». C'était faux :
    // reçue sous « Jon Doe » seulement (le lien wa.me d'avant n'écrivait qu'un
    // nom), la cellule « John Doe » du mardi n'a JAMAIS été envoyée. « Reçu » se
    // juge par nom de cellule : la personne reste à envoyer (un seul message).
    const nurJon = { [wKey(TAG, "Jon Doe")]: "2026-11-05T10:00:00Z", [wKey(TAG, "Max Muster")]: "2026-11-05T10:00:00Z" };
    expect(PS.planSendenLage({ week: W, waState: nurJon, stammdaten: STAMM }).zuSenden).toEqual(["John Doe"]);
  });
  it("sans maId commun (homonymes ma-1 / ma-2, même nom) : rien ne change — un nom, un message (comme avant)", async () => {
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM });
    expect(lage.zuSenden.filter((n) => /max/i.test(n))).toEqual(["Max Muster"]);
  });
});

// ------------------------------------------------------------------ R6
describe("R6 · réponse unitaire : la projection v1 sous le nom de la CELLULE", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); _resetDemo();
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T08:00:00.000Z"));
  });
  afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); });
  it("session « John Doe » ma-7 répond sur la cellule « Jon Doe » → projection (true, « Jon Doe »)", async () => {
    const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [z("Jon Doe", "ma-7"), {}, {}, {}, {}, {}, {}] }] }] };
    setVerlaufAkteur({ name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" });
    const e = weekEinsaetze(W)[0];
    // la même suite que le hook (antworten) : la commande, puis la projection
    const { auswirkungen } = await schichtBestaetigen({ week: W, einsatz: e, name: e.name, status: "bestaetigt", grund: null });
    expect(antwortProjektion(auswirkungen, e)).toEqual([true, "Jon Doe"]);
    expect(antwortProjektion([], e)).toBeNull();
  });
  it("le hook rend (gruen, nom de cellule) à l'hôte par antwortProjektion", () => {
    expect(B_HOOK).toContain("const projektion = antwortProjektion(auswirkungen, e);");
    expect(B_HOOK).toContain("if (onLegacyRef.current && projektion) onLegacyRef.current(...(maeClientAn() ? projektion : [projektion[0]]));");   // D5 (39) : sous la clé mae:client
  });
});
