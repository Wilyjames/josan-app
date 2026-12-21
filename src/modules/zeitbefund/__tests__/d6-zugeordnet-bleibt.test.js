// ============================================================
//  D6 (14.11.2026, M2.a2-droits) — UNE CASE RATTACHÉE PAR « STUNDEN OHNE PERSON »
//  GARDE SA PERSONNE QUAND L'APP LA RÉÉCRIT.
//
//  La RPC ist_person_zuordnen (migration 20261113433120) pose sur la case `maId`
//  ET la marque `zugeordnet: true`. Les écrivains appliquent « la cellule gagne »
//  (relecture ist-maid, MAJEUR 1) : une cellule SANS maId retirait le maId de la
//  case au premier réenregistrement — le rattachement s'effaçait en silence.
//  CE BANC TIENT :
//   ① istSetzen : cellule sans maId, case marquée → l'heure corrigée GARDE maId et marque ;
//   ② istSetzen : cellule sans maId, case NON marquée (aujourd'hui) → maId retiré, comme avant ;
//   ③ istSetzen : cellule avec un maId → la cellule gagne, comme avant (la marque tombe) ;
//   ④ istKarteMitMaId (repli setIst) : case marquée, cellule sans maId → gardée ;
//     non marquée → retirée, comme avant ;
//   ⑤ istMaIdWahl (règle pure) : table complète.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";
import { istKarteMitMaId, istMaIdWahl } from "../istMaId.js";

const TAG = "02.11-08.11.26";
const MONTAG = "2026-11-02";
const MONTAG_D = new Date(2026, 10, 2).toISOString();
const ID_A = "ma-d6z-a", ID_X = "ma-d6z-x";

function woche() {
  const b = emptyBlock();
  b.titles[0] = "D6-ZUGEORDNET";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-D6Z" };
  const zelle = (d, z) => (d === 0 ? { funktion: "100 SI", auto: "", ...z } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Ohne Fiche", abgerechnet: "" })) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Anna Dsechs", maId: ID_A, abgerechnet: "" })) },
  ];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const W = woche();
const SID = W.blocks[0].days[0].sid;
const ort = (pi) => ({ weekTag: TAG, bi: 0, d: 0, pi });
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const K0 = eKey(TAG, 0, 0, 0), K1 = eKey(TAG, 0, 0, 1);
const korrigieren = (pi, name) => zeitbefundRepository.istSetzen({
  sid: SID, tag: MONTAG, person: { name }, ort: ort(pi), von: "07:00", bis: "15:45", ...LOHN });
const ist = () => sGet("state:ist", {});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: LOHN.akteur, drole: "lohn" }); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, W);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("D6 — la case rattachée garde sa personne", () => {
  it("① istSetzen : cellule sans maId, case marquée → maId et marque gardés", async () => {
    await sSet("state:ist", { [K0]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: ID_X, zugeordnet: true } });
    await korrigieren(0, "Ohne Fiche");
    expect((await ist())[K0]).toMatchObject({ von: "07:00", bis: "15:45", maId: ID_X, zugeordnet: true });
  });

  it("② istSetzen : cellule sans maId, case non marquée → maId retiré, comme avant", async () => {
    await sSet("state:ist", { [K0]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: ID_X } });
    await korrigieren(0, "Ohne Fiche");
    const c = (await ist())[K0];
    expect(c.bis).toBe("15:45");
    expect(c.maId).toBeUndefined();
    expect(c.zugeordnet).toBeUndefined();
  });

  it("③ istSetzen : cellule avec un maId → la cellule gagne, la marque tombe, comme avant", async () => {
    await sSet("state:ist", { [K1]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: ID_X, zugeordnet: true } });
    await korrigieren(1, "Anna Dsechs");
    const c = (await ist())[K1];
    expect(c.maId).toBe(ID_A);
    expect(c.zugeordnet).toBeUndefined();
  });

  it("④ istKarteMitMaId (repli setIst) : marquée → gardée ; non marquée → retirée", () => {
    const altM = { [K0]: { von: "07:00", bis: "15:00", maId: ID_X, zugeordnet: true } };
    const neuM = { [K0]: { ...altM[K0], bis: "15:45" } };
    expect(istKarteMitMaId(neuM, altM, [W])[K0]).toEqual({ von: "07:00", bis: "15:45", maId: ID_X, zugeordnet: true });
    const altO = { [K0]: { von: "07:00", bis: "15:00", maId: ID_X } };
    const neuO = { [K0]: { ...altO[K0], bis: "15:45" } };
    expect(istKarteMitMaId(neuO, altO, [W])[K0]).toEqual({ von: "07:00", bis: "15:45" });
  });

  it("⑤ istMaIdWahl : la règle pure", () => {
    const w = (o) => istMaIdWahl({ zelleDa: true, zellenMaId: "", genannt: "", vorher: "", vorherZugeordnet: false, ...o });
    expect(w({ zellenMaId: ID_A, vorher: ID_X, vorherZugeordnet: true })).toBe(ID_A);   // la cellule gagne
    expect(w({ vorher: ID_X })).toBe("");                                              // traîné, non marqué : retiré
    expect(w({ vorher: ID_X, vorherZugeordnet: true })).toBe(ID_X);                    // marqué : gardé
    expect(w({ genannt: ID_X, vorher: "" })).toBe(ID_X);                               // nommé, neuf : gardé
    expect(w({ genannt: ID_X, vorher: ID_X })).toBe("");                               // nommé = traîné : retiré
    expect(istMaIdWahl({ zelleDa: false, genannt: "", vorher: ID_X })).toBe(ID_X);     // semaine non chargée
    expect(istMaIdWahl({ zelleDa: false, genannt: ID_A, vorher: ID_X })).toBe(ID_A);
  });
});
