// ============================================================
//  J2 · 13.12.2026 — TABLEAU C, LIGNE 350 (concept 14.2 ; Q5 : « le Ja des Aufträge MANQUE ») — clé josan:eine_skala_1213.
//  Une seule échelle : le « Ja » de Josan lit le niveau de l'échelle unique du Regler (zwilling_autonomie_einheitlich :
//  Leitung, sinon Netz 0-3 repris en 1-4, sinon départ), et dit d'où il vient.
//  ① le défaut (clé AUS) : le Netz est sur « Auto » (niveau 4) mais Josan lit l'ancienne valeur (2) — il prépare seulement ;
//  ② clé AN : la même ligne, Josan exécute après « Ja », et l'aperçu dit « aus dem Netz · Netz 2 (Auto mit Einspruch) » ;
//  ③ clé AN, la Leitung a baissé la ligne à 2 : Josan prépare seulement, « von der Leitung » ;
//  ④ clé AN, l'échelle unique pas lue (refus, clé du Leitstand éteinte) : la lecture d'hier, à l'identique ;
//  ⑤ la source : clé AUS → null sans appel ; AN → la porte du Leitstand ; un refus → null ;
//  ⑥ le brouillon de l'hôte (handeln.js) garde le contrôle d'autonomie sous la clé (AUS : liste neuve, comme hier).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { autonomieAnwenden, autonomieVon, eineSkalaZeile, VOLL_HANDELN_SCHALTER, EINE_SKALA_SCHALTER } from "../vollHandeln.js";

const porte = vi.hoisted(() => ({ autonomieEinheitlich: vi.fn() }));
vi.mock("../../../../modules/zwillingRegler/leitstand/laden.js", () => ({ leitstandPorten: () => porte }));
const { QUELLEN } = await import("../../../../modules/assistent/wissen/quellen-zwilling.js");
const { handelnBefehl } = await import("../../../../modules/assistent/handeln.js");

let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _readFromFuerBank(karte); };
const OHNE = { [VOLL_HANDELN_SCHALTER]: "an" };
const MIT = { ...OHNE, [EINE_SKALA_SCHALTER]: "an" };
beforeEach(() => { setzen({ ...OHNE }); porte.autonomieEinheitlich.mockReset(); });

const ZEILE = "8636d4653c";   // « Erinnern / Nachricht senden »
const welt = (wissen) => ({ wissen: { zwillingAutonomie: { zeilen: [{ id: ZEILE, stufe: 2, grenze: 4 }] }, ...wissen } });
const NETZ_AUTO = { zwillingEineSkala: { zeilen: [{ id: ZEILE, netz: 2, stufe: 4, quelle: "netz" }] } };
const erinnern = () => ({ titel: "erinnern", fehlt: [], auftrag: { id: "erinnern", titel: "Erinnern", stufe: "ausfuehren",
  schritte: [{ porte: "sende", args: { an: "Max Muster" }, text: "Die Erinnerung senden" }], vorschau: ["Die Erinnerung senden"] } });

