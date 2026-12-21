// ============================================================
//  M8.planung · nuit 21.11.2026 · n°152 — « UNBESTÄTIGTE ERINNERN » SOUS CLÉ : L'ÉCHELON D'ESCALADE MONTAIT
//  AVANT L'ÉCRITURE DES MITTEILUNGEN, MÊME QUAND CETTE ÉCRITURE EST REFUSÉE.
//
//  UnbestaetigtBoard.jsx, `alleErinnern` : `await rueckRepository.erinnern(…)` (state:erinner, Stufe +1) passait
//  avant la pose des Mitteilungen (ordre du 16.10). Sous la clé `bestaetigung:erinnern_glocke_1121` (lot n°61),
//  l'écran lit le verdict de cette pose : refusée, il ne dit pas « Erinnerung gesendet » — mais l'échelon était
//  DÉJÀ monté. La Disposition relançait de nouveau et sautait à l'escalade Teamleiter pour un homme qui n'a
//  rien reçu.
//
//  Sous la MÊME clé : l'échelon monte APRÈS l'écriture acceptée. Clé éteinte : le geste d'aujourd'hui,
//  octet pour octet (l'échelon d'abord, puis la liste par tableau).
//
//  L'écran ne se clique pas au banc (pas de DOM au dépôt) : les DEUX lignes du geste sont lues dans la source
//  de l'écran et JOUÉES telles quelles, contre le vrai magasin des relances (`rueckRepository.erinnern`,
//  state:erinner) et le vrai module de la clé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { rueckRepository, ERINNER_KEY } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { erinnernGlockeAn, erinnerungenAblegenMitGlocke } from "../../modules/bestaetigung/erinnernGlocke.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KLE = "bestaetigung:erinnern_glocke_1121";
const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
/** Les lignes du geste, de la montée de l'échelon au verdict `abgelegt` (sans le toast), telles que l'écran les porte. */
const gesteZeilen = () => {
  const i0 = SRC.indexOf("const alleErinnern = async () => {");
  const iE = SRC.indexOf("rueckRepository.erinnern(", i0);
  const von = SRC.lastIndexOf("\n", iE) + 1;
  const bis = SRC.indexOf("if (abgelegt) toast(", iE);
  return i0 < 0 || iE < 0 || bis < 0 ? "" : SRC.slice(von, bis);
};
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const TAG = "23.11-29.11.26";
const WEEK = { tag: TAG };
const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const nachricht = (id, maId, name) => ({ id, maId, name, from: "dispo", topic: "allgemein",
  text: "⏰ Erinnerung · KW 48 · Bitte bestätige deinen Wochenplan: Mi 07:00-15:00 BST-BANK-NORD", ts: "2026-11-21T02:00:00.000Z", rd: true, rm: false });
const ADD = [nachricht("e1", "M1", "P-Bank-Ali"), nachricht("e2", "M2", "P-Bank-Bea")];
const ERREICHBAR = ADD.map((m) => ({ z: { name: m.name, maId: m.maId } }));
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
/** Le setter de l'app, réduit à son contrat (verdict false = refusé ; "wirft" = la porte lève). */
const magazin = (verdikt = true, ablauf = null) => {
  const m = { liste: [] };
  m.setMsgs = async (v) => { if (ablauf) ablauf.push("mitteilungen"); if (verdikt === "wirft") throw new Error("NICHT gespeichert"); if (verdikt === false) return false;
    m.liste = typeof v === "function" ? v(m.liste) : v; return true; };
  return m;
};
/** Le geste de l'écran, joué mot pour mot ; rend { abgelegt, fehler } et l'échelon au magasin après lui. */
async function geste({ verdikt = true, erinnern = null, ablauf = null } = {}) {
  const m = magazin(verdikt, ablauf);
  const repo = { erinnern: async (...a) => { if (ablauf) ablauf.push("stufe"); return (erinnern || ((...b) => rueckRepository.erinnern(...b)))(...a); } };
  const lauf = new AsyncFunction("rueckRepository", "erinnernGlockeAn", "erinnerungenAblegenMitGlocke", "add", "msgs", "setMsgs", "week", "erreichbar",
    gesteZeilen() + "\nreturn abgelegt;");
  let abgelegt, fehler = null;
  try { abgelegt = await lauf(repo, erinnernGlockeAn, erinnerungenAblegenMitGlocke, ADD, [], m.setMsgs, WEEK, ERREICHBAR); } catch (e) { fehler = e; }
  await ruhe();
  const erinner = (await sGet(ERINNER_KEY, {})) || {};
  return { abgelegt, fehler, stufen: ADD.map((x) => (erinner[wKey(TAG, x.name)] || []).length), mitteilungen: m.liste.map((x) => x.id) };
}

