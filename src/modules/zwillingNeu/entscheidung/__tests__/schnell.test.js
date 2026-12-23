// La première liste : elle ne montre que ce qui est lu, dit qu'elle est provisoire, et apporte les Wege un cas après l'autre.
import { describe, expect, it } from "vitest";
import { schnellNeu, wocheAlsDaten } from "../schnell.js";
import { quelleNeu } from "../quelle.js";

const ruhe = (ms = 5) => new Promise((ok) => setTimeout(ok, ms));
describe("schnell", () => {
  it("un état non lu ne montre rien, et une panne ne casse pas l'écran", async () => {
    const bilder = [], zeige = (b) => bilder.push(b), porten = { laden: async () => { throw new Error("weg"); }, atmen: ruhe, appStand: () => null };
    const s = schnellNeu({ zeige, porten }); await s.fertig; await s.frisch({ AS: { appStand: () => ({ weeks: [{}] }) }, jetzt: 0 }); expect(bilder).toEqual([]);
  });
  it("arrêtée, elle ne montre plus rien", async () => {
    let los; const bilder = [], s = schnellNeu({ zeige: (b) => bilder.push(b), porten: { appStand: () => ({ weeks: [{}] }), laden: () => new Promise((ok) => { los = ok; }) } });
    await ruhe(); s.stop(); los({}); await s.fertig; expect(bilder).toEqual([]);
  });
  it("le Worker ne reçoit que des données", () => {
    const d = wocheAlsDaten({ welt: { personal: { ressourcen: [{ id: "a" }] }, betten: { unterkuenfte: [], werkzeuge: { suchLinks: () => [] } } }, opt: { jetzt: 1, fuehrerscheine: (id) => (id === "a" ? "gueltig" : "unbekannt") } });
    expect(structuredClone(d)).toEqual({ welt: { personal: { ressourcen: [{ id: "a" }] }, betten: { unterkuenfte: [], werkzeuge: {} } }, opt: { jetzt: 1, fuehrerscheine: { a: "gueltig" } } });
  });
  it("la quelle montre la liste provisoire, puis le calcul complet la remplace et l'arrête", async () => {
    let S = { rechnet: true, gelesen: null }, f, zeigeSchnell, roh, halt = 0; const bilder = [];
    const r = { stand: () => S, abonnieren: (x) => { f = x; }, halt() {} }, stell = (n) => { S = n; f(); };
    const q = quelleNeu({ profil: "chefin", zeige: (b) => bilder.push(b), porten: { konto: () => "k", geld: () => true, rechnung: async () => r, dossiers: async () => null, entschieden: async () => { throw new Error("x"); }, kosten: async () => { throw new Error("x"); }, schnell: (o) => { zeigeSchnell = o.zeige; return { frisch: (x) => { roh = x; }, stop() { halt++; } }; } } });
    await ruhe(); stell({ ...S, leer: true }); expect(roh).toBe(undefined); stell({ ...S, roh: { jetzt: 5 } }); expect(roh.jetzt).toBe(5); zeigeSchnell({ faelle: [{ id: "a" }], vorlaeufig: true }, 5);
    expect(bilder.at(-1)).toMatchObject({ gelesen: 5, FAELLE: { vorlaeufig: true } });
    stell({ rechnet: false, frisch: true, gelesen: 9, roh: null, FAELLE: { faelle: [{ id: "a" }, { id: "b" }] }, DRAN: {} });
    expect([halt, bilder.at(-1).FAELLE.faelle.length, bilder.at(-1).FAELLE.vorlaeufig]).toEqual([1, 2, undefined]);
    zeigeSchnell({ faelle: [], vorlaeufig: true }); expect(bilder.at(-1).FAELLE.faelle.length).toBe(2); q.stop();
  });
});
