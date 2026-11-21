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

let W, P;
beforeEach(async () => {
  W = welt(); P = platte(); await ladeStorage(W, P);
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

  it("ATTENDU (rouge à la base) : allumée, une lecture tombée SANS miroir ferme le verdict — « Prüfung nicht möglich »", async () => {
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

  it("RÈGLE DE M6 — tombée, mais servie depuis le MIROIR (dernier état connu) : rien ne ferme, on juge sur le miroir", async () => {
    const { verwaltungRepository, VERWALTUNG_KEY } = await import("../../modules/verwaltung/repository.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const urteil = await import("../../modules/verwaltung/leseFehlerUrteil.js");
    const { maPlanbar } = await import("../../modules/verwaltung/logic.js");
    const { leseFehlerFuer } = await import("../../lib/leseFehler.js");
    schalterLeserSetzen(() => ({ [urteil.LESEFEHLER_SCHALTER]: "ein" }));
    const typ = { id: "t1", name: "Pflichtnachweis", voraussetzung: true, pflicht: true };
    const abgelaufen = { id: "d1", mitarbeiterId: "m01", typId: "t1", ablaufAm: "2020-01-01", createdAt: "2019-01-01T00:00:00.000Z", deletedAt: null };
    W.legeAn(VERWALTUNG_KEY, { dokumentTypen: [typ], maDokumente: [abgelaufen] });
    await verwaltungRepository.uebersicht();                        // lecture saine : le miroir se remplit
    W.wirf(new TypeError("Failed to fetch"));
    const vw = await verwaltungRepository.uebersicht();             // tombée, servie depuis le miroir
    W.heile();
    expect(leseFehlerFuer("state:verwaltung"), "la chute est connue").toBeTruthy();
    expect(vw.maDokumente.map((d) => d.id), "le dernier état connu est servi").toEqual(["d1"]);
    expect(urteil.lesungOhneSpiegel()).toBe(false);
    expect(urteil.verwaltungLesefehlerVerdeckt(), "le miroir ne ferme pas").toBe(false);
    const u = maPlanbar(vw.maDokumente, vw.dokumentTypen, ["100 SI"], new Date("2026-11-21T08:00:00.000Z"));
    schalterLeserSetzen(null); urteil.lesefehlerVergessen();
    expect(u.gruende.some((g) => g.lesefehler), "aucun « Prüfung nicht möglich » de lecture").toBe(false);
    expect(u.planbar, "le jugement est celui du miroir : la pièce périmée bloque comme d'habitude").toBe(false);
  });

  it("tombée SANS miroir : le drapeau le dit, et seulement dans ce cas", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const urteil = await import("../../modules/verwaltung/leseFehlerUrteil.js");
    W.wirf(new TypeError("Failed to fetch")); await verwaltungRepository.uebersicht(); W.heile();
    expect(urteil.lesungOhneSpiegel()).toBe(true);
    await verwaltungRepository.uebersicht();
    expect(urteil.lesungOhneSpiegel(), "une lecture réussie l'efface").toBe(false);
    urteil.lesefehlerVergessen();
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
