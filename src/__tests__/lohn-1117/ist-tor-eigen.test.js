// hf/1128 (LOHN, décision CTRL du 17.11) · la porte « antwortDurchIstzeit » vit dans SON repository
// (modules/bestaetigung/istzeitTor.js) : une clé (state:conf2), une garde (durchfuehrung), AUCUN couple neuf
// dans la matrice du serveur. Avant : elle déclarait « durchfuehrung » sur bestaetigungRepository, et la dérivation
// (bugs947/l15) donnait ce domaine à state:erinner et state:planungsfaelle — plus de droit que le geste n'en demande.
// DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell, schreibRollen } from "../../lib/roles.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { IST_SCHRITTE_SCHALTER } from "../../modules/zeitbefund/istSchritte.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { matrixAusDemCode } from "../bugs947/l15/_matrix-aus-dem-code.js";

const ROOT = process.cwd();
const lies = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const TOR = "src/modules/bestaetigung/istzeitTor.js";
const tor = async () => (await import("../../modules/bestaetigung/istzeitTor.js")).istzeitBestaetigungRepository;
const GESTE = { tag: "2026-KW45", name: "Testperson Eins", schichtKey: "b0:t0:p0", status: "bestaetigt", quelle: "manuell", grund: "erfunden", snap: {}, alleSchichten: [] };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => { lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("porte antwortDurchIstzeit — son propre repository, zéro couple neuf", () => {
  it("la matrice dérivée du code ne donne « durchfuehrung » à aucune clé de la Bestätigung", () => {
    const { paare } = matrixAusDemCode(ROOT);
    const fremd = paare.filter(([k, b]) => b === "durchfuehrung" && ["state:erinner", "state:planungsfaelle", "state:warueck", "state:conf2"].includes(k));
    expect(fremd).toEqual([]);
  }, 120_000);
  it("bestaetigungRepository ne porte plus la porte ni la clause « je » ; istzeitTor.js la porte seul, sur CONF2_KEY, garde durchfuehrung", () => {
    expect(bestaetigungRepository.antwortDurchIstzeit).toBeUndefined();
    expect(lies("src/modules/bestaetigung/repository.js")).not.toMatch(/je:\s*\{\s*antwortDurchIstzeit/);
    expect(fs.existsSync(path.join(ROOT, TOR))).toBe(true);
    const q = lies(TOR);
    expect(q).toMatch(/seriellesRepository\(CONF2_KEY, _istzeitBestaetigungRepositoryRoh, \{\s*wache: torWache\("durchfuehrung"\),\s*\}\)/);
    expect(q.match(/^ {2}async \w+\(/gm)).toEqual(["  async antwortDurchIstzeit("]);
    expect(lies("src/modules/zeitbefund/istSchritte.js")).toMatch(/istzeitBestaetigungRepository\.antwortDurchIstzeit\(/);
  });
  it("clé AN, rôle lohn : la garde juge « durchfuehrung » — sans ce droit refus, avec ce droit la Bestätigung s'écrit dans state:conf2", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
    const t = await tor();
    setSchreibRechteAktuell({ durchfuehrung: schreibRollen("durchfuehrung").filter((r) => r !== "lohn"), bestaetigung: [...schreibRollen("bestaetigung"), "lohn"] });
    await expect(t.antwortDurchIstzeit(GESTE)).rejects.toThrow();
    expect(JSON.stringify(await sGet("state:conf2", {}))).not.toContain("stellvertretend");
    setSchreibRechteAktuell(null);   // droits standard : lohn porte « durchfuehrung », pas « bestaetigung »
    expect([schreibRollen("durchfuehrung").includes("lohn"), schreibRollen("bestaetigung").includes("lohn")]).toEqual([true, false]);
    await t.antwortDurchIstzeit(GESTE);
    expect(JSON.stringify(await sGet("state:conf2", {}))).toContain('"stellvertretend":true');
  });
  it("clé AUS, ou rôle autre que lohn : refus, rien n'est écrit", async () => {
    const t = await tor();
    setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
    await expect(t.antwortDurchIstzeit(GESTE)).rejects.toThrow(/Berechtigung/);
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    setVerlaufAkteur({ name: "Leitung (erfunden)", drole: "teamleiter" });
    await expect(t.antwortDurchIstzeit(GESTE)).rejects.toThrow(/Berechtigung/);
    expect(await sGet("state:conf2", null)).toBeNull();
  });
});
