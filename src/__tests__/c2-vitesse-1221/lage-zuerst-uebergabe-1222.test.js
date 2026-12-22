// C2-VITESSE P1a (22.12.2026) — perf:lage_zuerst_1222, brique 1 : la 1re vague d'App part dès le profil, App la reprend.
// Conditions COORD2 (22.12 07:50Z) : App.jsx ne change que derrière la clé AUS ; AUS = mêmes lectures ; AN = aucune RPC en plus.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  lz1222, welleOeffnen, welleAblegen, welleGesetzt, welleVerwerfen, welleZahlen, appHatBegonnen, _uebergabeLeeren,
  lageZuerstAn, MAX_ALTER_MS, LAGE_ZUERST_SCHALTER,
} from "../../lib/lageZuerst1222/uebergabe.js";

let konto = "k1"; let uhr = 1_000_000;
beforeEach(() => { _uebergabeLeeren(); konto = "k1"; uhr = 1_000_000; globalThis.window = globalThis.window || {}; globalThis.window.storage = { ...(globalThis.window.storage || {}), kontoId: () => konto }; });
afterEach(() => { _uebergabeLeeren(); });
const oeffnen = () => welleOeffnen("k1", { an: true, jetzt: () => uhr });

describe("perf:lage_zuerst_1222 — AUS", () => {
  it("la clé ne s'allume que sur « an », et l'environnement de test n'allume rien", () => {
    expect(LAGE_ZUERST_SCHALTER).toBe("VITE_PERF_LAGE_ZUERST_1222");
    expect(lageZuerstAn({})).toBe(false); expect(lageZuerstAn({ VITE_PERF_LAGE_ZUERST_1222: "1" })).toBe(false);
    expect(lageZuerstAn({ VITE_PERF_LAGE_ZUERST_1222: "an" })).toBe(true); expect(lageZuerstAn()).toBe(false);
  });
  it("AUS : welleOeffnen ne fait rien, lz1222 appelle fn() et rend SA valeur, telle quelle", async () => {
    expect(welleOeffnen("k1")).toBe(null);
    const p = Promise.resolve(42); let n = 0;
    expect(lz1222("idx", () => { n++; return p; })).toBe(p);
    expect(n).toBe(1);
  });
});

describe("perf:lage_zuerst_1222 — AN : reprise", () => {
  it("une promesse déposée est reprise UNE fois, sans appeler fn", async () => {
    oeffnen(); const p = Promise.resolve(["w1"]); welleAblegen("idx", p);
    let n = 0;
    expect(lz1222("idx", () => { n++; return "selbst"; })).toBe(p);
    expect(lz1222("idx", () => { n++; return "selbst"; })).toBe("selbst");
    expect(n).toBe(1);
    expect(welleZahlen()).toMatchObject({ genommen: 1, selbst: 1 });
  });
  it("un autre compte ne reprend rien", () => {
    oeffnen(); welleAblegen("sd", Promise.resolve(1)); konto = "k2";
    expect(lz1222("sd", () => "selbst")).toBe("selbst");
  });
  it("trop vieille (> MAX_ALTER_MS) : relue par App", () => {
    oeffnen(); welleAblegen("sd", Promise.resolve(1)); uhr += MAX_ALTER_MS + 1;
    expect(lz1222("sd", () => "selbst")).toBe("selbst");
    expect(MAX_ALTER_MS).toBe(15000);
  });
  it("contrôle différent (autres semaines demandées) : relue par App ; même contrôle : reprise", () => {
    oeffnen(); const p = Promise.resolve([]); welleAblegen("wochen", p, ["a", "b"]);
    expect(lz1222("wochen", () => "selbst", { pruef: ["a", "c"] })).toBe("selbst");
    oeffnen(); welleAblegen("wochen", p, ["a", "b"]);
    expect(lz1222("wochen", () => "selbst", { pruef: ["a", "b"] })).toBe(p);
  });
  it("`nach` rejoue chez App ce que la vague a posé (drapeau démo), même si la lecture tombe", async () => {
    oeffnen(); welleAblegen("idx", Promise.resolve(["w"])); welleGesetzt("idx", true);
    const vu = []; expect(await lz1222("idx", () => null, { nach: (an) => vu.push(an) })).toEqual(["w"]);
    expect(vu).toEqual([true]);
    oeffnen(); welleAblegen("idx", Promise.reject(new Error("weg"))); welleGesetzt("idx", false);
    await expect(lz1222("idx", () => null, { nach: (an) => vu.push(an) })).rejects.toThrow("weg");
    expect(vu).toEqual([true, false]);
  });
  it("rien posé (le drapeau n'a pas pu être lu) : rien n'est rejoué", async () => {
    oeffnen(); welleAblegen("idx", Promise.resolve([]));
    const vu = []; await lz1222("idx", () => null, { nach: (an) => vu.push(an) }); expect(vu).toEqual([]);
  });
  it("une promesse rejetée déposée n'est pas « non traitée » tant qu'App ne l'a pas prise", async () => {
    oeffnen(); welleAblegen("zust", Promise.reject(new Error("netz")));
    await new Promise((r) => setTimeout(r, 0));   // aucun unhandledrejection : le banc échouerait
    await expect(lz1222("zust", () => null)).rejects.toThrow("netz");
  });
  it("déconnexion : la vague est effacée", () => {
    oeffnen(); welleAblegen("sd", Promise.resolve(1)); welleVerwerfen();
    expect(lz1222("sd", () => "selbst")).toBe("selbst");
  });
  it("App a déjà commencé à lire elle-même : une vague tardive ne s'ouvre plus (rien en double)", () => {
    expect(lz1222("bereit", () => "selbst")).toBe("selbst");
    expect(appHatBegonnen()).toBe(true);
    expect(oeffnen()).toBe(null);
    welleVerwerfen();   // déconnexion : le compte suivant aura sa vague
    expect(oeffnen()).not.toBe(null);
  });
});

