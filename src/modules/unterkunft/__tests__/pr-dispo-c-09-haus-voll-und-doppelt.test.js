// ============================================================
//  PR-dispo-c-09 (MAJEUR, r28, 11.11.2026) — « Einquartieren » : plus
//  d'hommes que de Plätze, et le même homme deux fois dans la même maison,
//  sans un mot. Les gestes de la sonde U2 (deux têtes sur 1 Platz), U9 (le
//  même homme deux fois) et U11 (témoin) rejoués au magasin.
//  Règle 15 (« alerte, jamais blocage ») : la maison pleine ET le même homme
//  deux fois les mêmes nuits sont des ALERTES nommées, rendues avec le séjour
//  (tranché r28 : la faute demandait un refus ; S53 ⑥b et la règle 15 l'ont
//  déjà jugé autrement — ce qui manquait était le mot, pas la porte fermée).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { unterkunftRepository } from "../repository.js";
import { platzBelegung, platzWarnungText } from "../logic.js";

const AKTEUR = "P-DISPO-C-09";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});
const haus = (plaetze = 1) => unterkunftRepository.anlegen({ name: "Haus Eins", adresse: "Teststr. 1, 12345 Musterstadt", plaetze }, AKTEUR);
const VON = "2099-03-02", BIS = "2099-03-06";

describe("PR-dispo-c-09 — la maison pleine et le même homme deux fois", () => {
  it("U2 · deux têtes sur 1 Platz : le second séjour s'écrit, AVEC « Haus voll 2/1 »", async () => {
    const u = await haus(1);
    const a = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: VON, bis: BIS }, AKTEUR);
    expect(a.platzWarnung).toBe("");
    const b = await unterkunftRepository.belegen(u.id, { maId: "ma3", name: "MA Drei", von: "2099-03-04", bis: "2099-03-08" }, AKTEUR);
    expect(b.platzBelegt).toBe(1);
    expect(b.platzWarnung).toBe("Haus voll: 2/1 Plätze in diesem Zeitraum");
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen).toHaveLength(2);   // règle 15 : alerte, jamais blocage
  });

  it("U9 · le même homme deux fois les mêmes nuits : le séjour s'écrit AVEC « Wohnt in diesem Zeitraum schon hier. »", async () => {
    const u = await haus(4);
    const a = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: VON, bis: BIS }, AKTEUR);
    expect(a.selbstWarnung).toBe("");
    const b = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: "2099-03-05", bis: "2099-03-09" }, AKTEUR);
    expect(b.selbstWarnung).toBe("Wohnt in diesem Zeitraum schon hier.");
    expect(b.selbstHier).toEqual([{ id: a.id, von: VON, bis: BIS }]);
    const c = await unterkunftRepository.belegen(u.id, { maId: null, name: "ma zwei", von: "2099-03-05", bis: "" }, AKTEUR);
    expect(c.selbstWarnung).toBe("Wohnt in diesem Zeitraum schon hier.");   // sans maId : le nom, sans la casse
    const d = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: "2099-02-01", bis: "2099-02-02" }, AKTEUR);
    expect(d.selbstWarnung).toBe("");   // d'autres nuits : rien à dire
  });

  it("U11 · témoins : une autre période, un autre homme, le rejeu de la même clef", async () => {
    const u = await haus(2);
    const a = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: VON, bis: BIS, clientRequestId: "k1" }, AKTEUR);
    const r = await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: VON, bis: BIS, clientRequestId: "k1" }, AKTEUR);
    expect(r.id).toBe(a.id); expect(r.doppelt).toBe(true); expect(r.platzWarnung).toBe(""); expect(r.selbstWarnung).toBe("");
    await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "MA Zwei", von: "2099-03-07", bis: "2099-03-09" }, AKTEUR);
    const c = await unterkunftRepository.belegen(u.id, { maId: "ma3", name: "MA Drei", von: VON, bis: BIS }, AKTEUR);
    expect(c.platzWarnung).toBe("");   // 1 déjà là, 2 places : pas pleine
  });

  it("le calcul : le plus grand nombre déjà là une même nuit ; sans `bis`, l'horizon de 62 nuits", () => {
    const u = { plaetze: 2, belegungen: [{ id: "x", von: "2099-01-01", bis: "2099-01-03" }, { id: "y", von: "2099-01-03", bis: "" }] };
    expect(platzBelegung(u, { von: "2099-01-02", bis: "2099-01-04" })).toBe(2);
    expect(platzBelegung(u, { von: "2099-01-05", bis: "" })).toBe(1);
    expect(platzWarnungText(u, 2)).toBe("Haus voll: 3/2 Plätze in diesem Zeitraum");
    expect(platzWarnungText({ plaetze: 0 }, 5)).toBe("");
  });
});
