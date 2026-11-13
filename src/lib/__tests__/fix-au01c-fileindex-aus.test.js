// ============================================================
//  FAUTE-ARBEITSUNFALL-01c — banc jumeau AUS (13.11.2026, M2.s-lib37) : le VRAI backendFlag, aucune carte
//  read_from chargée (= la prod, où la clé arbeitsunfall:unfall_ohne_fileindex n'existe pas) : saveFile
//  indexe un id « unfall-… » exactement comme avant la correction. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../storage.js";
import { saveFile, dateiIndexieren } from "../files.js";
import { FILEINDEX_KEY } from "../fileindex.js";
import { schalterAn } from "../../data/backendFlag.js";

const ID = "unfall-11111111-2222-4333-8444-555555555555";
const blob = (n) => ({ name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4" + n });
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("01c · AUS = la prod", () => {
  it("l'interrupteur est éteint sans carte", () => {
    expect(schalterAn("arbeitsunfall:unfall_ohne_fileindex")).toBe(false);
  });
  it("saveFile(unfall-…) : binaire ET ligne d'index, comme avant", async () => {
    expect(await saveFile(ID, { ...blob("u") })).toBe(ID);
    expect(MEM["file:" + ID]).toBeTruthy();
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([ID]);
  });
  it("dateiIndexieren(unfall-…) rend l'index (pas false)", async () => {
    expect(await dateiIndexieren(ID)).toEqual([ID]);
  });
});
