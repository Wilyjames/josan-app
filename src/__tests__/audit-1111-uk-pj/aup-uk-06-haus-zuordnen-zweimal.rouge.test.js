// AUDIT 1111 · aup-uk-06 — « Haus zuordnen » depuis la ligne de recherche
// (UnterkunftSucheAufgaben.jsx + sucheUnterbringung.js) : après un SUCCÈS, la
// clef est effacée, la maison reste choisie, le bouton reste actif (la ligne
// ne part qu'à « gebucht »). Au second clic, hausKonflikte(…, {ausserHaus: haus})
// ignore la maison même : aucune question, une clef neuve, un second séjour
// identique dans la même maison (capacité comptée double, deux cloches).
import { describe, it, expect } from "vitest";
import { hausZuordnenMitRuf } from "../../modules/unterkunft/sucheUnterbringung.js";

describe("aup-uk-06 · le même séjour ne se pose pas deux fois dans la même maison", () => {
  it("second clic après succès : rien n'est réécrit, ou la question est posée", async () => {
    const belegung = { maId: "m1", name: "Person A", von: "2026-11-16", bis: "2026-11-20", baustelle: "Baustelle Test" };
    const suche = { belegung };
    let haeuser = [{ id: "h1", name: "Haus Test", plaetze: 4, belegungen: [] }];
    const rufe = []; let gefragt = 0; let n = 0;
    const zuordnen = async ({ unterkunftId, belegung: b }) => {
      rufe.push(b.clientRequestId);
      haeuser = haeuser.map((u) => (u.id === unterkunftId ? { ...u, belegungen: [...u.belegungen, { ...b, id: "b" + rufe.length }] } : u));
      return { ok: true };
    };
    const fragen = async () => { gefragt += 1; return { ok: false }; };
    const rufHalter = { current: "" };
    const neuerRuf = () => "r" + (++n);
    await hausZuordnenMitRuf({ rufHalter, neuerRuf, suche, haus: "h1", haeuser, akteur: "Test", drole: "unterkunft", fragen, zuordnen });
    await hausZuordnenMitRuf({ rufHalter, neuerRuf, suche, haus: "h1", haeuser, akteur: "Test", drole: "unterkunft", fragen, zuordnen });
    expect(rufe.length === 1 || gefragt > 0, `zuordnen ×${rufe.length} (${rufe}), question ×${gefragt}`).toBe(true);
  });
});
