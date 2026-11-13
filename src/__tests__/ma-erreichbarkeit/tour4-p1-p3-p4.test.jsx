// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 4 (relecture du tour 3, 629864334) —
//  sondes coord/preuves-mae @ 21c1d2a92 (tour3/zz-sonde-relecture) reprises.
//
//  P1 (MAJEUR) : « reçu » se jugeait par personne — un seul nom avec une heure
//      d'envoi suffisait. Le lien wa.me n'écrit qu'un nom : le mardi sous
//      « John Doe » ne partait jamais, et la ligne disait « Alle Eingeplanten
//      haben den Plan erhalten ». « Reçu » se juge PAR NOM DE CELLULE ; la
//      personne garde UN message ; le lien wa.me écrit sous tous ses noms.
//  P3 : freigaben pas encore lues → « wird geprüft » (ni compteur gonflé, ni
//      bouton, ni marque) ; lecture ratée → « Prüfung nicht möglich » ; un
//      envoi qui ne trouve personne le dit (toast).
//  P4 : mutants M1 (heure la plus récente), M5/M6 (zellSicht ôté du filtre
//      d'absence), M7 (veraltet sur le seul nom canonique).
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect } from "vitest";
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
const { default: PlanSendenZeile } = await import("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../../legacy/App.jsx");
const VW_HOOK = lies("../../modules/verwaltung/hooks.js");

const TAG = "09.11-15.11.26";
const MON = "2026-11-08T23:00:00.000Z";
const tp = (am) => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "", ...(am ? { stand: { am, von: "Dispo" } } : {}) });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const T = "2026-11-05T10:00:00Z";
const woche = (montag = tp(), dienstag = tp()) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
  days: [montag, dienstag, tp(), {}, {}, {}, {}],
  pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] },
    { perDay: [{}, {}, z("Max Muster", "ma-1"), {}, {}, {}, {}] }, { perDay: [{}, {}, z("Max Muster", "ma-2"), {}, {}, {}, {}] }] }] });
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Max Muster" }, { id: "ma-2", name: "Max Muster" }] };
const MAX = { [wKey(TAG, "Max Muster")]: T };

async function senden({ W, eins, antraege = [], freigaben = {}, waState = {}, nurNeue = true }) {
  let msgs = [], ws = { ...waState }; const toasts = [];
  const ok = await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins, waState, nurNeue,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast: (t, art) => toasts.push([t, art]),
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege, freigaben, statusMap: new Map() });
  return { ok, msgs, ws, toasts };
}

