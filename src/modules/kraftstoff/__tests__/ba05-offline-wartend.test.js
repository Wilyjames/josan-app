// BA-05 · E2E Tank hors ligne : quittance vraie + demande en file visible.
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { anfrageQuittung, wartendMerken, mitWartenden, _wartendLeeren, OFFLINE_QUITTUNG, ONLINE_QUITTUNG, OFFLINE_SCHALTER, offlineWartendAn } from "../offlineWartend.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

// KS-10 : le comportement neuf est derrière read_from["kraftstoff:offline_wartet_netz"] = "ein" (STANDARD AUS).
let karte = { [OFFLINE_SCHALTER]: "ein" };
beforeEach(() => { _wartendLeeren(); karte = { [OFFLINE_SCHALTER]: "ein" }; schalterLeserSetzen(() => karte); });

describe("interrupteur kraftstoff:offline_wartet_netz (STANDARD AUS)", () => {
  it("« ein » seulement", () => {
    for (const v of [undefined, "an", "aus", "", true]) expect(offlineWartendAn({ [OFFLINE_SCHALTER]: v })).toBe(false);
    expect(offlineWartendAn({ [OFFLINE_SCHALTER]: "ein" })).toBe(true);
  });
  it("AUS (carte vide) : la quittance d'aujourd'hui, aucune demande gardée", () => {
    karte = {};
    expect(anfrageQuittung(true)).toBe(ONLINE_QUITTUNG);
    wartendMerken("ma-1", { clientRequestId: "c1" });
    expect(mitWartenden("ma-1", [])).toEqual([]);
  });
  it("AUS si la lecture de la carte tombe", () => {
    schalterLeserSetzen(() => { throw new Error("tombe"); });
    expect(anfrageQuittung(true)).toBe(ONLINE_QUITTUNG);
  });
});

describe("offlineWartend", () => {
  it("hors ligne la quittance ne dit pas « gesendet »", () => {
    expect(anfrageQuittung(true)).toBe(OFFLINE_QUITTUNG);
    expect(anfrageQuittung(true)).not.toMatch(/gesendet —/);
  });
  it("la demande en file est montrée devant celles du serveur", () => {
    wartendMerken("ma-1", { clientRequestId: "c1", schichtId: "s1" });
    const l = mitWartenden("ma-1", [{ id: "x", clientRequestId: "c0" }]);
    expect(l.map((a) => a.id)).toEqual(["wartend-c1", "x"]);
    expect(l[0].offlineWartend).toBe(true);
  });
  it("revenue du serveur (même clientRequestId) elle n'est plus doublée", () => {
    wartendMerken("ma-1", { clientRequestId: "c1" });
    expect(mitWartenden("ma-1", [{ id: "srv", clientRequestId: "c1" }]).map((a) => a.id)).toEqual(["srv"]);
    expect(mitWartenden("ma-1", []).length).toBe(0);
  });
  it("chaque abonné est prévenu (deux instances de useKraftstoff)", async () => {
    const { wartendAbonnieren, wartendVersion } = await import("../offlineWartend.js");
    let n = 0; const ab = wartendAbonnieren(() => { n++; });
    const v0 = wartendVersion(); wartendMerken("ma-1", { clientRequestId: "c9" }); ab();
    expect(n).toBe(1); expect(wartendVersion()).toBe(v0 + 1);
  });
  it("un autre MA ne la voit pas", () => {
    wartendMerken("ma-1", { clientRequestId: "c1" });
    expect(mitWartenden("ma-2", [])).toEqual([]);
  });
});

describe("câblage", () => {
  const anf = fs.readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
  const hooks = fs.readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const meine = fs.readFileSync(new URL("../components/MeineAnfragen.jsx", import.meta.url), "utf8");
  it("la quittance passe par anfrageQuittung, hors ligne ou serveur en panne", () => { expect(anf).toMatch(/anfrageQuittung\(istOffline\(\) \|\| fuelreqWartet\(\)\)/); });
  it("useKraftstoff fusionne les demandes en file", () => { expect(hooks).toMatch(/mitWartenden\(maId, /); expect(hooks).toMatch(/wartendMerken\(maId, /); expect(hooks).toMatch(/useSyncExternalStore\(wartendAbonnieren/); });
  it("la carte dit « wartet auf Netz »", () => { expect(meine).toMatch(/(?:\(a\.offlineWartend \|\| a\.belegWartet\)) && /); });
});
