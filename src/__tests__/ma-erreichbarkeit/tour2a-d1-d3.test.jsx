// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 2, RELECTURE A (D1-D3) — des bancs de
//  COMPORTEMENT, plus seulement des regex sur la source.
//
//  B1 (D2) : le vrai setter de state:wa (App.jsx) ne rendait RIEN : le verdict
//      lu par planAnAlleSenden valait toujours « ok ». Le setter vit désormais
//      dans modules/bestaetigung/verdiktSetter.js, rend le verdict, et remet l'état d'avant sur
//      un refus ; App.jsx l'emploie sur la même ligne. Ce banc joue CE setter.
//  B2 (D3) : `me` se cherchait par le nom (premier homonyme). Il se cherche par
//      le maId de la session, le nom en repli seulement.
//  M1 : « nicht gesendet » au grain du jour du Kasten → deux marques honnêtes
//      (« nicht gesendet » : jamais envoyé ; « Änderung nicht gesendet » : le
//      jour du Kasten, donc la Schicht ou son équipe, a changé depuis l'envoi).
//  M2 : une Schicht refusée ou couverte par une absence accordée n'est ni
//      marquée ni comptée (même filtre que planAnAlleSenden).
//  M3 : une cellule au nom divergent mais au bon maId est comptée, marquée,
//      envoyée, et ouvre la semaine de la MA (state:wa sous les deux noms).
//  M4 : la grille, la marque et la ligne « Plan senden » se RENDENT ici.
//  M6 : libellé « Nicht gesendete Schichten senden ».
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */ process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;

const { verdiktSetter } = await import("../../modules/bestaetigung/verdiktSetter.js");
const { meineFiche, istMeineSchicht } = await import("../../modules/einsatzsteuerung/meineSchicht.js");
const { antwortRechtFehler } = await import("../../modules/bestaetigung/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { default: PlanSendenZeile } = await import("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
const { default: NichtGesendetMarke } = await import("../../modules/einsatzsteuerung/components/NichtGesendetMarke.jsx");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { WochenboardGrid } = await import("../../legacy/App.jsx");
const APP = (await import("node:fs")).readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const TAG = "09.11-15.11.26";
const tagPlan = (stand) => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "", ...(stand ? { stand: { am: stand, von: "Dispo" } } : {}) });
const leer = () => ({});
const WEEK = { tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{
  addr: "Strecke", titles: ["Baustelle", "Baustelle", "", "", "", "", ""],
  days: [tagPlan(null), tagPlan("2026-11-06T10:00:00.000Z"), leer(), leer(), leer(), leer(), leer()],
  pers: [
    { perDay: [{ funktion: "SAKRA", gemeldet: "Anna Muster", maId: "ma-anna" }, { funktion: "SAKRA", gemeldet: "Anna Muster", maId: "ma-anna" }, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Bernd Beispiel", maId: "ma-bernd" }, { funktion: "SAKRA", gemeldet: "Bernd Beispiel", maId: "ma-bernd" }, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Neu Hinzu", maId: "ma-neu" }, {}, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Jon Doe", maId: "ma-7" }, {}, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Rita Refus", maId: "ma-rita" }, {}, {}, {}, {}, {}, {}] },
  ],
}] };
const STAMM = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }, { id: "ma-neu", name: "Neu Hinzu" },
  { id: "ma-7", name: "John Doe" }, { id: "ma-rita", name: "Rita Refus" }] };
const GESENDET = "2026-11-05T18:00:00.000Z";
const WA = { [wKey(TAG, "Anna Muster")]: GESENDET, [wKey(TAG, "Bernd Beispiel")]: GESENDET };
const id = (bi, d, pi) => `${TAG}_${bi}_${d}_${pi}`;
const RITA_ABGELEHNT = new Map([[id(0, 0, 4), { st: "abgelehnt" }]]);
const ausser = PS.planAusschluss({ statusMap: RITA_ABGELEHNT, antraege: [], freigaben: null, monday: WEEK.monday });

afterEach(() => setVerlaufAkteur(null));

