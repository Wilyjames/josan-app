// AUDIT-KOSTEN K05 — par les portes réelles : une sortie de mars garde son prix quand le
// prix de l'article change ensuite (inventarSpeichern ou inventarFeld). Une sortie écrite
// APRÈS la hausse prend le nouveau prix. Un article sans prix qui en reçoit un complète
// l'historique (rien n'était figé).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { materialRepository as M, MATERIAL_KEY } from "../../modules/material/repository.js";
import { kostenAusMaterial } from "../../modules/statistik/sammler.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const kosten = async () => kostenAusMaterial(await sGet(MATERIAL_KEY, {})).filter((k) => k.quelle === "material_ausgabe")
  .reduce((s, k) => s + k.betrag, 0);
const artikel = (preis) => M.inventarSpeichern({ rolle: "material", name: "K05-Kegel", kategorie: "sonstiges", bestand: 50, mindest: 0, preis });
const aus = (a, menge) => M.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "K05-BAU", menge, wer: "banc-k05", empfaenger: "K05-MA" });

describe("K05 prix figé au changement de prix", () => {
  it("inventarSpeichern 10 → 15 : la sortie d'avant reste à 100 €, celle d'après coûte 15 €/pièce", async () => {
    const a = await artikel(10);
    await aus(a, 10);
    expect(await kosten()).toBe(100);
    await M.inventarSpeichern({ ...a, rolle: "material", preis: 15 });
    expect(await kosten(), "ROUGE : la hausse réécrit le passé").toBe(100);
    await aus(a, 2);
    expect(await kosten()).toBe(130);
    await M.inventarSpeichern({ ...a, rolle: "material", preis: 20 });
    expect(await kosten(), "deux hausses : chaque sortie garde le sien").toBe(130);
  });
  it("inventarFeld (édition rapide de la table) fige aussi", async () => {
    const a = await artikel(10);
    await aus(a, 10);
    await M.inventarFeld(a.id, "preis", 15);
    expect(await kosten()).toBe(100);
  });
  it("retour « defekt » avant la hausse : sa perte garde l'ancien prix", async () => {
    const a = await artikel(10);
    await aus(a, 3);
    await M.bewegungBuchen({ artikelId: a.id, typ: "rueckgabe", baustelle: "K05-BAU", menge: 1, zustand: "defekt", wer: "banc-k05", empfaenger: "K05-MA" });
    await M.inventarFeld(a.id, "preis", 15);
    const defekt = kostenAusMaterial(await sGet(MATERIAL_KEY, {})).filter((k) => k.quelle === "material_defekt");
    expect(defekt.map((k) => k.betrag)).toEqual([10]);
  });
  it("premier prix d'un article qui n'en avait pas : l'historique se complète (rien de figé à 0)", async () => {
    const a = await artikel(0);
    await aus(a, 4);
    await M.inventarFeld(a.id, "preis", 5);
    expect(await kosten()).toBe(20);
  });
});
