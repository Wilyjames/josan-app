// ============================================================
//  Nuit 21.11 · M8.personal — R9 de `verwaltung:lesefehler_nicht_planbar` (VW-17).
//
//  L'interrupteur promet : « eine gefallene Lesung schließt und nennt sich »
//  (docs/schalter/verwaltung-lesefehler-nicht-planbar.md). Le drapeau qu'il lit
//  est posé par `useVerwaltung` : `lesefehlerMelden(q.isError)`.
//
//  LE FAIT MESURÉ ICI : `q.isError` ne devient vrai que si
//  `verwaltungRepository.uebersicht()` REJETTE. Or elle lit par `sGet`, qui
//  « wirft nie » (lib/leseFehler.js) : la lecture tombée de `state:verwaltung`
//  RÉSOUT (miroir ou repli), et se dit ailleurs — dans le registre
//  `leseFehlerFuer`. Le drapeau reste donc faux, allumé ou non : la clé est
//  INERTE dans l'app réelle, et le défaut VW-17 (dossier « vide » → planbar)
//  reste entier.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("VW-17 · la lecture tombée de state:verwaltung atteint-elle le verdict ?", () => {
  it("CONSTAT : `uebersicht()` ne rejette pas quand la lecture tombe — `q.isError` reste donc faux", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const { leseFehlerFuer } = await import("../../lib/leseFehler.js");
    W.wirf(new TypeError("Failed to fetch"));
    let geworfen = null, wert = null;
    try { wert = await verwaltungRepository.uebersicht(); } catch (e) { geworfen = e; }
    W.heile();
    expect(geworfen, "sGet ne lève jamais : la requête de l'écran RÉUSSIT").toBeNull();
    expect(wert && wert.maDokumente, "…avec un dossier vide, celui du défaut VW-17").toEqual([]);
    expect(leseFehlerFuer("state:verwaltung"), "la chute est pourtant connue de la maison").toBeTruthy();
  });

  it("ATTENDU (rouge à la base) : allumée, une lecture tombée ferme le verdict — « Prüfung nicht möglich »", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const urteil = await import("../../modules/verwaltung/leseFehlerUrteil.js");
    const { maPlanbar } = await import("../../modules/verwaltung/logic.js");
    schalterLeserSetzen(() => ({ [urteil.LESEFEHLER_SCHALTER]: "ein" }));
    W.wirf(new TypeError("Failed to fetch"));
    // ce que le hook fait à chaque rendu, avec l'état de SA requête
    let isError = false;
    try { await verwaltungRepository.uebersicht(); } catch { isError = true; }
    urteil.lesefehlerMelden(isError);
    const u = maPlanbar([], [{ id: "t1", name: "Pflichtnachweis", voraussetzung: true, pflicht: true }], ["100 SI"]);
    W.heile(); schalterLeserSetzen(null); urteil.lesefehlerVergessen();
    expect(u.planbar).toBe(false);
    expect(u.gruende[0] && u.gruende[0].pruef).toBe("Prüfung nicht möglich");
  });

  it("la lecture REVENUE rouvre le verdict (rien ne reste fermé après la panne)", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const urteil = await import("../../modules/verwaltung/leseFehlerUrteil.js");
    schalterLeserSetzen(() => ({ [urteil.LESEFEHLER_SCHALTER]: "ein" }));
    W.wirf(new TypeError("Failed to fetch")); await verwaltungRepository.uebersicht(); W.heile();
    await verwaltungRepository.uebersicht();
    const zu = urteil.verwaltungLesefehlerVerdeckt();
    schalterLeserSetzen(null);
    expect(zu).toBe(false);
  });

  it("ÉTEINTE (ou « an », qui n'est pas « ein ») : la lecture tombée ne ferme rien — l'app d'aujourd'hui", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const urteil = await import("../../modules/verwaltung/leseFehlerUrteil.js");
    W.wirf(new TypeError("Failed to fetch")); await verwaltungRepository.uebersicht();
    schalterLeserSetzen(() => ({}));
    expect(urteil.verwaltungLesefehlerVerdeckt()).toBe(false);
    schalterLeserSetzen(() => ({ [urteil.LESEFEHLER_SCHALTER]: "an" }));
    expect(urteil.verwaltungLesefehlerVerdeckt(), "« an » n'allume pas cette clé : elle lit « ein »").toBe(false);
    W.heile(); schalterLeserSetzen(null);
  });
});