describe("perf:lage_zuerst_1222 — branchement", () => {
  const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
  const GATE = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
  const WELLE = readFileSync(new URL("../../lib/lageZuerst1222/ersteWelle.js", import.meta.url), "utf8");
  it("App.jsx reprend exactement six lectures de la 1re vague, et jamais `mig`", () => {
    const noms = [...APP.matchAll(/lz1222\("([a-z]+)"/g)].map((m) => m[1]);
    expect(noms).toEqual(["bereit", "idx", "sd", "lohn", "ui", "zust", "wochen"]);
    expect(APP).toMatch(/mig:\(\)=>\(brettMigrationErlaubt\(verlaufAkteur\(\)\)/);
    expect(APP).not.toMatch(/lz1222\("mig"/);
  });
  it("ersteWelle.js lance les mêmes lectures qu'App, avec les mêmes arguments", () => {
    for (const t of ["planungBackendBereit()", "flagge: globalDemoStatus", "index: () => planungRepository.listWeeks(), weltJetzt: istGlobalDemo",
      "stammdatenLesen()", "sGet(LOHN_KONFIG_KEY, {}), sGet(LOHN_KONDITIONEN_KEY, [])", "mitLokalerAnzeige(await sGet(\"app:ui\", null))",
      "bootZustandLesen(sGetViele)", "wochenLesen(fenster.sofort)", "wochenFenster(liste || [])"]) expect(WELLE).toContain(t);
    expect(APP).toContain("flaggeUndIndex({flagge:globalDemoStatus,");
    expect(APP).toContain("index:()=>planungRepository.listWeeks(),weltJetzt:istGlobalDemo");
    expect(APP).toContain("Promise.all([sGet(LOHN_KONFIG_KEY,{}),sGet(LOHN_KONDITIONEN_KEY,[])])");
    expect(APP).toContain("mitLokalerAnzeige(await sGet(\"app:ui\",null))");
    expect(APP).toContain("const fenster=wochenFenster(idx||[]);");
  });
  it("AuthGate : la vague part du profil Büro, sous la clé lue en toutes lettres (AUS : rien, l'import disparaît)", () => {
    expect(GATE).toContain('const LAGE_ZUERST_1222 = import.meta.env.VITE_PERF_LAGE_ZUERST_1222 === "an";');
    expect(GATE).toMatch(/if \(erg\.zustand === "ok"\) lageZuerstNachProfil1222\(data && data\.role, session\.user\.id\);/);
    expect(GATE).toContain("if (!LAGE_ZUERST_1222 || (MA_SCHLANK_AN && maSchlankFuer(role))) return;");
  });
  it("les modules de la brique lisent la clé en toutes lettres (l'objet env n'entre pas dans le paquet)", () => {
    const u = readFileSync(new URL("../../lib/lageZuerst1222/uebergabe.js", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "");
    expect(u.match(/import\.meta\.env[.\w]*/g)).toEqual(["import.meta.env.VITE_PERF_LAGE_ZUERST_1222"]);
    expect(WELLE).not.toMatch(/import\.meta\.env/);
  });
});
