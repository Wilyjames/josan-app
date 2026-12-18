// ============================================================
//  JUMEAU LIVE 1218 · E1-E2 — le pouls (clé planspiel:jumeau_live_1218, étude V2·3 §E1-E2). DONNÉES INVENTÉES.
//   ① la clé : seul « an » allume ; absente, « aus », « ja », « AN », illisible → AUS ;
//   ② AUS : pulsStarten rend une fonction d'arrêt vide — 0 abonnement (storage, Broadcast, rechte), 0 minuterie, rien lu,
//      rien chargé ; le bandeau ne rend rien ; pulsLebt() faux (le filet de 60 s d'hier) ;
//   ③ AN : charge les sonnettes (pulsLive.js) une fois, publie l'état ; l'arrêt arrête les sonnettes et vide l'état ;
//   ④ le bandeau : Live / Live unterbrochen seit hh:mm / Offline · Stand hh:mm, heure de BERLIN en UTC comme à Berlin
//      (nuit du passage à l'heure d'été du 28.03.2027, vacation de nuit 22:00 → 06:00) ; icône + mot ;
//   ⑤ le texte et le montage : puls.js ne charge pulsLive.js que clé AN ; PlanspielTor.jsx et appDaten.jsx : seulement
//      des lignes existantes complétées, aucune ligne ajoutée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { JUMEAU_LIVE_SCHALTER, jumeauLiveAn } from "../schalter.js";
import { pulsStarten, pulsStand, pulsLebt, pulsText, uhrzeit, PulsBand } from "../puls.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "18162ffef6";   // la tête de reprise/v2-ecrans-1217 (P1 compris), d'où part le lot
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const flush = async () => { for (let i = 0; i < 6; i += 1) await new Promise((r) => setImmediate(r)); };
const band = () => renderToStaticMarkup(createElement(PulsBand));

let spione;
beforeEach(() => {
  const storage = { subscribe: vi.fn(() => () => {}), get: vi.fn() };
  vi.stubGlobal("window", { storage, addEventListener: vi.fn(), document: undefined });
  spione = { storage, fenster: globalThis.window.addEventListener, setTimeout: vi.spyOn(globalThis, "setTimeout"), setInterval: vi.spyOn(globalThis, "setInterval") };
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
  it.each([[undefined], ["aus"], ["ja"]])("clé %s : arrêt vide, 0 abonnement, 0 minuterie, rien chargé, bandeau vide", async (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [JUMEAU_LIVE_SCHALTER]: v }));
    const laden = vi.fn();
    const stop = pulsStarten({ laden });
    expect(typeof stop).toBe("function");
    await flush();
    stop(); stop();
    expect(laden).not.toHaveBeenCalled();
    nichtsGetan();
    expect(pulsStand()).toBe(null);
    expect(pulsLebt()).toBe(false);
    expect(band()).toBe("");
  });
  it("porte des bancs : an() qui jette = AUS ; la même fonction d'arrêt vide à chaque fois", () => {
    const stop = pulsStarten({ an: () => { throw new Error("x"); } });
    stop();
    nichtsGetan();
    expect(pulsStarten({ an: () => false })).toBe(pulsStarten({ an: () => false }));
  });
});

describe("③ AN : les sonnettes chargées, l'état publié", () => {
  it("charge pulsLive une fois, lui passe les portes ; l'arrêt arrête et vide l'état", async () => {
    const innen = vi.fn();
    let melden = null;
    const pulsLiveStarten = vi.fn((o) => { melden = o.melden; return innen; });
    const jetzt = () => Date.UTC(2026, 11, 18, 13, 5);
    const stop = pulsStarten({ an: () => true, laden: async () => ({ pulsLiveStarten }), jetzt, sichtbar: () => true });
    expect(pulsStand()).toMatchObject({ zustand: "verbindet" });
    expect(band()).toContain("Live wird verbunden");
    await flush();
    expect(pulsLiveStarten).toHaveBeenCalledTimes(1);
    expect(pulsLiveStarten.mock.calls[0][0]).toMatchObject({ jetzt });
    expect(typeof pulsLiveStarten.mock.calls[0][0].sichtbar).toBe("function");
    melden({ zustand: "live", seit: jetzt(), stand: jetzt(), zuletzt: ["Plan"] });
    expect(pulsLebt()).toBe(true);
    expect(band()).toContain('data-puls="live"');
    stop(); stop();
    expect(innen).toHaveBeenCalledTimes(1);
    expect(pulsStand()).toBe(null);
    expect(pulsLebt()).toBe(false);
    melden({ zustand: "live" });   // un message tardif après l'arrêt : ignoré
    expect(pulsStand()).toBe(null);
  });
  it("arrêté avant le chargement : rien ne démarre", async () => {
    const pulsLiveStarten = vi.fn();
    const stop = pulsStarten({ an: () => true, laden: async () => ({ pulsLiveStarten }) });
    stop();
    await flush();
    expect(pulsLiveStarten).not.toHaveBeenCalled();
    expect(pulsStand()).toBe(null);
  });
  it("chargement tombé : « Live unterbrochen », la relecture de 60 s reste (pulsLebt faux)", async () => {
    const stop = pulsStarten({ an: () => true, laden: async () => { throw new Error("morceau absent"); }, jetzt: () => Date.UTC(2026, 11, 18, 13, 7) });
    await flush();
    expect(pulsStand().zustand).toBe("unterbrochen");
    expect(pulsLebt()).toBe(false);
    expect(band()).toContain("Live unterbrochen seit 14:07");
    stop();
  });
});

