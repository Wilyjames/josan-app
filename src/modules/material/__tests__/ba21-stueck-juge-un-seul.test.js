// ============================================================
//  37 (13.11.2026) · M1.ba-21 — UN SEUL JUGE DE LA PIÈCE (bus …tid4, verdict A …2zfy).
//  Mesuré sur la prod ee18deeb2c : les cinq portes (stueckGanzFehler) et la
//  correction de stock (mengeGanzFehler) se contredisent sur 7 unités sur 11.
//  Une demi-paire sort par l'Ausgabe ; une demi-« Stck » entre par la correction de stock.
//  Sous read_from["material:stueck_familien"] = "an" : un seul juge (la table des
//  familles + Paar + Set/Satz). AUS = la prod à l'identique. Rouge sans le
//  correctif (② ③ ④ ⑤ ⑥ ⑦), vert avec. DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { mengeGanzFehler, stueckGanzFehler, stueckRestFehler } from "../logic.js";
import * as MN from "../materialName.js";
import { verbrauchFehler } from "../bewegung.js";

const BAU = "ST-Baustelle Nord";
const BAU2 = "ST-Baustelle Süd";
const MA = "Probe Mitarbeiter";
const handschuh = { id: "st-handschuh", name: "ST Handschuhe", kategorie: "psa", einheit: "Paar", bestand: 20, mindest: 1, preis: 3, qrAnzahl: 0 };
const kabel = { id: "st-kabel", name: "ST Erdungskabel", kategorie: "werkzeug", einheit: "Meter", bestand: 100, mindest: 1, preis: 2, qrAnzahl: 0 };
const EINHEITEN = ["Stück", "Stk", "Stck", "pcs", "Stücke", "Paar", "Satz", "Set", "Meter", "kg"];
const HALB = "Stückzahl muss eine ganze Zahl sein";

const an = (wert) => MN.stueckFamilienSchalterSetzen(() => wert);
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = { inventar: [handschuh, kabel], bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
afterEach(() => an(false));
const S = () => MEM[MATERIAL_KEY];
const ausgabe = (artikelId, menge) => materialRepository.bewegungBuchen({ artikelId, typ: "ausgabe", baustelle: BAU, menge,
  wer: "Einsatzleitung", empfaenger: MA, empfaengerId: "probe-ma", gueltigeBaustellen: [BAU, BAU2] });

describe("ba-21 · un seul juge de la pièce", () => {
  it("① AUS = la prod d'aujourd'hui, mot pour mot (les deux juges, tels qu'ils sont sur ee18deeb2c)", () => {
    an(false);
    const portes = Object.fromEntries(EINHEITEN.map((e) => [e, stueckGanzFehler({ einheit: e }, 1.5)]));
    const stock = Object.fromEntries(EINHEITEN.map((e) => [e, mengeGanzFehler(e, 1.5)]));
    expect(portes).toEqual({ "Stück": HALB, Stk: HALB, Stck: HALB, pcs: HALB, "Stücke": HALB, Paar: "", Satz: "", Set: "", Meter: "", kg: "" });
    expect(stock).toEqual({ "Stück": HALB, Stk: HALB, Stck: null, pcs: null, "Stücke": null, Paar: HALB, Satz: HALB, Set: HALB, Meter: null, kg: null });
  });

  it("② AN : les cinq portes comptent aussi Paar, Satz et Set entiers ; Meter et kg gardent leurs décimales", () => {
    an(true);
    for (const e of ["Stück", "Stck", "pcs", "Paar", "Satz", "Set"]) expect(stueckGanzFehler({ einheit: e }, 1.5), e).toBe(HALB);
    for (const e of ["Meter", "kg"]) expect(stueckGanzFehler({ einheit: e }, 1.5), e).toBe("");
    for (const e of ["Paar", "Set"]) expect(stueckGanzFehler({ einheit: e }, 2), e).toBe("");
  });

  it("③ AN : la correction de stock lit la table des familles (Stck, pcs, Stücke) ; l'article sans unité reste non jugé (n394 ③)", () => {
    an(true);
    for (const e of ["Stck", "pcs", "Stücke", "Stück", "Paar", "Satz", "Set"]) expect(mengeGanzFehler(e, "5,5"), e).toBe(HALB);
    for (const e of ["Meter", "kg", "", null]) expect(mengeGanzFehler(e, "5,5"), String(e)).toBeNull();
    expect(mengeGanzFehler("Paar", 5)).toBeNull();
  });

  it("④ AN : les deux juges disent la même chose, unité par unité", () => {
    an(true);
    for (const e of EINHEITEN) expect(!!mengeGanzFehler(e, 1.5), e).toBe(!!stueckGanzFehler({ einheit: e }, 1.5));
  });

  it("⑤ AN : le reste exact d'une ancienne demi-paire se rend tel quel ; toute autre demi-paire est refusée (verdict …2zfy)", () => {
    an(true);
    expect(stueckRestFehler({ einheit: "Paar" }, 1.5, 1.5)).toBe("");
    expect(stueckRestFehler({ einheit: "Paar" }, 0.5, 1.5)).toBe(HALB);
  });

  it("⑥ AN : la vraie porte refuse 1,5 Paar et n'écrit rien ; 5,5 Meter passent (témoin)", async () => {
    an(true);
    await expect(ausgabe(handschuh.id, "1,5")).rejects.toThrow(/ganze Zahl/);
    expect(S().bewegungen).toHaveLength(0);
    await ausgabe(kabel.id, "5,5");
    await ausgabe(handschuh.id, 2);
    expect(S().bewegungen.map((b) => b.menge)).toEqual([5.5, 2]);
  });

  it("⑥ bis AUS : la même porte laisse passer 1,5 Paar, comme la prod", async () => {
    an(false);
    await ausgabe(handschuh.id, "1,5");
    expect(S().bewegungen.map((b) => b.menge)).toEqual([1.5]);
  });

  it("⑦ AN : la cinquième porte (Verbrauch) juge l'unité de SA ligne", () => {
    an(true);
    const f = verbrauchFehler({ artikelId: handschuh.id, name: handschuh.name, menge: 1.5, einheit: "Paar", schicht: { id: "s1", baustelle: BAU, datum: "2026-11-13" }, akteur: "Einsatzleitung" });
    expect(String(f || "")).toMatch(/ganze Zahl/);
  });
});

describe("ba-21 · l'interrupteur est câblé, et tout défaut vaut ÉTEINT", () => {
  it("stueckJuge.js enregistre la lecture de read_from[\"material:stueck_familien\"]", async () => {
    vi.resetModules();
    vi.doMock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => k === "material:stueck_familien" }));
    const MN2 = await import("../materialName.js");
    await import("../stueckJuge.js");
    expect(MN2.stueckFamilienAn()).toBe(true);
    vi.doUnmock("../../../data/backendFlag.js");
    vi.resetModules();
  });
  it("une lecture qui jette vaut ÉTEINT", () => {
    MN.stueckFamilienSchalterSetzen(() => { throw new Error("x"); });
    expect(MN.stueckFamilienAn()).toBe(false);
    MN.stueckFamilienSchalterSetzen("pas une fonction");
    expect(MN.stueckFamilienAn()).toBe(false);
  });
});