describe("P1 · « reçu » par nom de cellule ; UN message par personne", () => {
  it("wa sous « Jon Doe » seulement : la personne est à envoyer, un seul message avec ses deux jours ; puis plus rien", async () => {
    const W = woche();
    const nurJon = { [wKey(TAG, "Jon Doe")]: T, ...MAX };
    const lage = PS.planSendenLage({ week: W, waState: nurJon, stammdaten: STAMM });
    expect(lage.zuSenden).toEqual(["John Doe"]);
    expect(lage.offen).toEqual(["John Doe"]);
    const { msgs, ws } = await senden({ W, eins: lage.einsaetze, waState: nurJon });
    expect(msgs.map((m) => m.maId)).toEqual(["ma-7"]);
    expect(msgs[0].text).toMatch(/2 Einsätze[\s\S]*Montag, 09\.11\.[\s\S]*Dienstag, 10\.11\./);
    expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM }).zuSenden).toEqual([]);
  });
  it("la marque D1 et le compteur disent la même chose : la cellule non reçue a son bouton", () => {
    const W = woche();
    const nurJon = { [wKey(TAG, "Jon Doe")]: T, ...MAX };
    expect([...PS.nichtGesendeteSchichten({ week: W, waState: nurJon, stammdaten: STAMM }).values()]).toEqual(["neu"]);
    expect(PS.planSendenLage({ week: W, waState: nurJon, stammdaten: STAMM }).zuSenden).toEqual(["John Doe"]);
  });
  it("M7 · veraltet se lit sur CHAQUE nom : un changement du lundi (« Jon Doe », nom non canonique) se renvoie", () => {
    const W = woche(tp("2026-11-06T10:00:00Z"), tp());
    const beide = { [wKey(TAG, "Jon Doe")]: T, [wKey(TAG, "John Doe")]: T, ...MAX };
    const lage = PS.planSendenLage({ week: W, waState: beide, stammdaten: STAMM });
    expect(lage.veraltet).toEqual(["John Doe"]);
    expect(lage.zuSenden).toEqual(["John Doe"]);
  });
  it("M1 · chaque nom contre SA propre heure : John renvoyé hier, Jon envoyé avant le changement du lundi → veraltet", () => {
    const W = woche(tp("2026-11-06T10:00:00Z"), tp());
    const ws = { [wKey(TAG, "Jon Doe")]: T, [wKey(TAG, "John Doe")]: "2026-11-06T12:00:00Z", ...MAX };
    expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM }).veraltet).toEqual(["John Doe"]);
  });
  // Tour 5 (B1) : la règle du tour 4 (« toutes les clés du maId ») est REMPLACÉE —
  // elle déclarait reçu un mardi absent du texte. Le banc du tour 5
  // (tour5-b1-m1-m4.test.jsx) porte la règle « seuls les noms DANS le texte ».
  // Tour 6 (B1') — L'ASSERTION SUPPRIMÉE AU TOUR 5, REMISE : jamais une clé
  // partagée avec un homonyme. (Le lien wa.me passe par waSchluesselZuSchreiben ;
  // repli sur la fonction du tour 5 pour que le banc rougisse sur 458f3af59.)
  it("homonyme : marquer « Maxi Muster » n'écrit PAS la clé « Max Muster », partagée avec ma-2", () => {
    const schreib = PS.waSchluesselZuSchreiben || PS.waSchluesselImText;
    const W2 = woche(); W2.blocks[0].pers.push({ perDay: [{}, {}, {}, {}, {}, {}, {}] }); W2.blocks[0].days[3] = tp();
    W2.blocks[0].pers[3].perDay[3] = z("Maxi Muster", "ma-1");
    const roh = PS.planSendenEinsaetze(W2);
    expect(schreib(W2, roh, "Max Muster")).toEqual([wKey(TAG, "Max Muster")]);
    expect(schreib(W2, roh, "Maxi Muster")).toEqual([wKey(TAG, "Maxi Muster")]);
    // sur les Einsätze de l'écran (personenKanon) : ma-1 et ma-2 partagent le nom « Max Muster »,
    // ma-1 porte aussi « Maxi Muster » — le texte de « Max Muster » porte les trois cellules
    const kanon = PS.personenKanon(roh, STAMM).eins;
    expect(schreib(W2, kanon, "Max Muster").sort()).toEqual([wKey(TAG, "Max Muster"), wKey(TAG, "Maxi Muster")].sort());
    expect(APP).toContain('const gesendet=()=>{waGesendet({week,eins,name:cur,stammdaten:data.stammdaten,waState,setWaState}).then((ok)=>{if(ok===false)toast(tt("Sendezeit nicht gespeichert — bitte erneut senden."),"err");});};');
  });
});

