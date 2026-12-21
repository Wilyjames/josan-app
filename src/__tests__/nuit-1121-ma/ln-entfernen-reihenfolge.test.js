// 21.11.2026 · nuit 1121 · M8.ma (n°74, EMPILÉ sur ln-gesten-ehrlich) — « LN ENTFERNEN » : LE FICHIER NE PART QU'APRÈS LA LIGNE ACCEPTÉE.
//  Aujourd'hui (planGesten.js lnEntfernen) : le fichier est effacé D'ABORD, puis state:ln est écrit. Si le magasin REFUSE
//  la ligne (ou si elle attend en file hors ligne), la carte dit toujours « hochgeladen ✓ » et pointe sur un fichier parti.
//  Sous la clé ln:entfernen_reihenfolge_1121 (AUS par défaut) : la ligne d'abord ; le fichier seulement quand le verdict
//  est « écrit ». Refusée ou en file → le fichier RESTE. Si l'effacement du fichier échoue après coup : la ligne est
//  partie, le fichier reste (un fichier orphelin vaut mieux qu'une ligne orpheline).
//  AUS = l'ordre d'aujourd'hui, octet pour octet. state:ln reçoit LES MÊMES octets dans les deux ordres.
import { describe, it, expect, vi, beforeEach } from "vitest";

