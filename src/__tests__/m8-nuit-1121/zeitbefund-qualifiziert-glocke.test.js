// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — LA CLOCHE « Anwesenheit gemeldet — bitte qualifizieren » SUIT LE FAIT.
//  OUI de M3 (607w, point 5) : lot sous clé neuve `zeitbefund:qualifiziert_glocke_1121`, AUS à la pose.
//
//  Constat (M8.personal, 70q5) : le Sakra signale un absent → cloche `zeitbefund:<id>` à
//  dispo:einsatzleiter (wichtig). L'Einsatzleitung qualifie, ou le Sakra corrige en « anwesend » :
//  personne ne retire la cloche. Elle reste non lue chez CHAQUE Einsatzleiter ; le second rouvre un
//  cas déjà tranché.
//
//  Sous la clé "an" : la cloche tombe dès que la case qui portait « abwesend » est qualifiée ou
//  corrigée — en TÂCHE DE FOND (règle du train n°1 : le geste n'attend jamais la porte des cloches).
//  Clé éteinte : aujourd'hui, octet pour octet — la porte du retrait n'est même pas appelée.
//  Aucune écriture de Zeitbefund ne change, aucun calcul. MONDE INVENTÉ, backend de démonstration ;
//  le chemin TABLES (celui de la prod) est joué par zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N } = await import("../../modules/notifications/repository.js");
const { zeitbefundRepository: Z } = await import("../../modules/zeitbefund/repository.js");

const KLE = "zeitbefund:qualifiziert_glocke_1121";
const FALL = { sid: "S-QG", tag: "2026-11-10", person: { name: "Testperson Fiktiv" }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 } };
const SAKRA = { melderTeam: "OT", schichtTeam: "OT", heute: "2026-11-10", melder: "Sakra (erfunden)", rolle: "chefin" };
const LEITUNG = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };
const ruhig = () => new Promise((r) => { setTimeout(r, 30); });
const glocken = async () => (await N.meldungenVomTyp(["zeitbefund_gemeldet"])).map((n) => n.id);
const absentMelden = () => Z.melden({ ...FALL, ...SAKRA, status: "abwesend" });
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

describe("NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché", () => {
  it("clé AN : le Sakra signale un absent, l'Einsatzleitung qualifie → la cloche est retirée", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const m = await absentMelden();
    expect(await glocken()).toEqual(["zeitbefund:" + m.id]);
    const q = await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
    expect(q).toMatchObject({ id: m.id, status: "abwesend", grund: "krank" });
    await ruhig();
    expect(rueck.mock.calls.map((c) => c[0])).toEqual([["zeitbefund:" + m.id]]);
    expect(await glocken()).toEqual([]);
  });

  it("clé AN : le même verdict reposé (« schon ») retire aussi la cloche restée d'avant", async () => {
    const m = await absentMelden();
    await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
    await ruhig();
    expect(await glocken(), "clé éteinte : la cloche est restée").toEqual(["zeitbefund:" + m.id]);
    _readFromFuerBank({ [KLE]: "an" });
    const q = await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
    expect(q.schon).toBe(true);
    await ruhig();
    expect(await glocken()).toEqual([]);
  });

  it("clé AN : le Sakra corrige en « anwesend » → la cloche est retirée ; une case connue sans absence n'appelle rien", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "anwesend" });
    await ruhig();
    expect(rueck, "Einsatzleitung, case vierge : aucun appel").not.toHaveBeenCalled();
    await Z.melden({ ...FALL, ...SAKRA, status: "anwesend" });
    await ruhig();
    expect(rueck, "case lue « anwesend » : aucun appel").not.toHaveBeenCalled();
    await Z.melden({ ...FALL, ...SAKRA, status: "offen" });
    await ruhig();
    rueck.mockClear();
    const m = await absentMelden();
    expect(await glocken()).toEqual(["zeitbefund:" + m.id]);
    await Z.melden({ ...FALL, ...SAKRA, status: "anwesend" });
    await ruhig();
    expect(await glocken()).toEqual([]);
  });

  it("clé AN : l'absence signalée de nouveau sonne de nouveau (la cloche n'est retirée que par le fait tranché)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const m = await absentMelden();
    await Z.melden({ ...FALL, ...SAKRA, status: "anwesend" });
    await ruhig();
    await absentMelden();
    await ruhig();
    expect(await glocken()).toEqual(["zeitbefund:" + m.id]);
  });

  it("clé AN, porte MUETTE : la qualification rend la main sans attendre le retrait", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await absentMelden();
    rueck.mockImplementation(() => new Promise(() => {}));
    const q = await Promise.race([Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" }), new Promise((r) => { setTimeout(() => r("ATTEND"), 1500); })]);
    expect(q).not.toBe("ATTEND");
    expect(q.status).toBe("abwesend");
    const k = await Promise.race([Z.melden({ ...FALL, ...SAKRA, status: "anwesend" }), new Promise((r) => { setTimeout(() => r("ATTEND"), 1500); })]);
    expect(k).not.toBe("ATTEND");
    expect(rueck).toHaveBeenCalledTimes(2);
  });

  it("clé AN, porte QUI LÈVE : le geste réussit, rien ne remonte", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await absentMelden();
    rueck.mockImplementation(async () => { throw new Error("réseau mort (inventé)"); });
    const q = await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
    expect(q.status).toBe("abwesend");
    rueck.mockImplementation(() => { throw new Error("jet synchrone (inventé)"); });
    const k = await Z.melden({ ...FALL, ...SAKRA, status: "anwesend" });
    expect(k.status).toBe("anwesend");
    await ruhig();
  });

  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint (aucun appel, la cloche reste) ; seule \"an\" allume", async () => {
    for (const karte of [null, {}, { [KLE]: "" }, { [KLE]: "aus" }, { [KLE]: "ein" }, { [KLE]: true }, { [KLE]: "AN" }]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      _readFromFuerBank(karte);
      const m = await absentMelden();
      await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
      await Z.melden({ ...FALL, ...SAKRA, status: "anwesend" });
      await ruhig();
      expect(rueck, JSON.stringify(karte)).not.toHaveBeenCalled();
      expect(await glocken(), JSON.stringify(karte)).toEqual(["zeitbefund:" + m.id]);
    }
    for (const k of Object.keys(MEM)) delete MEM[k];
    _readFromFuerBank({ [KLE]: "an" });
    await absentMelden();
    await Z.qualifizieren({ ...FALL, ...LEITUNG, status: "abwesend", grund: "krank" });
    await ruhig();
    expect(rueck).toHaveBeenCalledTimes(1);
    expect(await glocken()).toEqual([]);
  });

  it("repository.js garde ses 1567 lignes (cité par numéro de ligne)", () => {
    expect(fs.readFileSync("src/modules/zeitbefund/repository.js", "utf8").split("\n").length - 1).toBe(1567);
  });
});
