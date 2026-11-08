// ============================================================
//  ist-maid (06.11.2026) — TOUTE NOUVELLE CASE DE `state:ist` PORTE LE maId
//  DE SA CELLULE.
//
//  Constat prod (coordination) : 106 entrées, toutes sans maId. Hors de la
//  fenêtre J−76..J+63, le serveur ne retrouve plus la personne par le nom
//  et la case sort de la vue de la Mitarbeiterin.
//
//  CE BANC TIENT, sur les deux portes du dépôt qui écrivent la case :
//   ① istSetzen : la case porte le maId de la personne EFFECTIVE (gemeldet) ;
//   ② istSetzen : substituée (abgerechnet), c'est abMaId — pas maId ;
//   ③ istSetzen : une cellule sans maId n'invente rien (pas de clé maId) ;
//   ④ kastenNachPlan : chaque case posée porte le maId de SA cellule ;
//   ⑤ istSetzen : la semaine non chargée (absente du magasin) → le maId de
//     la personne passée par l'appelant, sinon rien.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";

const TAG = "02.11-08.11.26";
const MONTAG = "2026-11-02";
const MONTAG_D = new Date(2026, 10, 2).toISOString();
const ID_A = "ma-istmaid-a", ID_B = "ma-istmaid-b", ID_ERSATZ = "ma-istmaid-ersatz";

function woche() {
  const b = emptyBlock();
  b.titles[0] = "IST-MAID-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-IM-1" };
  const zelle = (d, z) => (d === 0 ? { funktion: "100 SI", auto: "", ...z }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Anna Erfunden", maId: ID_A, abgerechnet: "" })) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Bert Erfunden", maId: ID_B,
      abgerechnet: "Carl Ersatz", abMaId: ID_ERSATZ })) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Dora Ohneid", abgerechnet: "" })) },
  ];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const W = woche();
const SID = W.blocks[0].days[0].sid;
const ort = (pi) => ({ weekTag: TAG, bi: 0, d: 0, pi });
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const setzen = (pi, name, extra = {}) => zeitbefundRepository.istSetzen({
  sid: SID, tag: MONTAG, person: { name }, ort: ort(pi), von: "07:00", bis: "15:30", ...LOHN, ...extra });
