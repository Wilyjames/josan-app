// ============================================================
//  NUIT 21.11.2026 (M8.material, n°140) — LA CLOCHE « Abweichung Ist/Soll » TOMBE QUAND L'IST EST VALIDÉ.
//  OUI de M3 POUR CODER (yh6f, DECISIONS-36 B). Constat : whb7 / k08v.
//
//  Une Ist-Zeit écrite « offen » (Sakra, Einsatzleitung sans Freigabe ; ou le Mitarbeiter hors tolérance,
//  MaPlan) fait sonner dispo:einsatzleiter : cloche `ist-abweichung:<case>`, wichtig. Personne ne la
//  retirait : l'Ist validé (« ok »), effacé ou repris, la cloche restait non lue chez CHAQUE Einsatzleiter.
//
//  Sous la clé NEUVE `zeitbefund:ist_abweichung_glocke_1121` ("an" seul allume) : dès qu'une écriture du
//  bureau laisse la case hors de « offen » (validée, ou effacée), la cloche de CETTE case est retirée — en
//  TÂCHE DE FOND (règle du train n°1). Clé éteinte : aujourd'hui, octet pour octet, la porte du retrait
//  n'est pas appelée. Aucune écriture de Zeitbefund ni d'Ist ne change, aucun calcul.
//  MONDE INVENTÉ, backend de démonstration ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N } = await import("../../modules/notifications/repository.js");
const { zeitbefundRepository: Z } = await import("../../modules/zeitbefund/repository.js");

const KLE = "zeitbefund:ist_abweichung_glocke_1121";
const FALL = { sid: "S-IA", tag: "2026-11-10", person: { name: "Testperson Fiktiv" }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 } };
const ANDERE = { sid: "S-IA2", tag: "2026-11-10", person: { name: "Testperson Zwei" }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 1 } };
const SAKRA = { akteur: "Sakra (erfunden)", rolle: "chefin", kanal: "sakra" };
const LEITUNG = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" };
const ruhig = () => new Promise((r) => { setTimeout(r, 30); });
const glocken = async () => (await N.meldungenVomTyp(["ist_abweichung"])).map((n) => n.id).sort();
const offen = (f = FALL) => Z.istSetzen({ ...f, ...SAKRA, von: "06:00", bis: "15:30", abgleich: "offen" });
const validieren = (f = FALL) => Z.istSetzen({ ...f, ...LEITUNG, von: "06:00", bis: "15:30", abgleich: "ok" });
let rueck;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Büro (erfunden)", drole: "chefin" });
  setSchreibRechteAktuell(null);
  await N.zurueckziehenAlle(await glocken());
  rueck = vi.spyOn(N, "zurueckziehenAlle");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("NUIT 21.11 · n°140 — « Abweichung Ist/Soll » tombe quand l'Ist est validé", () => {
  it("clé AN : un Ist « offen » sonne ; l'Einsatzleitung le valide → la cloche de CETTE case est retirée, celle de l'autre case reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await offen(); await offen(ANDERE);
    const [g1, g2] = await glocken();
    expect([g1, g2].every((g) => g.startsWith("ist-abweichung:")), "deux cloches, une par case").toBe(true);
    rueck.mockClear();
    const r = await validieren();
    expect(r.ist && r.ist.st, "l'Ist est validé").toBe("ok");
    await ruhig();
    const gerufen = rueck.mock.calls.map((c) => c[0]);
    expect(gerufen, "un seul retrait, pour la case validée").toHaveLength(1);
    expect(gerufen[0]).toHaveLength(1);
    const rest = await glocken();
    expect(rest, "la cloche de l'autre case reste").toHaveLength(1);
    expect(rest[0]).not.toBe(gerufen[0][0]);
    expect([g1, g2]).toContain(gerufen[0][0]);
  });

  it("clé AN : le même Ist validé reposé (« schon ») retire aussi la cloche restée d'avant", async () => {
    await offen();
    await validieren();
    await ruhig();
    expect(await glocken(), "clé éteinte : la cloche est restée").toHaveLength(1);
    _readFromFuerBank({ [KLE]: "an" });
    const r = await validieren();
    expect(r.schon).toBe(true);
    await ruhig();
    expect(await glocken()).toEqual([]);
  });

  it("clé AN : l'Ist effacé par le bureau retire la cloche ; un Ist réécrit « offen » n'appelle rien", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await offen();
    rueck.mockClear();
    await Z.istSetzen({ ...FALL, ...SAKRA, von: "06:15", bis: "15:30", abgleich: "offen" });
    await ruhig();
    expect(rueck, "toujours « offen » : aucun retrait").not.toHaveBeenCalled();
    expect(await glocken()).toHaveLength(1);
    await Z.istSetzen({ ...FALL, ...LEITUNG, von: "", bis: "" });
    await ruhig();
    expect(await glocken(), "la case n'a plus d'Ist : sa cloche tombe").toEqual([]);
  });

  it("clé AN : le geste N'ATTEND PAS la porte des cloches (porte muette → l'Ist est validé, la main est rendue)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await offen();
    rueck.mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([validieren(), new Promise((ok) => setTimeout(() => ok("FIGÉ"), 1500))]);
    expect(r).not.toBe("FIGÉ");
    expect(r.ist.st).toBe("ok");
    expect(rueck).toHaveBeenCalledTimes(1);
  });

  it("clé AN : porte qui lève → le geste rend, l'Ist reste validé, le refus est avalé", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await offen();
    rueck.mockImplementation(() => Promise.reject(new Error("42501")));
    const r = await validieren();
    await ruhig();
    expect(r.ist.st).toBe("ok");
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : l'Ist validé laisse la cloche, la porte du retrait n'est pas appelée — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      await offen();
      rueck.mockClear();
      const r = await validieren();
      await ruhig();
      expect(r.ist.st).toBe("ok");
      expect(rueck).not.toHaveBeenCalled();
      expect(await glocken()).toHaveLength(1);
    });
});
