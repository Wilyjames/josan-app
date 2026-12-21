// ============================================================
//  T51 · W3 — LA MENGE GENEHMIGT (E4) : le LV compte la quantité ACCORDÉE ; une clé absente reste la
//  quantité demandée (tout Nachtrag d'aujourd'hui) ; la porte nachtragStatus pose l'accord au pas
//  « genehmigt » et refuse une Menge manquante ou négative. E5 (max import/app) inchangé.
//  Valeurs : docs/T51-BANCS.md §2.2 (Los 011 : P2 Soll 2 400, P3 40, P4 250). Rouge avant, vert après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { losStand, nachtragMengenDesLos } from "../lvLose.js";
import { mengeGenehmigtVon, mengenGenehmigtAnwenden } from "../trackerStatus.js";
import { NACHTRAG_KEY } from "../logic.js";
import { projekteRepository } from "../repository.js";
import { LOSE, NACHTRAEGE, P1, P2, P3, P4 } from "./fixtures/t51-w3-register.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test GF", rolle: "chefin" }); });
afterEach(() => setDemo(false));

const L011 = LOSE[1];
const K = (nr) => String(nr).replace(/\.+$/, "");   // le LV range les positions sans le point final (nrKey)
const pos = (s, nr) => s.positionen.find((p) => p.nr === K(nr));