describe("P4 · M5/M6 — l'absence se juge sur le nom ÉCRIT dans la cellule", () => {
  // Antrag SANS mitarbeiterId, au nom de la cellule « Jon Doe » (non canonique : la fiche dit « John Doe »)
  const krank = [{ id: "k1", typ: "krank", name: "Jon Doe", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  // le chemin réel : le bouton passe `lage.einsaetze`, DÉJÀ canonisés (« Jon Doe » y
  // porte le nom « John Doe », et `zellName` garde le nom écrit au plan)
  const kanonisiert = (W) => PS.planSendenLage({ week: W, waState: MAX, stammdaten: STAMM }).einsaetze;
  it("M5 · la Lage, nourrie d'Einsätze canonisés, écarte le lundi couvert", () => {
    const W = woche();
    expect(kanonisiert(W).find((e) => e.tag === 0 && e.maId === "ma-7")).toMatchObject({ name: "John Doe", zellName: "Jon Doe" });
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege: krank, freigaben: {}, monday: MON });
    const lage = PS.planSendenLage({ week: W, waState: MAX, stammdaten: STAMM, eins: kanonisiert(W), ausser });
    expect(lage.einsaetze.filter((e) => e.maId === "ma-7").map((e) => e.tag)).toEqual([1]);
  });
  it("M6 · l'envoi aussi (Einsätze canonisés du bouton) : le message ne porte que le mardi", async () => {
    const W = woche();
    const { msgs } = await senden({ W, eins: kanonisiert(W), antraege: krank, waState: MAX });
    const doe = msgs.find((m) => m.maId === "ma-7");
    expect(doe.text).toMatch(/1 Einsatz\b/);
    expect(doe.text).not.toMatch(/Montag, 09\.11\./);
  });
});

describe("P3 · freigaben pas encore lues / illisibles ; envoi qui ne trouve personne", () => {
  const W = woche();
  const zeile = (pruefung) => renderToStaticMarkup(createElement(PlanSendenZeile, { data: { stammdaten: STAMM, weeks: [W] },
    week: W, wi: 0, hinweise: {}, drole: "master", toast() {}, setMsgs() {}, setWaState() {}, waState: {}, ausser: null, pruefung }));
  it("« laedt » : « wird geprüft », ni compteur ni bouton", () => {
    const h = zeile("laedt");
    expect(h).toMatch(/data-testid="plan-senden-pruefung"[^>]*>wird geprüft/);
    expect(h).not.toMatch(/haben den Plan noch nicht erhalten/);
    expect(h).not.toMatch(/<button/);
  });
  it("« fehler » : « Prüfung nicht möglich », le bouton reste (la porte de l'envoi relit les magasins)", () => {
    const h = zeile("fehler");
    expect(h).toMatch(/Prüfung nicht möglich/);
    expect(h).toMatch(/<button/);
  });
  it("« gelesen » : le compteur, comme avant", () => {
    expect(zeile("gelesen")).toMatch(/Plan an alle senden \(2\)/);   // John Doe (une personne, deux noms) + Max Muster
  });
  it("un envoi qui ne trouve personne le dit (toast), au lieu d'un clic muet", async () => {
    const tout = { [wKey(TAG, "Jon Doe")]: T, [wKey(TAG, "John Doe")]: T, ...MAX };
    const { ok, toasts } = await senden({ W, eins: null, waState: tout });
    expect(ok).toBe(false);
    expect(toasts).toEqual([["Niemand angesprochen", "warn"]]);
  });
  it("App.jsx : aucun import avalé par un commentaire posé sur sa ligne (le build ne le voit pas)", () => {
    for (const ligne of APP.split("\n").slice(0, 420)) {
      const c = ligne.search(/(^|[^:"'])\/\//);
      if (c >= 0) expect(ligne.slice(c), ligne.slice(0, 80)).not.toMatch(/\bimport\s+(\{[^}]*\}|[\w$]+)\s+from\s+["']/);
    }
    expect(APP).toMatch(/^function WochenboardGrid\(/m);   // la déclaration d'origine (bancs a5, agenten-responsive)
  });
  it("PlanEdit : la ligne reçoit l'état de lecture ; aucune marque tant que les freigaben ne sont pas lues", () => {
    expect(APP).toContain("ausser={planAusser} pruefung={vw.urlaubFreigabenStand} telefon={telefon} schreibtPlan/>");
    // tour 5 (m4) : les marques ne se taisent que pendant la LECTURE (« laedt ») — en
    // « fehler », la grille et la ligne disent la même chose
    expect(APP).toContain('const nichtGesendet=useMemo(()=>vw.urlaubFreigabenStand==="laedt"?new Map():nichtGesendeteSchichten(');
    expect(VW_HOOK).toContain("urlaubFreigabenStand: fSicht.urlaubFreigabenStand,");
  });
});