const ist = () => sGet("state:ist", {});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: LOHN.akteur, drole: "lohn" }); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, W);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("ist-maid — l'écrivain pose le maId de la cellule", () => {
  it("① istSetzen : la personne gemeldet → son maId", async () => {
    await setzen(0, "Anna Erfunden");
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ von: "07:00", bis: "15:30", maId: ID_A });
  });

  it("② istSetzen : substituée → abMaId de la personne abgerechnet", async () => {
    await setzen(1, "Carl Ersatz");
    expect((await ist())[eKey(TAG, 0, 0, 1)].maId).toBe(ID_ERSATZ);
  });

  it("③ istSetzen : cellule sans maId → aucune clé maId inventée", async () => {
    await setzen(2, "Dora Ohneid");
    const c = (await ist())[eKey(TAG, 0, 0, 2)];
    expect(c).toMatchObject({ von: "07:00", bis: "15:30" });
    expect(Object.prototype.hasOwnProperty.call(c, "maId")).toBe(false);
  });

  it("④ kastenNachPlan : chaque case posée porte le maId de SA cellule", async () => {
    const eintraege = [0, 1, 2].map((pi) => ({ sid: SID, tag: MONTAG, ort: ort(pi),
      person: { name: ["Anna Erfunden", "Carl Ersatz", "Dora Ohneid"][pi] },
      von: "07:00", bis: "15:00", planNetto: 450 }));
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    expect(r.anzahl).toBe(3);
    const I = await ist();
    expect(I[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A);
    expect(I[eKey(TAG, 0, 0, 1)].maId).toBe(ID_ERSATZ);
    expect(Object.prototype.hasOwnProperty.call(I[eKey(TAG, 0, 0, 2)], "maId")).toBe(false);
  });

  it("⑤ istSetzen : semaine absente du magasin → le maId de l'appelant, sinon rien", async () => {
    delete MEM["plan:week:" + TAG];
    for (const k of Object.keys(MEM)) if (k.includes("plan:week")) delete MEM[k];
    await setzen(0, "Anna Erfunden", { person: { name: "Anna Erfunden", maId: ID_A } });
    await setzen(2, "Dora Ohneid");
    const I = await ist();
    expect(I[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A);
    expect(Object.prototype.hasOwnProperty.call(I[eKey(TAG, 0, 0, 2)], "maId")).toBe(false);
  });
  it("⑥ istSetzen : la cellule l'emporte sur le maId que l'appelant passe", async () => {
    await setzen(0, "Anna Erfunden", { person: { name: "Anna Erfunden", maId: "ma-falsch" } });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A);
  });
  //  Relecture ist-maid (MAJEUR 1) : le maId suit la cellule, il ne reste pas figé.
  const umbesetzen = async (pi, zelle) => {
    const w = JSON.parse(JSON.stringify(W));
    w.blocks[0].pers[pi].perDay[0] = { ...w.blocks[0].pers[pi].perDay[0], ...zelle };
    await sSet("plan:week:" + TAG, w);
  };
  it("⑦ M1 · la cellule passe de A à B : la case réécrite porte B", async () => {
    await setzen(0, "Anna Erfunden");
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A);
    await umbesetzen(0, { gemeldet: "Bert Erfunden", maId: ID_B });
    await setzen(0, "Bert Erfunden", { bis: "16:00" });
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ bis: "16:00", maId: ID_B });
  });
  it("⑧ M1 · la cellule existe mais n'a plus de maId : pas de repli sur le maId d'avant", async () => {
    await setzen(0, "Anna Erfunden");
    await umbesetzen(0, { gemeldet: "Dora Ohneid", maId: "" });
    await setzen(0, "Dora Ohneid", { bis: "16:00" });
    const c = (await ist())[eKey(TAG, 0, 0, 0)];
    expect(c.bis).toBe("16:00");
    expect(Object.prototype.hasOwnProperty.call(c, "maId")).toBe(false);
  });
  it("⑧bis M1 · cellule sans maId, l'appelant renvoie le maId d'avant : retiré ; un maId neuf (autre) : gardé", async () => {
    await setzen(0, "Anna Erfunden");
    await umbesetzen(0, { gemeldet: "Dora Ohneid", maId: "" });
    await setzen(0, "Dora Ohneid", { bis: "16:00", person: { name: "Dora Ohneid", maId: ID_A } });
    expect(Object.prototype.hasOwnProperty.call((await ist())[eKey(TAG, 0, 0, 0)], "maId")).toBe(false);
    await setzen(0, "Dora Ohneid", { bis: "16:30", person: { name: "Dora Ohneid", maId: ID_B } });
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ bis: "16:30", maId: ID_B });
  });
  it("⑨ M1 · la semaine n'est plus chargée : le maId d'avant est gardé (on ne sait pas mieux)", async () => {
    await setzen(0, "Anna Erfunden");
    for (const k of Object.keys(MEM)) if (k.includes("plan:week")) delete MEM[k];
    await setzen(0, "Anna Erfunden", { bis: "16:00" });
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ bis: "16:00", maId: ID_A });
  });
  //  Contre-relecture T2 (A-1, sonde T6 du relecteur) : semaine absente, maId NOMMÉ ET ancien → le nommé.
  it("⑩ T6 · semaine absente : le nommé l'emporte sur l'ancien, sinon l'ancien, sinon rien", async () => {
    await setzen(0, "Anna Erfunden");
    for (const k of Object.keys(MEM)) if (k.includes("plan:week")) delete MEM[k];
    await setzen(0, "Anna Erfunden", { bis: "16:00", person: { name: "Anna Erfunden", maId: "ma-genannt" } });
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ bis: "16:00", maId: "ma-genannt" });
    await setzen(0, "Anna Erfunden", { bis: "16:30" });
    expect((await ist())[eKey(TAG, 0, 0, 0)]).toMatchObject({ bis: "16:30", maId: "ma-genannt" });
    await setzen(2, "Dora Ohneid");
    expect(Object.prototype.hasOwnProperty.call((await ist())[eKey(TAG, 0, 0, 2)], "maId")).toBe(false);
  });
});