let WARTET = false, DATEI_FEHLER = null, DATEI_STUMM = false;   // DATEI_STUMM : le dépôt ne répond jamais
const lauf = [], angekuendigt = [], verlauf = [];
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => (WARTET ? [{ key: "state:ln", grund: "netz" }] : []) }));
vi.mock("../../lib/frage.js", () => ({ frage: async () => true }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), dateiEntfernen: async (id) => { lauf.push("datei:" + id); if (DATEI_STUMM) return new Promise(() => {}); if (DATEI_FEHLER) throw DATEI_FEHLER; return true; } }));
vi.mock("../../lib/schrumpfRefus.js", async (orig) => ({ ...(await orig()), entfernenAnkuendigen: (k, ids) => { angekuendigt.push(JSON.stringify([k, ids])); } }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: (e) => { verlauf.push(e); return Promise.resolve(); } }));
vi.mock("../../modules/abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async () => false } }));

const { lnEntfernen } = await import("../../modules/maDesign2/plan/planGesten.js");
const { WARTET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { schreibFehlerText } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const SCHALTER = "ln:entfernen_reihenfolge_1121";

const KEY = "09.11-15.11.26|0|2", KEY2 = "09.11-15.11.26|0|3", DD = new Date(2026, 10, 11, 12), ID = "datei-1";
const REC = { st: "hochgeladen", wer: "MA-13", quelle: "mitarbeiter", fileId: ID, fname: "ln.pdf" };
const VORHER = { [KEY]: REC, [KEY2]: { ...REC }, autre: { st: "digital", wer: "MA-14" } };
beforeEach(() => { WARTET = false; DATEI_FEHLER = null; DATEI_STUMM = false; lauf.length = 0; angekuendigt.length = 0; verlauf.length = 0; _readFromFuerBank(null); });

/** Joue le geste ; `urteil` = verdict du magasin (true écrit · false refusé). Le journal `lauf` garde l'ordre des faits. */
async function entfernen(urteil, lnState = VORHER) {
  const avis = []; let octets = null;
  await lnEntfernen({ e: { baustelle: "BS-01" }, d: 2, dd: DD, key: KEY, rec: REC, lnState, name: "MA-13",
    toast: (t, a) => { avis.push([String(t), a || ""]); lauf.push("toast"); },
    setLnState: (f) => { octets = JSON.stringify(f(lnState)); lauf.push("zeile"); return Promise.resolve().then(() => { lauf.push("urteil:" + urteil); return urteil; }); } });
  await new Promise((r) => setTimeout(r, 0));   // la tâche de fond (effacement sous « an ») a eu son tour
  return { avis, octets, lauf: [...lauf], angekuendigt: [...angekuendigt] };
}
const AN = { [SCHALTER]: "an" };

describe("nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS)", () => {
  it.each([["carte absente", null], ["carte vide", {}], ["« aus »", { [SCHALTER]: "aus" }], ["« ein »", { [SCHALTER]: "ein" }], ["true", { [SCHALTER]: true }]])(
    "témoin AUS (%s) : l'ordre d'aujourd'hui — fichier, puis ligne ; un refus de la ligne laisse le fichier parti", async (_n, karte) => {
      _readFromFuerBank(karte);
      expect((await entfernen(true)).lauf).toEqual(["datei:" + ID, "zeile", "urteil:true", "toast"]);
      lauf.length = 0;
      expect((await entfernen(false)).lauf).toEqual(["datei:" + ID, "zeile", "urteil:false"]);
    });
  it("témoin AUS : l'effacement du fichier échoue → la phrase d'erreur d'avant, la ligne n'est pas écrite", async () => {
    DATEI_FEHLER = Object.assign(new Error("Keine Berechtigung"), { code: "42501" });
    const r = await entfernen(true);
    expect(r.lauf).toEqual(["datei:" + ID, "toast"]);
    expect(r.avis).toEqual([[schreibFehlerText(DATEI_FEHLER), "err"]]);
  });
  it("ROUGE sur la base · « an », écrit : la ligne D'ABORD, le fichier APRÈS le verdict", async () => {
    _readFromFuerBank(AN);
    const r = await entfernen(true);
    expect(r.lauf).toEqual(["zeile", "urteil:true", "toast", "datei:" + ID]);   // décision de M6 (ln6j) : le toast n'attend pas le dépôt
    expect(r.avis).toEqual([["LN entfernt", ""]]);
  });
  it("ROUGE sur la base · « an », REFUSÉ : le fichier RESTE, le geste se tait", async () => {
    _readFromFuerBank(AN);
    const r = await entfernen(false);
    expect(r.lauf).toEqual(["zeile", "urteil:false"]);
    expect(r.avis).toEqual([]);
  });
  it("ROUGE sur la base · « an », en file HORS LIGNE : le fichier RESTE (pas encore accepté), la phrase d'attente", async () => {
    _readFromFuerBank(AN); WARTET = true;
    const r = await entfernen(true);
    expect(r.lauf).toEqual(["zeile", "urteil:true", "toast"]);
    expect(r.avis).toEqual([[WARTET_TEXT, ""]]);
  });
  it("ROUGE sur la base · « an », le fichier ne s'efface pas APRÈS la ligne acceptée : la ligne est partie, « LN entfernt », pas de phrase d'erreur (fichier orphelin plutôt que ligne orpheline)", async () => {
    _readFromFuerBank(AN); DATEI_FEHLER = Object.assign(new Error("Keine Berechtigung"), { code: "42501" });
    const r = await entfernen(true);
    expect(r.lauf).toEqual(["zeile", "urteil:true", "toast", "datei:" + ID]);   // décision de M6 (ln6j) : le toast n'attend pas le dépôt
    expect(r.avis).toEqual([["LN entfernt", ""]]);
  });
  it("« an » : un fichier encore porté par une autre ligne (non « hochgeladen ») n'est pas effacé — comme aujourd'hui", async () => {
    const st = { [KEY]: REC, [KEY2]: { ...REC, st: "geprueft" } };
    for (const karte of [null, AN]) { lauf.length = 0; _readFromFuerBank(karte); expect((await entfernen(true, st)).lauf).toEqual(["zeile", "urteil:true", "toast"]); }
  });
  it("ROUGE sur a11b03a860 · « an », DÉPÔT MUET (l'effacement ne répond jamais) : la phrase part quand même, le geste rend la main", async () => {
    _readFromFuerBank(AN); DATEI_STUMM = true;
    const r = await Promise.race([entfernen(true), new Promise((ok) => setTimeout(() => ok("bloqué"), 300))]);
    expect(r).not.toBe("bloqué");
    expect(r.lauf).toEqual(["zeile", "urteil:true", "toast", "datei:" + ID]);
    expect(r.avis).toEqual([["LN entfernt", ""]]);
  });
  it("« an », le dépôt LÈVE en tâche de fond : la phrase est partie, rien ne remonte (pas de rejet non rattrapé)", async () => {
    _readFromFuerBank(AN); DATEI_FEHLER = new Error("dépôt en panne");
    const rejets = []; const h = (e) => rejets.push(e); process.on("unhandledRejection", h);
    const r = await entfernen(true); await new Promise((ok) => setTimeout(ok, 20)); process.off("unhandledRejection", h);
    expect(r.avis).toEqual([["LN entfernt", ""]]);
    expect(rejets).toEqual([]);
  });
  it("témoin AUS, dépôt muet : comme aujourd'hui, le geste attend le dépôt (ni ligne ni phrase)", async () => {
    DATEI_STUMM = true;
    const r = await Promise.race([entfernen(true), new Promise((ok) => setTimeout(() => ok("bloqué"), 300))]);
    expect(r).toBe("bloqué");
    expect(lauf).toEqual(["datei:" + ID]);
  });
  it("state:ln reçoit LES MÊMES octets dans les deux ordres, et la même annonce de retrait", async () => {
    const aus = await entfernen(true);
    lauf.length = 0; angekuendigt.length = 0; _readFromFuerBank(AN);
    const an = await entfernen(true);
    expect(an.octets).toBe(aus.octets);
    expect(aus.octets).toBe(JSON.stringify({ autre: VORHER.autre }));
    expect(an.angekuendigt).toEqual(aus.angekuendigt);
    expect(aus.angekuendigt).toEqual([JSON.stringify(["state:ln", [KEY, KEY2, KEY]])]);
  });
});
