// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°227a) — « Abweichung Ist/Soll » TOMBE AUSSI quand la décision passe
//  par le Cockpit (bestätigen ✓ → « ok », ablehnen → « abgelehnt ») ou la Präsenz-Kontrolle (« ok »), qui
//  écrivent state:ist par `setIst`, hors `istSetzen` (couvert par le n°140, non doublé ici).
//  Clé NEUVE `zeitbefund:ist_abweichung_ok_refus_1121`, AUS ; "an" seul allume. Retrait EN TÂCHE DE FOND,
//  après l'écriture acceptée. MONDE INVENTÉ, backend de démonstration.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N } = await import("../../modules/notifications/repository.js");
const G = await import("../../modules/zeitbefund/istAbweichungGlocke.js");

const KLE = "zeitbefund:ist_abweichung_ok_refus_1121";
const K1 = "09.11-15.11.26_0_1_0", K2 = "09.11-15.11.26_0_1_1";
const ruhig = () => new Promise((r) => { setTimeout(r, 30); });
const glocken = async () => (await N.meldungenVomTyp(["ist_abweichung"])).map((n) => n.id).sort();
const klingeln = (k) => N.sende({ an: "dispo:einsatzleiter", typ: "ist_abweichung", prioritaet: "wichtig", id: "ist-abweichung:" + k, titel: "Abweichung Ist/Soll", text: "erfunden" });
let rueck;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await N.zurueckziehenAlle(await glocken());
  await klingeln(K1); await klingeln(K2);
  rueck = vi.spyOn(N, "zurueckziehenAlle");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("NUIT 21.11 · n°227a — la décision du Cockpit / de la Präsenz-Kontrolle retire la cloche (clé AUS)", () => {
  for (const st of ["ok", "abgelehnt"])
    it(`clé « an » : décision « ${st} » acceptée → la cloche de CETTE case part, l'autre reste`, async () => {
      _readFromFuerBank({ [KLE]: "an" });
      expect((await glocken()).length).toBe(2);
      G.istEntscheidGlockeNach(Promise.resolve(true), N, K1, { st });
      await ruhig();
      expect(rueck.mock.calls.map((c) => c[0])).toEqual([["ist-abweichung:" + K1]]);
      expect(await glocken()).toEqual(["ist-abweichung:" + K2]);
    });

  it("clé « an » : une écriture REFUSÉE (false) ne retire rien ; une case encore « offen » non plus", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    G.istEntscheidGlockeNach(Promise.resolve(false), N, K1, { st: "ok" });
    G.istEntscheidGlockeNach(Promise.resolve(true), N, K2, { st: "offen" });
    G.istEntscheidGlockeNach(Promise.resolve(true), N, K2, null);
    await ruhig();
    expect(rueck).not.toHaveBeenCalled();
    expect((await glocken()).length).toBe(2);
  });

  it("le geste n'attend jamais : la promesse de l'écriture revient telle quelle, même si la porte des cloches pend ou tombe", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    rueck.mockImplementation(() => new Promise(() => {}));
    const z = Promise.resolve(true);
    expect(G.istEntscheidGlockeNach(z, N, K1, { st: "ok" })).toBe(z);
    rueck.mockImplementation(() => Promise.reject(new Error("Glocke weg")));
    await expect(G.istEntscheidGlockeNach(Promise.resolve(true), N, K1, { st: "ok" })).resolves.toBe(true);
    await ruhig();
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ${name} : AUS, la porte du retrait n'est pas appelée, les deux cloches restent`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      G.istEntscheidGlockeNach(Promise.resolve(true), N, K1, { st: "ok" });
      G.istEntscheidGlockeNach(Promise.resolve(true), N, K2, { st: "abgelehnt" });
      await ruhig();
      expect(rueck).not.toHaveBeenCalled();
      expect((await glocken()).length).toBe(2);
    });

  it("carte illisible (schalterAn lève) = AUS", async () => {
    const B = await import("../../data/backendFlag.js");
    vi.spyOn(B, "schalterAn").mockImplementation(() => { throw new Error("Karte kaputt"); });
    expect(G.istEntscheidGlockeAn()).toBe(false);
  });

  it("id pur : seule une case « ok » ou « abgelehnt » donne une cloche ; « ist-abweichung-rueckwirkend » n'est jamais visée", () => {
    expect(G.istEntscheidGlockeId(K1, { st: "ok" })).toBe("ist-abweichung:" + K1);
    expect(G.istEntscheidGlockeId(K1, { st: "abgelehnt" })).toBe("ist-abweichung:" + K1);
    expect(G.istEntscheidGlockeId(K1, { st: "offen" })).toBeNull();
    expect(G.istEntscheidGlockeId(K1, {})).toBeNull();
    expect(G.istEntscheidGlockeId("", { st: "ok" })).toBeNull();
  });

  it("les trois gestes passent par la porte, avec LEUR case et LEUR décision ; istSetzen (n°140) n'est pas doublé", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    // Correctif S029-1 (CTRL ro54, OUI M3 x64v) : la ligne setIst garde le texte épinglé par S029-2 ; sa promesse est liée à
    // istZusage en fin de ligne précédente, et c'est ELLE que reçoit la porte de la cloche (même sens qu'avant, sans enveloppe).
    const lit = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const geste = (setIstZeile, st) => new RegExp("const istZusage=[^\\n]*\\n {12}" + lit(setIstZeile) + lit(`istEntscheidGlockeNach(istZusage,notificationsRepository,id,{st:"${st}"})`));
    expect(app).toMatch(geste('setIst(p=>({...(p||{}),[id]:{...r,st:"ok"}}));', "ok"));
    expect(app).toMatch(geste('setIst(p=>({...(p||{}),[id]:{...r,st:"abgelehnt",motiv:String(a.text||"")}}));', "abgelehnt"));
    const pk = fs.readFileSync("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx", "utf8");
    expect(pk).toContain('const istZusage = setIst && setIst(neu, typeof frei === "string" ? { grund: frei } : undefined); istEntscheidGlockeNach(setIst ? istZusage : false, notificationsRepository, pk, neu[pk]);');
    expect(fs.readFileSync("src/modules/zeitbefund/repository.js", "utf8")).not.toContain("istEntscheidGlocke");
  });
});