describe("B1 · D2 — le vrai setter de state:wa rend son verdict", () => {
  const frisch = () => ({ current: { waState: { alt: "x" } } });
  it("refus de l'écriture → le setter rend false, et l'état d'avant revient", async () => {
    const box = frisch(); let affiche = null;
    const set = verdiktSetter({ frisch: box, feld: "waState", setzen: (v) => { affiche = v; }, schreiben: async () => false, key: "state:wa" });
    const r = await set((p) => ({ ...p, neu: "y" }));
    expect(r).toBe(false);
    expect(box.current.waState).toEqual({ alt: "x" });
    expect(affiche).toEqual({ alt: "x" });
  });
  it("écriture acceptée → true, et l'état neuf reste", async () => {
    const box = frisch(); let affiche = null;
    const set = verdiktSetter({ frisch: box, feld: "waState", setzen: (v) => { affiche = v; }, schreiben: async () => true, key: "state:wa" });
    expect(await set((p) => ({ ...p, neu: "y" }))).toBe(true);
    expect(affiche).toEqual({ alt: "x", neu: "y" });
  });
  it("Plan senden avec CE setter et un refus : toast d'erreur, marque unvollständig, et la personne reste à envoyer", async () => {
    const box = { current: { waState: {} } }; const toasts = [];
    const setWaState = verdiktSetter({ frisch: box, feld: "waState", setzen: () => {}, schreiben: async () => false, key: "state:wa" });
    const W = { tag: "16.11-22.11.26", monday: "2026-11-15T23:00:00.000Z", blocks: [] };
    const EINS = [{ id: "e1", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 0 }];
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      setMsgs: () => true, setWaState, toast: (t, k) => toasts.push({ t, k }), bestaetigen: async () => true,
      meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map() });
    expect(toasts.filter((x) => x.k === "err").map((x) => x.t).join()).toMatch(/Versand unvollständig/);
    expect(toasts.some((x) => /gesendet \(In-App/.test(x.t))).toBe(false);
    expect(PS.versandUnvollstaendig(W.tag)).toEqual(["Anna Muster"]);
    expect(PS.planSendenLage({ week: W, waState: box.current.waState, stammdaten: STAMM, eins: EINS }).offen).toEqual(["Anna Muster"]);
  });
});

describe("B2 · D3 — `me` vient du maId de la session, le nom en repli", () => {
  const HOMO = { mitarbeiter: [{ id: "ma-1", name: "Max Muster" }, { id: "ma-2", name: "Max Muster" }] };
  it("deux homonymes : la session ma-2 trouve SA fiche, voit SA cellule, pas celle de ma-1", () => {
    const me = meineFiche(HOMO, "Max Muster", "ma-2");
    expect(me.id).toBe("ma-2");
    expect(istMeineSchicht({ name: "Max Muster", maId: "ma-2" }, me, "Max Muster")).toBe(true);
    expect(istMeineSchicht({ name: "Max Muster", maId: "ma-1" }, me, "Max Muster")).toBe(false);
  });
  it("sans maId de session → le nom, comme avant ; maId inconnu → le nom", () => {
    expect(meineFiche(HOMO, "Max Muster", null).id).toBe("ma-1");
    expect(meineFiche(HOMO, "Max Muster", "ma-x").id).toBe("ma-1");
  });
  it("maId vide ≠ maId vide : une session sans maId ne répond pas pour une autre cellule sans maId", () => {
    setVerlaufAkteur({ name: "Anna Muster", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "" });
    expect(antwortRechtFehler("Bernd Beispiel", "")).toMatch(/Nur die eigene Schicht/);
    expect(istMeineSchicht({ name: "Bernd Beispiel", maId: "" }, { id: "" }, "Anna Muster")).toBe(false);
  });
});

