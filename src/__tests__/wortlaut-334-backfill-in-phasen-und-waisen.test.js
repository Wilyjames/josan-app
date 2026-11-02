// ============================================================
//  01.10.2026 · Wortlaut 310 et Wortlaut 334 — DEUX CORRECTIONS D'APPLICATION
//  DU PLAN-42 (fiches 25 et 29), prouvées hors navigateur.
//
//  ① Le remplissage des tables se joue phase par phase : « alle » en un seul
//    appel dépassait le délai du serveur.
//  ② Les magasins de traces ne font plus renaître des chantiers orphelins.
//
//  Banc d'unité. Aucun écran n'est dit vu : la preuve d'écran est la séquence
//  finale de la campagne, sur le staging.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { backfillInPhasen, statsVereinen, BACKFILL_PHASEN } from "../modules/diagnose/backfill.js";
import { SPUR_SPEICHER, QUELLEN_FUER_WAISEN, waisenEindeutig } from "../lib/baustelleCascade.js";
import { BACKUP_KEYS } from "../lib/backup.js";

describe("334 ① le remplissage des tables, phase par phase", () => {
  it("six appels, un par phase, dans l'ordre ; jamais « alle »", async () => {
    const appels = [];
    const r = await backfillInPhasen(async (phase) => { appels.push(phase); return { data: { stats: { [`p${phase}`]: phase } }, error: null }; });
    expect(appels).toEqual([1, 2, 3, 4, 5, 6]);
    expect(BACKFILL_PHASEN).toEqual([1, 2, 3, 4, 5, 6]);
    expect(r).toMatchObject({ ok: true, phase: 6, fehler: null });
    expect(r.stats).toEqual({ p1: 1, p2: 2, p3: 3, p4: 4, p5: 5, p6: 6 });
  });
  it("les compteurs de même nom s'additionnent d'une phase à l'autre", () => {
    expect(statsVereinen({ zeilen: 10, tabelle: "a" }, { zeilen: 5, tabelle: "b", neu: 1 })).toEqual({ zeilen: 15, tabelle: "b", neu: 1 });
    expect(statsVereinen(null, { zeilen: 3 })).toEqual({ zeilen: 3 });
  });
  it("la première phase qui échoue ARRÊTE, se nomme, et rend ce qui a été atteint", async () => {
    const appels = [];
    const r = await backfillInPhasen(async (phase) => {
      appels.push(phase);
      if (phase === 3) return { data: { error: "WORKER_RESOURCE_LIMIT", stats: { p3: 1 } }, error: null };
      return { data: { stats: { [`p${phase}`]: 1 } }, error: null };
    }, { fehlerText: (e, d) => (d && d.error) || String(e) });
    expect(appels).toEqual([1, 2, 3]);
    expect(r).toMatchObject({ ok: false, phase: 3, fehler: "WORKER_RESOURCE_LIMIT" });
    expect(r.stats).toEqual({ p1: 1, p2: 1, p3: 1 });
  });
  it("un appel qui LÈVE est un échec nommé, pas une promesse rejetée", async () => {
    const r = await backfillInPhasen(async (phase) => { if (phase === 2) throw new Error("réseau coupé"); return { data: { stats: {} }, error: null }; });
    expect(r).toMatchObject({ ok: false, phase: 2 });
    expect(r.fehler).toContain("réseau coupé");
  });
  it("source : l'écran n'appelle plus la fonction avec « alle »", () => {
    const quelle = readFileSync(new URL("../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    const i = quelle.indexOf("const backfillStarten");
    expect(i).toBeGreaterThan(0);
    const bloc = quelle.slice(i, quelle.indexOf("setBfBusy(false);", i));
    expect(bloc).toContain("backfillInPhasen");
    expect(bloc).not.toMatch(/phase:\s*"alle"/);
  });
});

describe("334 ② les traces ne font pas renaître un chantier orphelin", () => {
  it("les cinq magasins de traces sortent du ramassage, et eux seuls", () => {
    expect(SPUR_SPEICHER).toEqual(["state:eventlog", "state:eventlog_archiv", "state:kaskade_journal",
      "state:baustelle_delete_audit", "state:dokumentationen"]);
    for (const k of SPUR_SPEICHER) {
      expect(BACKUP_KEYS, `${k} n'est plus une clé de sauvegarde : retirer l'exclusion`).toContain(k);
      expect(QUELLEN_FUER_WAISEN).not.toContain(k);
    }
    // 08.10.2026 · chaîne 14, clause 480 : le compteur de l'archive par
    // tranches (`state:eventlog_archiv_stand`) est entré dans la sauvegarde.
    // Il vit sous `state:eventlog_archiv_`, la famille que baustelleCascade.js
    // sort du ramassage par préfixe (IST_SPUR) : un compteur ne nomme aucun
    // chantier. Il sort donc aussi, et lui seul en plus des cinq.
    const familie = BACKUP_KEYS.filter((k) => k.startsWith("state:eventlog_archiv_"));
    expect(familie).toEqual(["state:eventlog_archiv_stand"]);
    expect(QUELLEN_FUER_WAISEN).not.toContain("state:eventlog_archiv_stand");
    expect(QUELLEN_FUER_WAISEN.length).toBe(BACKUP_KEYS.length - SPUR_SPEICHER.length - familie.length);
  });
  it("les magasins qui PORTENT des données de chantier restent balayés", () => {
    for (const k of ["state:fuhrpark", "state:material", "state:fuelreq", "state:unterkunft"]) {
      if (BACKUP_KEYS.includes(k)) expect(QUELLEN_FUER_WAISEN).toContain(k);
    }
  });
  it("un chantier écrit de deux façons ne compte qu'une fois", () => {
    expect(waisenEindeutig(["BE-EL1 Probebaustelle", "be-el1 probebaustelle", "", null, "Hanau Nord"]))
      .toEqual(["BE-EL1 Probebaustelle", "Hanau Nord"]);
  });
});
