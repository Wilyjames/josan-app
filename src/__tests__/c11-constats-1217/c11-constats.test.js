// C11 (17.12.2026) — les trois constats de C10, vérifiés.
// ① hotfixHebelBeleg1215 l.146 (b.text) : PAS un défaut — le lecteur hebelBelegLesen1215.js pose `text` (aktionLabel) ;
//    ce banc l'épingle, rien n'est changé dans le code.
// ② gestenBruecke.netzZusatz : une ligne de signal sans `grenze` ne lève plus (même texte quand grenze est là).
// ③ scripts/audit-1216/messung-vitesse.mjs : toute requête qui lit des lignes ou un texte de requête filtre « lohn ».
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";

describe("C11 · constats de C10", () => {
  it("① le lecteur du levier pose le texte de l'action (b.text existe)", async () => {
    const { hebelBelegLesen } = await import("../../modules/zwillingRegler/q1Konzept/hebelBelegLesen1215.js");
    const gestartet = "2026-12-14T09:00:00Z";
    const r = await hebelBelegLesen({ view: "ln" }, gestartet, { jetzt: new Date("2026-12-15T09:00:00Z"),
      lesen: async () => [{ domaene: "ln", aktion: "ln_vorbereitet", ts: "2026-12-14T10:00:00Z" }] });
    expect(r.art).toBe("beleg");
    expect(typeof r.beleg.text).toBe("string");
    expect(fs.readFileSync("src/modules/zwillingRegler/q1Konzept/hebelBelegLesen1215.js", "utf8")).toMatch(/beleg: \{ \.\.\.b, text \}/);
  });

  it("② netzZusatz : signal sans grenze → aucune exception, « Höchstens Stufe 0 … (Schutz) »", async () => {
    vi.resetModules();
    vi.doMock("../../modules/tagesbericht/netzSteuerung.js", async (orig) => ({ ...(await orig()),
      steuerungElemente: () => ({ signale: [{ element: "ln_fehlt", grenze: null }, { element: "mit", grenze: { max: 1, text: "max. Stufe 1 (Schutz)" } }] }) }));
    const { netzZusatz } = await import("../../modules/planspiel1215/host/gestenBruecke.js");
    const ohne = netzZusatz("sig.ln_fehlt", { verlauf: {}, an: true });
    expect(ohne).toHaveLength(1);
    expect(ohne[0].regeln[1]).toBe("Höchstens Stufe 0 für dieses Signal (Schutz).");
    const mit = netzZusatz("sig.mit", { verlauf: {}, an: true });
    expect(mit[0].regeln[1]).toBe("Höchstens Stufe 1 für dieses Signal (max. Stufe 1 (Schutz)).");
    expect(netzZusatz("sig.mit", { verlauf: {}, an: false })).toEqual([]);
    vi.doUnmock("../../modules/tagesbericht/netzSteuerung.js");
  });

  it("③ messung-vitesse : chaque requête qui lit des lignes ou un texte de requête exclut « lohn »", async () => {
    const { ABFRAGEN } = await import("../../../scripts/audit-1216/messung-vitesse.mjs");
    // métadonnées seules (tailles, réglages, définitions d'index, noms de déclencheurs, comptes globaux) : aucun contenu lu
    const NUR_META = ["stats_seit", "db_groesse", "cache_treffer", "notif_indexe", "fakten_trigger", "realtime_groesse", "einstellungen", "realtime"];
    for (const [name, sql] of Object.entries(ABFRAGEN)) {
      if (NUR_META.includes(name)) { expect(sql, name).not.toMatch(/\bfrom\s+(public\.app_state|extensions\.pg_stat_statements\b(?!_info)|cron\.job_run_details|realtime\.messages|pg_stat_activity)\b/); continue; }
      expect(sql, name).toMatch(/lohn/);
    }
  });
});
