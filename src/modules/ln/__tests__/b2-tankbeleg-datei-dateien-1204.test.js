// ============================================================
//  M10-B2 (04.12) · CIRCUIT TANKBELEGE — LA PIÈCE RETIRÉE QUITTE AUSSI
//  `dateien[]` ET `teile[].dateien`.
//
//  `belegEinreichen` (kraftstoff/repository.js) pose TOUJOURS `dateien`
//  (dateiId compris) ; sous mehrere-belege, chaque Teil porte aussi ses
//  `dateien`. `tankbelegDateiLoeschen` ne vidait que `dateiId` : la pièce
//  « retirée » restait listée au Leitstand (`dateien.length ? dateien :
//  [dateiId]`), exigée ouverte avant de décider, et partait chez Lexware
//  (`kraftstoff_lexoffice_dateien` = dateien ∪ dateiId). Le retour
//  (`tankbelegDateiWiederherstellen`) la raccroche aux mêmes listes.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { lnManagementRepository as R } from "../managementRepository.js";

const beleg = async () => (await sGet("state:fuelreq", {})).belege.find((b) => b.id === "tb-1");
const leitstandDateien = (b) => (b.dateien && b.dateien.length ? b.dateien : [b.dateiId].filter(Boolean));   // LeitstandBelege.jsx
const lexofficeDateien = (b) => [...new Set([...(b.dateien || []), b.dateiId].filter(Boolean))];          // kraftstoff_lexoffice_dateien (005100)

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "LNB Test", drole: "lnb" }); });
afterEach(() => setVerlaufAkteur(null));

describe("B2 · Tankbeleg · retrait de la pièce", () => {
  it("Beleg à une pièce (forme de belegEinreichen) : plus rien à lister ni à envoyer ; le retour la rend partout", async () => {
    await sSet("state:fuelreq", { belege: [{ id: "tb-1", betrag: 42, dateiId: "f1", dateien: ["f1"], dateiName: "beleg.jpg", status: "eingereicht" }] });
    await R.tankbelegDateiLoeschen({ belegId: "tb-1", dateiId: "f1", akteur: "LNB Test", grund: "falsche Datei" });
    let b = await beleg();
    expect(b.dateiPapierkorb.fileId).toBe("f1");
    expect(leitstandDateien(b)).toEqual([]);
    expect(lexofficeDateien(b)).toEqual([]);
    await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" });
    b = await beleg();
    expect(b.dateiId).toBe("f1");
    expect(leitstandDateien(b)).toEqual(["f1"]);
    expect(lexofficeDateien(b)).toEqual(["f1"]);
  });

  it("Beleg à deux pièces et deux Teile : seule f1 sort (Beleg et son Teil), f2 reste ; le retour remet f1 dans son Teil", async () => {
    await sSet("state:fuelreq", { belege: [{ id: "tb-1", betrag: 80, dateiId: "f1", dateien: ["f1", "f2"],
      teile: [{ id: "t1", dateien: ["f1"] }, { id: "t2", dateien: ["f2"] }], status: "eingereicht" }] });
    await R.tankbelegDateiLoeschen({ belegId: "tb-1", dateiId: "f1", akteur: "LNB Test", grund: "falsche Datei" });
    let b = await beleg();
    expect(leitstandDateien(b)).toEqual(["f2"]);
    expect(lexofficeDateien(b)).toEqual(["f2"]);
    expect(b.teile.map((t) => t.dateien)).toEqual([[], ["f2"]]);
    await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" });
    b = await beleg();
    expect(b.dateien).toEqual(["f1", "f2"]);
    expect(b.teile.map((t) => t.dateien)).toEqual([["f1"], ["f2"]]);
  });

  it("témoin · Beleg ancien sans `dateien` : inchangé (dateiId null, Papierkorb, retour)", async () => {
    await sSet("state:fuelreq", { belege: [{ id: "tb-1", betrag: 42, dateiId: "f1", status: "eingereicht" }] });
    await R.tankbelegDateiLoeschen({ belegId: "tb-1", dateiId: "f1", akteur: "LNB Test", grund: "x" });
    let b = await beleg();
    expect(b.dateiId).toBe(null); expect(b.dateiGeloescht).toBe(true); expect("dateien" in b).toBe(false);
    await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" });
    b = await beleg();
    expect(b.dateiId).toBe("f1"); expect("dateien" in b).toBe(false);
  });
});