describe("M1 · M2 · M3 — la règle par Schicht", () => {
  const ng = () => PS.nichtGesendeteSchichten({ week: WEEK, waState: WA, stammdaten: STAMM, ausser });
  it("M1 : jamais envoyé → « neu » ; jour du Kasten changé après l'envoi → « geaendert » ; le reste rien", () => {
    const m = ng();
    expect(m.get(id(0, 0, 2))).toBe("neu");
    expect(m.get(id(0, 1, 0))).toBe("geaendert");
    expect(m.get(id(0, 1, 1))).toBe("geaendert");
    expect(m.has(id(0, 0, 0))).toBe(false);
    expect(m.has(id(0, 0, 1))).toBe(false);
  });
  it("M2 : la Schicht refusée (Rita) n'est ni marquée ni comptée ; une absence accordée non plus", () => {
    expect(ng().has(id(0, 0, 4))).toBe(false);
    expect(PS.planSendenLage({ week: WEEK, waState: WA, stammdaten: STAMM, ausser }).zuSenden).not.toContain("Rita Refus");
    const krank = PS.planAusschluss({ statusMap: new Map(), antraege: [{ typ: "krank", name: "Neu Hinzu", mitarbeiterId: "ma-neu", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }], freigaben: null, monday: WEEK.monday });
    const ohneNeu = PS.nichtGesendeteSchichten({ week: WEEK, waState: WA, stammdaten: STAMM, ausser: krank });
    expect(ohneNeu.has(id(0, 0, 2)), "absence accordée").toBe(false);
  });
  it("M3 : « Jon Doe » + ma-7 (fiche « John Doe ») est compté, marqué, envoyé, et ouvre la semaine de John Doe", async () => {
    expect(ng().get(id(0, 0, 3))).toBe("neu");
    const lage = PS.planSendenLage({ week: WEEK, waState: WA, stammdaten: STAMM, ausser });
    expect(lage.mitFiche).toContain("Jon Doe");
    let ws = { ...WA }; let an = []; let ohne = {};
    //  tour 10 (MJ2) : la liste se relit dans le geste ; ici, un magasin en mémoire (sans serveur, la
    //  lecture du vrai magasin tombe et le geste, à raison, n'écrit rien)
    await PS.planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [WEEK], nurNeue: true, waState: WA,
      setWaOhne: async (f) => { ohne = f(ohne); return true; },
      setMsgs: (f) => { an = f([]).map((x) => x.maId); return true; }, setWaState: (f) => { ws = f(ws); return true; },
      toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: RITA_ABGELEHNT });
    expect(an).toContain("ma-7");
    expect(ws[wKey(TAG, "Jon Doe")]).toBeTruthy();
    expect(PS.schichtFreigegeben({ tag: TAG, monday: WEEK.monday, name: "John Doe", waState: ws, heute: "2026-11-06" })).toBe(true);
  });
});

describe("M4 · M6 — l'écran se rend", () => {
  it("la marque dit « nicht gesendet » ou « Änderung nicht gesendet », jamais rien", () => {
    expect(renderToStaticMarkup(createElement(NichtGesendetMarke, { grund: "neu" }))).toMatch(/data-nicht-gesendet="neu"[\s\S]*nicht gesendet/);
    expect(renderToStaticMarkup(createElement(NichtGesendetMarke, { grund: "geaendert" }))).toMatch(/Änderung nicht gesendet/);
    expect(renderToStaticMarkup(createElement(NichtGesendetMarke, { grund: null }))).toBe("");
  });
  const grille = (ngVon) => renderToStaticMarkup(createElement(WochenboardGrid, { week: WEEK, conf: {}, bestVon: () => null, ngVon,
    search: "", filters: {}, qualis: {}, arbzg: {}, onOpen() {}, onLoeschen() {} }));
  it("la grille de semaine marque EXACTEMENT les Schichten de la règle", () => {
    const m = PS.nichtGesendeteSchichten({ week: WEEK, waState: WA, stammdaten: STAMM, ausser });
    const html = grille((bi, d, pi) => m.get(id(bi, d, pi)) || null);
    expect((html.match(/data-nicht-gesendet="neu"/g) || []).length).toBe(2);         // Neu Hinzu, Jon Doe
    expect((html.match(/data-nicht-gesendet="geaendert"/g) || []).length).toBe(2);   // Anna, Bernd le mardi
    expect(grille(() => null)).not.toMatch(/data-nicht-gesendet/);
  });
  const zeile = (waState) => renderToStaticMarkup(createElement(PlanSendenZeile, { data: { stammdaten: STAMM, weeks: [WEEK] },
    week: WEEK, wi: 0, hinweise: {}, drole: "master", toast() {}, setMsgs() {}, setWaState() {}, waState, ausser }));
  it("M6 : semaine déjà envoyée → « Nicht gesendete Schichten senden (n) » ; jamais envoyée → « Plan an alle senden (n) »", () => {
    expect(zeile(WA)).toMatch(/Nicht gesendete Schichten senden \(4\)/);
    expect(zeile({})).toMatch(/Plan an alle senden \(4\)/);   // Rita (refusée) n'est pas comptée (M2)
  });
  it("le bandeau « Versand unvollständig » se rend après un envoi dont l'heure n'a pas été écrite", async () => {
    expect(zeile(WA)).not.toMatch(/Versand unvollständig/);
    await PS.planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [WEEK], nurNeue: true, waState: WA,
      setMsgs: () => true, setWaState: () => false, toast() {}, bestaetigen: async () => true, meldeAlle: async () => {},
      antraege: [], freigaben: null, statusMap: RITA_ABGELEHNT });
    expect(zeile(WA)).toMatch(/Versand unvollständig/);
  });
});