let glocken;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur(DISPO);
  glocken = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async () => []);
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen", () => {
  it("le banc joue bien les lignes de l'écran (la montée de l'échelon et le verdict `abgelegt`)", () => {
    const z = gesteZeilen();
    expect(z).toContain("rueckRepository.erinnern(week.tag, erreichbar.map(({ z }) => z.name))");
    expect(z).toContain("const abgelegt = ");
    expect(z.trim().split("\n")).toHaveLength(2);                                 // deux lignes, comme avant le lot (l'écran est cité par numéro de ligne)
  });

  it("clé « an », la porte des Mitteilungen REFUSE (verdict false) : l'échelon n'a PAS monté, aucune cloche", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = await geste({ verdikt: false });
    expect([r.abgelegt, r.fehler]).toEqual([false, null]);
    expect(r.stufen).toEqual([0, 0]);                                             // AVANT le lot : [1, 1]
    expect(r.mitteilungen).toEqual([]);
    expect(glocken).not.toHaveBeenCalled();
  });

  it("clé « an », la porte des Mitteilungen LÈVE : l'échelon n'a PAS monté, aucune cloche", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = await geste({ verdikt: "wirft" });
    expect([r.abgelegt, r.fehler]).toEqual([false, null]);
    expect(r.stufen).toEqual([0, 0]);
    expect(glocken).not.toHaveBeenCalled();
  });

  it("clé « an », écriture ACCEPTÉE : d'abord les Mitteilungen, ensuite l'échelon (+1, une fois), les cloches partent", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const ablauf = [];
    const r = await geste({ ablauf });
    expect([r.abgelegt, r.fehler]).toEqual([true, null]);
    expect(ablauf).toEqual(["mitteilungen", "stufe"]);                            // AVANT le lot : ["stufe", "mitteilungen"]
    expect(r.stufen).toEqual([1, 1]);
    expect(r.mitteilungen).toEqual(["e1", "e2"]);
    expect(glocken).toHaveBeenCalledTimes(1);
  });

  it("clé « an », l'échelon est REFUSÉ après l'écriture acceptée : l'erreur remonte à l'écran (pas de « gesendet »), les Mitteilungen posées et leur cloche restent", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = await geste({ erinnern: async () => { throw new Error("Keine Berechtigung"); } });
    expect(r.abgelegt).toBeUndefined();
    expect(String(r.fehler && r.fehler.message)).toBe("Keine Berechtigung");      // le catch de l'écran en fait son toast d'erreur
    expect(r.stufen).toEqual([0, 0]);
    expect(r.mitteilungen).toEqual(["e1", "e2"]);                                 // LIMITE dite : pas de transaction entre les deux magasins
    expect(glocken).toHaveBeenCalledTimes(1);
  });

  it("clé « an », porte des cloches MUETTE : le geste finit, l'échelon a monté", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    glocken.mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([geste(), new Promise((res) => { setTimeout(() => res("haengt"), 1500); })]);
    expect(r).not.toBe("haengt");
    expect([r.abgelegt, r.stufen]).toEqual([true, [1, 1]]);
  });

  it("TÉMOIN des cartes — absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS : le geste d'aujourd'hui (l'échelon D'ABORD, monté même si la liste est refusée ; liste par tableau, aucune cloche)", async () => {
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const ablauf = [];
      const r = await geste({ verdikt: false, ablauf });
      expect([wert, ablauf]).toEqual([wert, ["stufe", "mitteilungen"]]);
      expect([wert, r.abgelegt, r.stufen]).toEqual([wert, true, [1, 1]]);         // comme aujourd'hui : le verdict de la liste n'est pas lu
    }
    expect(glocken).not.toHaveBeenCalled();
  });

  it("TÉMOIN AUS, mot pour mot dans la source : l'échelon est attendu d'abord, puis la liste par tableau", () => {
    const z = gesteZeilen();
    const iStufe = z.indexOf("await rueckRepository.erinnern(week.tag, erreichbar.map(({ z }) => z.name));");
    const iListe = z.indexOf(": (setMsgs([...(msgs || []), ...add]), true);");
    expect(iStufe).toBeGreaterThan(-1);
    expect(iListe).toBeGreaterThan(iStufe);
  });
});