describe("Tableau C l. 350 · le « Ja » de Josan sur l'échelle unique", () => {
  it("① clé AUS : le Netz dit « Auto » (4), Josan lit 2 et prépare seulement — le défaut", () => {
    const b = autonomieAnwenden(erinnern(), { welt: welt(NETZ_AUTO) });
    expect(b.auftrag.id).toBe("erinnern:vorbereitet");
    expect(b.autonomie).toMatchObject({ stufe: 2, erlaubt: false });
    expect(b.autonomie.quelle).toBeUndefined();
  });
  it("② clé AN : la même ligne, l'Auftrag part après « Ja » ; l'aperçu dit d'où vient le niveau", () => {
    setzen({ ...MIT });
    const b = autonomieAnwenden(erinnern(), { welt: welt(NETZ_AUTO) });
    expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["sende"]);
    expect(b.autonomie).toMatchObject({ stufe: 4, erlaubt: true, gelesen: true, quelle: "netz", netz: 2, grenze: 4 });
    expect(b.entwurf.zeilen).toContainEqual(["Selbstständigkeit", "Stufe 4 · Selbst in Grenzen (aus dem Netz · Netz 2 (Auto mit Einspruch))"]);
    expect(b.wartetAufJa).toBe(true);   // jamais sans « Ja »
    expect(b.pruefungen.find((p) => p.art === "autonomie").text).toBe("Selbstständigkeit: Stufe 4 · Selbst in Grenzen (aus dem Netz · Netz 2 (Auto mit Einspruch)) — genug für diesen Auftrag (er braucht Stufe 3); Josan führt ihn nach deinem Ja aus.");
  });
  it("③ clé AN, la Leitung a fixé 2 : Josan prépare seulement, et le dit", () => {
    setzen({ ...MIT });
    const w = welt({ zwillingEineSkala: { zeilen: [{ id: ZEILE, netz: 3, stufe: 2, quelle: "leitung" }] } });
    const b = autonomieAnwenden(erinnern(), { welt: w });
    expect(b.auftrag.id).toBe("erinnern:vorbereitet");
    expect(b.pruefungen[0].text).toMatch(/Stufe 2 · Vorschlagen \(von der Leitung · Netz 3 \(Auto\)\)/);
  });
  it("④ clé AN, échelle unique pas lue ou ligne illisible : la lecture d'hier, à l'identique", () => {
    setzen({ ...MIT });
    const hier = (() => { setzen({ ...OHNE }); const x = autonomieAnwenden(erinnern(), { welt: welt() }); setzen({ ...MIT }); return x; })();
    expect(autonomieAnwenden(erinnern(), { welt: welt() })).toEqual(hier);
    expect(autonomieAnwenden(erinnern(), { welt: welt({ zwillingEineSkala: null }) })).toEqual(hier);
    expect(eineSkalaZeile(ZEILE, welt({ zwillingEineSkala: { zeilen: [{ id: ZEILE, stufe: "x" }] } }))).toBe(null);
    expect(autonomieVon("monat-pruefen", welt(NETZ_AUTO)).stufe).toBe(1);   // une autre ligne : rien d'emprunté
  });
  it("⑤ la source : AUS → null sans appel ; AN → la porte du Leitstand ; refus → null", async () => {
    expect(await QUELLEN.zwillingEineSkala({ drole: "chefin" })).toBe(null);
    expect(porte.autonomieEinheitlich).not.toHaveBeenCalled();
    setzen({ ...MIT });
    porte.autonomieEinheitlich.mockResolvedValueOnce(NETZ_AUTO.zwillingEineSkala);
    expect(await QUELLEN.zwillingEineSkala({ drole: "chefin" })).toEqual(NETZ_AUTO.zwillingEineSkala);
    porte.autonomieEinheitlich.mockResolvedValueOnce({ fehler: true, code: "55000" });
    expect(await QUELLEN.zwillingEineSkala({ drole: "chefin" })).toBe(null);
  });
  it("⑥ le brouillon de l'hôte garde le contrôle « Selbstständigkeit » (AUS : il le perdait)", async () => {
    const opt = { tueren: { empfaengerFuer: async () => "ma:m2" }, karte: { "josan.handeln": "ein" } };
    const stufe3 = { wissen: { zwillingAutonomie: { zeilen: [{ id: ZEILE, stufe: 3, grenze: 4 }] } } };   // clé AUS : permis par l'ancienne lecture
    const vorher = await handelnBefehl(autonomieAnwenden(erinnern(), { welt: stufe3 }), opt);
    expect(vorher.pruefungen.map((p) => p.art)).toEqual(["empfaenger"]);
    setzen({ ...MIT });
    const nachher = await handelnBefehl(autonomieAnwenden(erinnern(), { welt: welt(NETZ_AUTO) }), { ...opt, karte: { ...opt.karte, [EINE_SKALA_SCHALTER]: "an" } });
    expect(nachher.pruefungen.map((p) => p.art)).toEqual(["autonomie", "empfaenger"]);
    expect(nachher.pruefungen[0].text).toMatch(/aus dem Netz · Netz 2/);
  });
});