describe("④ le bandeau, heure de Berlin (UTC et Europe/Berlin donnent le même texte)", () => {
  it("les trois états : icône + mot", () => {
    expect(pulsText({ zustand: "live" })).toMatchObject({ icon: "●", wort: "Live" });
    expect(pulsText({ zustand: "unterbrochen", seit: Date.UTC(2026, 11, 18, 13, 5) })).toMatchObject({ icon: "⚠", wort: "Live unterbrochen seit 14:05" });
    expect(pulsText({ zustand: "offline", stand: Date.UTC(2026, 11, 18, 13, 5) })).toMatchObject({ icon: "⊘", wort: "Offline · Stand 14:05" });
    expect(pulsText(null)).toBe(null);
    expect(pulsText({ zustand: "offline", stand: null }).wort).toBe("Offline · Stand nicht gemessen");
  });
  it("nuit du 28.03.2027 (02:00 → 03:00) : 01:59 puis 03:00, jamais 02:xx", () => {
    expect(uhrzeit(Date.UTC(2027, 2, 28, 0, 59))).toBe("01:59");
    expect(uhrzeit(Date.UTC(2027, 2, 28, 1, 0))).toBe("03:00");
    expect(uhrzeit(Date.UTC(2027, 2, 28, 1, 30))).toBe("03:30");
  });
  it("vacation de nuit 22:00 → 06:00 (hiver), minuit compris", () => {
    expect(uhrzeit(Date.UTC(2026, 11, 14, 21, 0))).toBe("22:00");
    expect(uhrzeit(Date.UTC(2026, 11, 14, 23, 0))).toBe("00:00");
    expect(uhrzeit(Date.UTC(2026, 11, 15, 5, 0))).toBe("06:00");
  });
  it("rendu : role=status, aria-live, data-puls, rem seulement", async () => {
    let melden;
    const stop = pulsStarten({ an: () => true, laden: async () => ({ pulsLiveStarten: (o) => { melden = o.melden; return () => {}; } }) });
    await flush();
    melden({ zustand: "offline", seit: Date.UTC(2026, 11, 18, 13, 0), stand: Date.UTC(2026, 11, 18, 12, 58) });
    const h = band();
    expect(h).toContain('role="status"');
    expect(h).toContain('aria-live="polite"');
    expect(h).toContain('data-puls="offline"');
    expect(h).toContain("Offline · Stand 13:58");
    expect(h.match(/\d+px/g) || []).toEqual(["1px"]);
    stop();
  });
});

describe("⑤ le texte et le montage", () => {
  it("puls.js : un seul import dynamique, pulsLive.js, et seulement après la clé ; aucune base", () => {
    const q = lies("src/modules/planspiel1215/host/puls.js");
    expect([...q.matchAll(/import\s*\(([^)]*)\)/g)].map((m) => m[1])).toEqual(['"./pulsLive.js"']);
    expect(q.indexOf('import("./pulsLive.js")')).toBeGreaterThan(q.indexOf("if (!aktiv) return NICHTS;"));
    expect(q).not.toMatch(/\.rpc\(|\.from\(|supabase|fetch\(/);
  });
  it("PlanspielTor.jsx : 3 lignes existantes complétées (import, démarrage, bandeau), aucune ajoutée", () => {
    const p = "src/modules/planspiel1215/host/PlanspielTor.jsx";
    const jetzt = lies(p).split("\n"), vorher = basis(p).split("\n");
    expect(jetzt.length).toBe(vorher.length);
    const anders = jetzt.map((z, i) => [z, vorher[i]]).filter(([z, v]) => z !== v);
    expect(anders).toHaveLength(3);
    for (const [z, v] of anders) expect(z.startsWith(v), z).toBe(true);
    expect(anders[0][0]).toContain('import { pulsStarten, PulsBand } from "./puls.js";');
    expect(anders[1][0]).toMatch(/const ref = useRef\(null\); useEffect\(\(\) => pulsStarten\(\), \[\]\);/);
    expect(anders[2][0]).toBe('      </div>{reiter === "planspiel" ? <PulsBand /> : null}');
  });
  it("appDaten.jsx : 4 lignes existantes complétées (import, relecture des dossiers, filet, relecture complète), aucune ajoutée", () => {
    const p = "src/modules/planspiel1215/host/appDaten.jsx";
    const jetzt = lies(p).split("\n"), vorher = basis(p).split("\n");
    expect(jetzt.length).toBe(vorher.length);
    const anders = jetzt.map((z, i) => [z, vorher[i]]).filter(([z, v]) => z !== v);
    expect(anders).toHaveLength(4);
    for (const [z, v] of anders) expect(z.startsWith(v), z).toBe(true);
    expect(anders.map(([z, v]) => z.slice(v.length)).join("\n")).toMatch(/jumeauLiveAn[\s\S]*if \(jumeauLiveAn\(\)\) app\._dossiersRelesen[\s\S]*if \(pulsLebt\(\)\) return;[\s\S]*if \(jumeauLiveAn\(\)\) app\._allesRelesen = nachher;/);
  });
  it("la fiche dit son Rückweg, l'index la porte", () => {
    expect(lies("docs/schalter/planspiel-jumeau-live-1218.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[JUMEAU_LIVE_SCHALTER]).toBe(true);
  });
});
