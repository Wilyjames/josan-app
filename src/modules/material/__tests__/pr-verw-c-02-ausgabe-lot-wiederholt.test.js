// ============================================================
//  11.11.2026 · PR-verw-c-02 (bus …p-verw-c…ap23) — AUSGABE PAR LOT RENVOYÉE
//  = 2 MOUVEMENTS POUR 1 GESTE. Leitkegel 2 + Absperrgitter 3 ; la ligne 2
//  est refusée (un autre poste a pris le stock) ; le MA corrige à 1 et
//  renvoie 30 s après → Leitkegel sorti deux fois.
//  LE CORRECTIF (en deux moitiés) :
//   ① la feuille garde UNE clef par envoi jusqu'au succès (`ruf`, wagon 1,
//     M1C-01) et chaque ligne part avec `${ruf}:${artikelId}` : la porte
//     `bewegungBuchen` rend la sortie déjà posée ;
//   ② l'écran retire de la feuille les lignes déjà écrites (`e.gebucht`) :
//     le MA ne voit plus que le reste à sortir.
//  Le dépôt n'a pas jsdom : ② se prouve sur la SOURCE de la feuille.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { baustellenAusgabeBuchen, ohneGebuchteZeilen } from "../baustellenQr.js";

const K = "kegel", G = "gitter", BAU = "Bahnhof Nord";
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [
    { id: K, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 12.5 },
    { id: G, name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 3, mindest: 0, preis: 40 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
afterEach(() => { vi.useRealTimers(); });
const aus = (id) => MEM[MATERIAL_KEY].bewegungen.filter((b) => b.artikelId === id && b.typ === "ausgabe" && !b.storniert);

describe("PR-verw-c-02 · ① la clef de la feuille rend la ligne déjà écrite", () => {
  it("ligne 2 refusée, corrigée, renvoyée avec la MÊME clef : Leitkegel n'est sorti qu'une fois", async () => {
    const inventarOffen = MEM[MATERIAL_KEY].inventar.map((a) => ({ ...a }));
    await materialRepository.bewegungBuchen({ artikelId: G, typ: "ausgabe", baustelle: "Brücke Süd", menge: 2, wer: "Lagerist B", empfaenger: "Kollege B" });
    vi.setSystemTime(new Date("2026-11-11T08:01:00Z"));
    const lot = (gitter) => baustellenAusgabeBuchen({ buchen: (a) => materialRepository.bewegungBuchen(a), inventar: inventarOffen, ruf: "bsaus-1",
      zeilen: [{ artikelId: K, menge: 2 }, { artikelId: G, menge: gitter }], baustelle: BAU, wer: "Kollege A", empfaenger: "Kollege A" });
    let erster = null; try { await lot(3); } catch (e) { erster = e; }
    expect((erster && erster.gebucht || []).length).toBe(1);
    vi.setSystemTime(new Date("2026-11-11T08:01:30Z"));
    await lot(1);
    const kegel = aus(K);
    expect({ mouvements: kegel.length, dehors: kegel.reduce((s, b) => s + Number(b.menge), 0) }).toEqual({ mouvements: 1, dehors: 2 });
    expect(aus(G).filter((b) => b.baustelle === BAU).map((b) => Number(b.menge))).toEqual([1]);
  });
});

describe("PR-verw-c-02 · ② la feuille retire les lignes déjà écrites", () => {
  it("ohneGebuchteZeilen ôte de `mengen` les articles de `e.gebucht`", () => {
    expect(ohneGebuchteZeilen({ [K]: "2", [G]: "3" }, [{ artikelId: K, menge: 2 }])).toEqual({ [G]: "3" });
    expect(ohneGebuchteZeilen({ [K]: "2" }, null)).toEqual({ [K]: "2" });
  });
  it("le catch de la feuille l'appelle", () => {
    const src = readFileSync(new URL("../components/BaustellenQr.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/setMengen\(\(m\) => ohneGebuchteZeilen\(m, e && e\.gebucht\)\)/);
  });
});
