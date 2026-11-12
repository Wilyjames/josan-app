// ============================================================
//  11.11.2026 · train 33 — VERDICT A (bus …2zfy) : §17.22 ET P034-02 ENSEMBLE.
//  Une demi-pièce NEUVE est refusée (stueckGanzFehler, toute la famille
//  « Stück »). Le reste EXACT d'une ANCIENNE demi-pièce (écrite avant la
//  règle) se rend / se transfère encore, en une fois — sinon l'ancien stock
//  resterait dehors pour toujours. Les deux cas côte à côte, aux trois portes
//  de retour, et le juge pur de l'écran avec la même réponse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { rueckgabeFehler, stueckRestFehler } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const PHRASE = "Stückzahl muss eine ganze Zahl sein";
const BAU = "HALB-Nord", BAU2 = "HALB-Süd", MA = "Bertil Probe";
// « Stck » : une écriture que le juge étroit de P034-02 ne connaissait pas.
const art = { id: "halb-art", name: "HALB Handlampe", kategorie: "signalmittel", einheit: "Stck", bestand: 20, mindest: 0, preis: 10, qrAnzahl: 0 };
const alt = (baustelle, id) => ({ id, artikelId: art.id, typ: "ausgabe", baustelle, menge: 2.5, ts: "2026-11-01T08:00:00.000Z",
  wer: "Lager", empfaenger: MA, empfaengerId: "p-bertil" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
  MEM[MATERIAL_KEY] = { inventar: [{ ...art }], bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
const S = () => MEM[MATERIAL_KEY];
const rueck = (menge, baustelle = BAU) => materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", baustelle, menge, wer: "Lager" });
const transfer = (menge) => materialRepository.transferBuchen({ artikelId: art.id, vonBaustelle: BAU2, nachBaustelle: BAU, menge,
  wer: "Lager", grund: "Bedarf", empfaenger: MA, empfaengerId: "p-bertil", zustand: "einsatzbereit", gueltigeBaustellen: [BAU, BAU2] });

describe("demi-pièce : NEUVE refusée, reste ANCIEN rendable — côte à côte", () => {
  it("juge pur : même nombre, deux réponses selon le reste", () => {
    expect(stueckRestFehler(art, 2.5, 4)).toBe(PHRASE);   // neuve : 2,5 d'un dehors de 4
    expect(stueckRestFehler(art, 2.5, 2.5)).toBe("");     // ancienne : le reste exact
    expect(stueckRestFehler(art, 1.5, 2.5)).toBe(PHRASE); // une part du reste ancien : neuve
    expect(stueckRestFehler(art, 0.5, 0)).toBe(PHRASE);   // rien dehors : pas de reste
    expect(stueckRestFehler({ ...art, einheit: "Meter" }, 1.5, 4)).toBe("");
  });

  it("une SORTIE de demi-pièce est toujours refusée — même égale au reste", async () => {
    await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: BAU, menge: 2.5,
      wer: "Lager", empfaenger: MA, empfaengerId: "p-bertil" })).rejects.toThrow(PHRASE);
    expect(S().bewegungen).toHaveLength(0);
  });

  it("comptoir (Rückgabe) : 1,5 de l'ancien reste refusé, 2,5 rentre ; l'écran dit pareil", async () => {
    S().bewegungen.push(alt(BAU, "halb-alt-1"));
    expect(rueckgabeFehler({ artikel: art, baustelle: BAU, menge: 1.5 }, S().bewegungen, S().rueckgaben)).toBe(PHRASE);
    expect(rueckgabeFehler({ artikel: art, baustelle: BAU, menge: 2.5 }, S().bewegungen, S().rueckgaben)).toBeNull();
    await expect(rueck(1.5)).rejects.toThrow(PHRASE);
    await rueck(2.5);
    expect(S().bewegungen.filter((b) => b.typ === "rueckgabe").map((b) => b.menge)).toEqual([2.5]);
  });

  it("comptoir (Rückgabe) : 0,5 d'une sortie ENTIÈRE reste refusé", async () => {
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: MA, empfaengerId: "p-bertil" });
    await expect(rueck(0.5)).rejects.toThrow(PHRASE);
  });

  it("Transfer : 0,5 de l'ancien reste refusé, 2,5 part tel quel", async () => {
    S().bewegungen.push(alt(BAU2, "halb-alt-2"));
    await expect(transfer(0.5)).rejects.toThrow(PHRASE);
    await transfer(2.5);
  });

  it("Rückgabe du Mitarbeiter : 0,5 refusé, le reste 2,5 se dépose", async () => {
    S().bewegungen.push(alt(BAU, "halb-alt-3"));
    const dep = (menge, fotoId) => materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BAU, menge,
      maId: "p-bertil", maName: MA, fotoId });
    await expect(dep(0.5, "f1")).rejects.toThrow(PHRASE);
    expect(S().rueckgaben).toHaveLength(0);
    const r = await dep(2.5, "f2");
    expect(r.menge).toBe(2.5);
  });
});