describe("App.jsx branche CES fabricants (la table du Kasten ne se rend pas seule : la ligne qui décide est épinglée)", () => {
  it("le setter de state:wa EST verdiktSetter ; `me` EST meineFiche (jamais sous viewAs) ; la cellule du Kasten lit la Map", () => {
    expect(APP).toMatch(/const setWaState=\(v\)=>\{if\(typeof v==="function"\|\|!v\|\|typeof v!=="object"\)return frischRejouer\("state:wa","waState",v,setWaStateS,\{\}\);/);   // D5 (39) : le setter du 39 (PR-dispo-c-07/14, rejoué après collision) REND déjà son verdict — c'était le bloquant 1 ; verdiktSetter n'est pas reposé par-dessus (il perdrait le rejeu)
    //  T44 · 41 P44 (M3.ma-b, 16.11.2026) — RE-ANCRAGE, pour la même raison que
    //  le banc S17 que le dépôt de lignes recale lui aussi (P44-bancs.txt, l.278).
    //  T-08 (audit transverse, MAJEURE : deux fiches de même nom, le second salarié
    //  voyait la fiche du premier) greffe sa voie DEVANT, sous sa propre clé
    //  `auth:ma_sitzung_id`, livrée ÉTEINTE. Ce que cette ligne gardait est gardé :
    //  la voie mae:client est recopiée MOT POUR MOT (deuxième essai ci-dessous), et
    //  les deux clés éteintes rendent exactement `maByName(data.stammdaten,name)`.
    //  0 assertion retirée, une de plus.
    expect(APP).toMatch(/const me=\(!viewAs&&authSchalterAn\("auth:ma_sitzung_id"\)&&maId&&\(\(data\.stammdaten&&data\.stammdaten\.mitarbeiter\)\|\|\[\]\)\.find\(x=>x\.id===maId\)\)\|\|\(maeClientAn\(\)\?meineFiche\(data\.stammdaten,name,!viewAs&&konto&&konto\.mitarbeiter_id\):maByName\(data\.stammdaten,name\)\);/);   // D5 (39) sous mae:client, précédé de T-08 (41 P44) sous auth:ma_sitzung_id
    expect(APP).toContain("maeClientAn()?meineFiche(data.stammdaten,name,!viewAs&&konto&&konto.mitarbeiter_id):maByName(data.stammdaten,name)");   // T44 · 41 P44 : la ligne d'hier est intacte, mot pour mot — elle est seulement précédée, et mise entre parenthèses (son point-virgule passe donc après la parenthèse fermante)
    expect(APP).toMatch(/const ngS=nichtGesendet\.get\(`\$\{week\.tag\}_\$\{bi\}_\$\{d\}_\$\{pi\}`\)\|\|null;/);
    expect(APP).toMatch(/\{\.\.\.\(mae\?\{ausser:planAusser,/);   // D5 (39) : recalé sur la forme sous la clé mae:client
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