describe("T51 W3 · Menge genehmigt", () => {
  it("B-POS-011 : P2 Soll 2 400 (accordé 400, et non les 500 demandés) ; P3 40 (R5 vide = 0) ; P4 250 (NT manuelle 50)", () => {
    const s = losStand(L011, { nachtraege: NACHTRAEGE, trackerAn: true });
    expect(pos(s, P2)).toMatchObject({ mengeNT: 400, soll: 2400 });
    expect(pos(s, P3)).toMatchObject({ mengeNT: 0, soll: 40 });
    expect(pos(s, P4)).toMatchObject({ mengeNT: 50, soll: 250 });
    expect(pos(s, P1).soll, "R4 abgelehnt : aucun effet").toBe(1000);
  });
  it("clé absente = Menge demandée : un Nachtrag d'aujourd'hui se compte exactement comme avant", () => {
    const alt = NACHTRAEGE.map((n) => ({ ...n, positionen: n.positionen.map(({ mengeGenehmigt, ...p }) => p) }));   // eslint-disable-line no-unused-vars
    expect(nachtragMengenDesLos("los_011", alt)).toEqual({ [K(P2)]: 500, [K(P3)]: 5 });
    expect(mengeGenehmigtVon({ menge: 7 })).toBe(7);
    expect(mengeGenehmigtVon({ menge: 7, mengeGenehmigt: undefined })).toBe(7);
    expect(mengeGenehmigtVon({ menge: 7, mengeGenehmigt: null })).toBeNull();
    expect(mengeGenehmigtVon({ menge: 7, mengeGenehmigt: 0 })).toBe(0);
  });
  it("AUS (décision M1 11:01Z) : `mengeGenehmigt` présent mais IGNORÉ — le LV compte la Menge demandée, comme aujourd'hui", () => {
    const s = losStand(L011, { nachtraege: NACHTRAEGE });   // trackerAn absent = AUS
    expect(pos(s, P2)).toMatchObject({ mengeNT: 500, soll: 2500 });
    expect(pos(s, P3)).toMatchObject({ mengeNT: 5, soll: 45 });
    expect(nachtragMengenDesLos("los_011", NACHTRAEGE)).toEqual({ [K(P2)]: 500, [K(P3)]: 5 });
    expect(nachtragMengenDesLos("los_011", NACHTRAEGE, { an: true })).toEqual({ [K(P2)]: 400 });
  });
  it("E5 inchangé : contre la NT de l'import, toujours la plus grande (pas la somme)", () => {
    const mitImport = { ...L011, positionen: L011.positionen.map((p) => (p.nr === P2 ? { ...p, mengeNT: 450 } : p)) };
    expect(pos(losStand(mitImport, { nachtraege: NACHTRAEGE, trackerAn: true }), P2).mengeNT).toBe(450);
  });
  it("mengenGenehmigtAnwenden : null = rien à poser ; chaque position exige un nombre ≥ 0", () => {
    const n = { positionen: [{ nr: P1, menge: 10 }, { nr: P2, menge: 4 }] };
    expect(mengenGenehmigtAnwenden(n, null)).toBeNull();
    expect(mengenGenehmigtAnwenden(n, { [P1]: "7,5", [P2]: 0 }).map((p) => p.mengeGenehmigt)).toEqual([7.5, 0]);
    expect(() => mengenGenehmigtAnwenden(n, { [P1]: 7 })).toThrow(`Menge genehmigt fehlt für Position ${P2}`);
    expect(() => mengenGenehmigtAnwenden(n, { [P1]: 7, [P2]: "" })).toThrow(/fehlt/);
    expect(() => mengenGenehmigtAnwenden(n, { [P1]: -1, [P2]: 1 })).toThrow("Menge genehmigt: eine Zahl ≥ 0");
    expect(mengenGenehmigtAnwenden({ menge: 3 }, { x: 1 }), "sans positions : rien").toBeNull();
  });

  it("la porte : genehmigt avec l'accord partiel → positionen[].mengeGenehmigt et le verlauf ; le LV suit", async () => {
    const r1 = { ...NACHTRAEGE[0], id: "g1", status: "eingereicht", ref: "lv:los_011", positionen: [{ nr: P2, kurztext: "x", einheit: "h", preis: 40, menge: 500 }], betrag: 20000 };
    await sSet(NACHTRAG_KEY, [r1]);
    const n = await projekteRepository.nachtragStatus("g1", "genehmigt", "Test GF", "", { istGf: true, mengenGenehmigt: { [P2]: 400 } });
    expect(n.positionen[0]).toMatchObject({ menge: 500, mengeGenehmigt: 400 });
    expect(n.verlauf.at(-1)).toMatchObject({ von: "eingereicht", nach: "genehmigt", mengen: { [P2]: 400 } });
    const gespeichert = (await sGet(NACHTRAG_KEY, []))[0];
    expect(pos(losStand(L011, { nachtraege: [gespeichert], trackerAn: true }), P2).soll).toBe(2400);
    // le second clic ne réécrit rien
    const again = await projekteRepository.nachtragStatus("g1", "genehmigt", "Test GF", "", { istGf: true, mengenGenehmigt: { [P2]: 1 } });
    expect(again.positionen[0].mengeGenehmigt).toBe(400);
  });
  it("la porte : une Menge manquante ou négative est refusée, rien n'est écrit", async () => {
    const r = { id: "g2", nr: "N-9", projektId: "P", status: "eingereicht", ref: "lv:los_011", betrag: 100, verlauf: [],
      positionen: [{ nr: P1, preis: 50, menge: 2 }, { nr: P3, preis: 100, menge: 1 }] };
    await sSet(NACHTRAG_KEY, [r]);
    await expect(projekteRepository.nachtragStatus("g2", "genehmigt", "Test GF", "", { istGf: true, mengenGenehmigt: { [P1]: 2 } })).rejects.toThrow(`Menge genehmigt fehlt für Position ${P3}`);
    await expect(projekteRepository.nachtragStatus("g2", "genehmigt", "Test GF", "", { istGf: true, mengenGenehmigt: { [P1]: -2, [P3]: 1 } })).rejects.toThrow(/≥ 0/);
    expect((await sGet(NACHTRAG_KEY, []))[0]).toMatchObject({ status: "eingereicht" });
  });
  it("la porte, appel d'aujourd'hui (la commande de src/lib ne transmet pas de Mengen) : identique, Menge demandée", async () => {
    const r = { id: "g3", nr: "N-10", projektId: "P", status: "eingereicht", ref: "lv:los_011", betrag: 200, verlauf: [], positionen: [{ nr: P2, preis: 40, menge: 5 }] };
    await sSet(NACHTRAG_KEY, [r]);
    const n = await projekteRepository.nachtragStatus("g3", "genehmigt", "Test GF", "", { istGf: true });
    expect(n.positionen[0]).toEqual({ nr: P2, preis: 40, menge: 5 });
    expect(n.verlauf.at(-1)).not.toHaveProperty("mengen");
    expect(nachtragMengenDesLos("los_011", [n])).toEqual({ [K(P2)]: 5 });
    // et aux autres pas, `mengenGenehmigt` est ignoré
    const r4 = { ...r, id: "g4", status: "eingereicht" };
    await sSet(NACHTRAG_KEY, [r4]);
    const ab = await projekteRepository.nachtragStatus("g4", "abgelehnt", "Test GF", "zu teuer", { istGf: true, mengenGenehmigt: { [P2]: 1 } });
    expect(ab.positionen[0]).not.toHaveProperty("mengeGenehmigt");
  });
});
