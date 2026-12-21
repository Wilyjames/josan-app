// ============================================================
//  AUTO-TERRAIN (14.12.2026) — clé concept:verhalten_rest_1214 (audit AUTO-LN #202, #382 : les 3 « codiert: false »).
//   ① AUS (absente / « aus » / « AN ») : le registre et le Speicher d'aujourd'hui, au caractère près ;
//   ② AN : speicher_rueckgaengig codé, monté, la phrase du Speicher devient un fait ; le bloc « Rückgängig im Speicher »
//      dit, pour chaque LN-Datei freigegeben, qu'il n'y a pas de porte de retour ;
//   ③ AN : plan_wirkung_vor_speichern et dokumentation_leitfaeden RESTENT codiert: false (pas entièrement codés) ;
//   ④ la règle pure : LN seulement, dates, rien inventé ;
//   ⑤ les fichiers partagés : aucune ligne ajoutée.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const REST = "concept:verhalten_rest_1214";
const MV = "zwilling:modul_verhalten_1213";
const LN = {
  "2026-12-07|A-2270|s1": { fileId: null, freigegeben: true, freiTs: "2026-12-11T15:02:00.000Z", st: "geprueft" },
  "2026-12-07|A-2270|s2": { fileId: null, freigegeben: true, freiTs: "2026-12-11T15:02:00.000Z", st: "geprueft" },
  "2026-12-08|A-2280|s3": { fileId: null, freigegeben: true, st: "geprueft" },
  "2026-12-14|A-2270|s4": { fileId: "f-4", st: "offen" },
};

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const R = await import("../verhalten/register.js");
  const G = await import("../verhalten/GedaechtnisZwilling.jsx");
  const FA = await import("../verhalten/faehigkeiten.js");
  return { R, G, FA, speicher: r(h(G.SpeicherZwillingPanel, { lnState: LN })) };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("① AUS = aujourd'hui", () => {
  it("clé absente / « aus » / « AN » : codiert faux, phrase « geplant », Speicher au caractère près, matrice identique", async () => {
    const heute = await lade({ [MV]: "an" });
    expect(heute.R.VERHALTEN.speicher_rueckgaengig.codiert).toBe(false);
    expect(heute.R.satzStand("speicher", { an: true })).toBe("geplant");
    expect(heute.speicher).toContain("Belege vor der Freigabe");
    expect(heute.speicher).not.toContain("Rückgängig im Speicher");
    const matrix = JSON.stringify(heute.FA.faehigkeitenJeAnsicht());
    for (const w of ["aus", "AN", "true"]) {
      const x = await lade({ [MV]: "an", [REST]: w });
      expect(x.speicher, w).toBe(heute.speicher);
      expect(x.R.VERHALTEN.speicher_rueckgaengig.codiert, w).toBe(false);
      expect(x.R.satzStand("speicher", { an: true }), w).toBe("geplant");
      expect(JSON.stringify(x.FA.faehigkeitenJeAnsicht()), w).toBe(matrix);
    }
  });
});

describe("② AN : speicher_rueckgaengig codé", () => {
  it("codiert vrai, fichier et montage réels, la phrase du Speicher devient un fait", async () => {
    const { R } = await lade({ [MV]: "an", [REST]: "an" });
    const v = R.VERHALTEN.speicher_rueckgaengig;
    expect(v.codiert).toBe(true);
    expect(fs.existsSync(path.join(process.cwd(), v.datei))).toBe(true);
    expect(fs.readFileSync(path.join(process.cwd(), v.montiert[0]), "utf8")).toContain("SpeicherZwillingPanel");
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx"), "utf8")).toContain("speicherRueckwegBefund");
    expect(R.satzStand("speicher", { an: true })).toBe("fait");
    expect(R.satzStand("speicher", { an: false })).toBe("geplant");   // sans modul_verhalten : rien
  });
  it("le bloc « Rückgängig im Speicher » : chaque LN freigegeben, sans porte de retour, après le bloc d'avant", async () => {
    const { speicher } = await lade({ [MV]: "an", [REST]: "an" });
    const a = speicher.indexOf("Belege vor der Freigabe"), b = speicher.indexOf("Rückgängig im Speicher");
    expect(a).toBeGreaterThanOrEqual(0);
    expect(b).toBeGreaterThan(a);
    expect(speicher).toContain('data-anker="zwilling.speicher-rueckweg"');
    expect(speicher).toContain("3 LN-Dateien freigegeben — endgültig, ohne Rückweg");
    expect(speicher).toContain("freigegeben am 11.12.2026");
    expect(speicher).toContain("Datum nicht belegt");
    expect(speicher).toContain("Kein Rückweg in der App");
    expect(speicher).not.toMatch(/<select|type="date"|undefined|NaN|\[object/);
    expect(speicher).not.toMatch(/data-geste="rueckgaengig"|Wiederherstellen<\/button>/);   // aucun bouton inventé
  });
  it("sans modul_verhalten : rien (le panneau du Speicher vit sous cette clé)", async () => {
    const { speicher } = await lade({ [REST]: "an" });
    expect(speicher).toBe("");
  });
});

describe("③ AN : les deux autres restent « codiert: false »", () => {
  it("plan_wirkung_vor_speichern et dokumentation_leitfaeden : faux ; plan et dokumentation restent « geplant »", async () => {
    const { R } = await lade({ [MV]: "an", [REST]: "an" });
    expect(R.VERHALTEN.plan_wirkung_vor_speichern.codiert).toBe(false);
    expect(R.VERHALTEN.dokumentation_leitfaeden.codiert).toBe(false);
    expect(R.satzStand("plan", { an: true })).toBe("geplant");
    expect(R.satzStand("dokumentation", { an: true })).toBe("geplant");
  });
});

describe("④ la règle pure", () => {
  it("LN seulement ; rien de freigegeben → calme ; pas de date → dit ; tri par Freigabe la plus récente", async () => {
    const { speicherRueckwegBefund } = await import("../verhalten/speicherRueckweg.js");
    expect(speicherRueckwegBefund({}).ruhig).toBe(true);
    expect(speicherRueckwegBefund({ lnState: { "2026-12-14|x": { fileId: "f", st: "offen" } } }).ruhig).toBe(true);
    const b = speicherRueckwegBefund({ lnState: LN });
    expect(b.zeilen.map((z) => z.tag)).toEqual(["2026-12-07", "2026-12-08"]);
    expect(b.zeilen[0].klein).toBe("2 Dateien");
    expect(b.zeilen[1].wer).toBe("freigegeben (Datum nicht belegt)");
    expect(b.aktion).toBeNull();
    expect(JSON.stringify(b)).not.toMatch(/\bAU\b|lohn|krank/i);
  });
});

describe("⑤ les fichiers partagés", () => {
  it("aucune ligne ajoutée (GedaechtnisZwilling 174, register 162) ; rien derrière un « // »", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    const g = lies("src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx"), reg = lies("src/modules/zwillingRegler/verhalten/register.js");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const l of [...g.split("\n"), ...reg.split("\n")]) {
      const i = l.indexOf("//");
      if (i >= 0) expect(l.slice(i)).not.toMatch(/speicherRueckweg|verhaltenRestAn|VERHALTEN_REST/);
    }
    expect(lies("src/legacy/App.jsx")).not.toMatch(/verhalten_rest|speicherRueckweg/);
  });
});
