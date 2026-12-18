// ============================================================
//  JUMEAU LIVE 1218 · E1 — le pouls vide (clé planspiel:jumeau_live_1218, étude V2·3 §E1). DONNÉES INVENTÉES.
//   ① la clé : seul « an » allume ; absente, « aus », « ja », « AN », illisible → AUS ;
//   ② AUS : pulsStarten rend une fonction d'arrêt vide — 0 abonnement (storage, Broadcast, rechte), 0 minuterie, rien lu ;
//   ③ AN (E1) : le pouls est encore vide — démarrer / arrêter, 0 abonnement, 0 minuterie ; l'arrêt est idempotent ;
//   ④ le texte : puls.js n'importe rien de dynamique, ne lit ni n'écrit en base ; le montage dans PlanspielBuehne complète
//      une ligne existante (useEffect au montage, arrêt au démontage), l'import une autre ; aucune ligne ajoutée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { JUMEAU_LIVE_SCHALTER, jumeauLiveAn } from "../schalter.js";
import { pulsStarten } from "../puls.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "18162ffef6";   // la tête de reprise/v2-ecrans-1217 (P1 compris), d'où part le lot
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });

let spione;
beforeEach(() => {
  const storage = { subscribe: vi.fn(() => () => {}), get: vi.fn() };
  vi.stubGlobal("window", { storage, addEventListener: vi.fn(), document: undefined });
  spione = {
    storage,
    fenster: globalThis.window.addEventListener,
    setTimeout: vi.spyOn(globalThis, "setTimeout"),
    setInterval: vi.spyOn(globalThis, "setInterval"),
  };
});
afterEach(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const nichtsGetan = () => {
  expect(spione.storage.subscribe).not.toHaveBeenCalled();
  expect(spione.storage.get).not.toHaveBeenCalled();
  expect(spione.fenster).not.toHaveBeenCalled();
  expect(spione.setTimeout).not.toHaveBeenCalled();
  expect(spione.setInterval).not.toHaveBeenCalled();
};

describe("① la clé planspiel:jumeau_live_1218", () => {
  it("le nom validé par la coordination", () => { expect(JUMEAU_LIVE_SCHALTER).toBe("planspiel:jumeau_live_1218"); });
  it.each([[undefined], ["aus"], ["ja"], ["AN"], ["true"], [""]])("valeur %s : AUS", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [JUMEAU_LIVE_SCHALTER]: v }));
    expect(jumeauLiveAn()).toBe(false);
  });
  it("« an » : AN ; lecteur qui jette : AUS", () => {
    schalterLeserSetzen(() => ({ [JUMEAU_LIVE_SCHALTER]: "an" }));
    expect(jumeauLiveAn()).toBe(true);
    expect(jumeauLiveAn(() => { throw new Error("illisible"); })).toBe(false);
  });
});

describe("② AUS : rien", () => {
  it.each([[undefined], ["aus"], ["ja"]])("clé %s : arrêt vide, 0 abonnement, 0 minuterie", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [JUMEAU_LIVE_SCHALTER]: v }));
    const stop = pulsStarten();
    expect(typeof stop).toBe("function");
    stop(); stop();
    nichtsGetan();
  });
  it("porte des bancs : an() qui jette = AUS", () => {
    const stop = pulsStarten({ an: () => { throw new Error("x"); } });
    stop();
    nichtsGetan();
  });
  it("la même fonction d'arrêt vide à chaque fois (rien n'est créé)", () => {
    expect(pulsStarten({ an: () => false })).toBe(pulsStarten({ an: () => false }));
  });
});

describe("③ AN (E1) : le pouls vide", () => {
  it("démarrer / arrêter : 0 abonnement, 0 minuterie, arrêt idempotent", () => {
    const stop = pulsStarten({ an: () => true });
    expect(typeof stop).toBe("function");
    stop(); stop();
    nichtsGetan();
  });
});

describe("④ le texte et le montage", () => {
  it("puls.js : aucun import dynamique, aucune lecture ni écriture en base", () => {
    const q = lies("src/modules/planspiel1215/host/puls.js");
    expect(q).not.toMatch(/import\s*\(/);
    expect(q).not.toMatch(/\.rpc\(|\.from\(|supabase|fetch\(/);
  });
  it("PlanspielTor.jsx : aucune ligne ajoutée ; l'import et le démarrage complètent deux lignes existantes", () => {
    const p = "src/modules/planspiel1215/host/PlanspielTor.jsx";
    const jetzt = lies(p).split("\n"), vorher = basis(p).split("\n");
    expect(jetzt.length).toBe(vorher.length);
    const anders = jetzt.map((z, i) => [z, vorher[i]]).filter(([z, v]) => z !== v);
    expect(anders).toHaveLength(2);
    for (const [z, v] of anders) expect(z.startsWith(v), z).toBe(true);
    expect(anders[0][0]).toContain('import { pulsStarten } from "./puls.js";');
    expect(anders[1][0]).toMatch(/const ref = useRef\(null\); useEffect\(\(\) => pulsStarten\(\), \[\]\);/);
  });
  it("la fiche dit son Rückweg, l'index la porte", () => {
    expect(lies("docs/schalter/planspiel-jumeau-live-1218.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[JUMEAU_LIVE_SCHALTER]).toBe(true);
  });
});
