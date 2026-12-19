// 07.11.2026 · T2-k — le Takt de l'auto-relance (Entscheid A, 23pv) : un seul job,
// */15, le bon nom, idempotent (unschedule avant schedule), la fonction de 203000.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const MIG = path.join(process.cwd(), "supabase/migrations");
const TAKT = fs.readFileSync(path.join(MIG, "20261108203050_team_anforderungen_auto_erinnern_takt.sql"), "utf8");
const code = TAKT.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");

describe("T2-k · Takt team-anforderung-auto-erinnern", () => {
  it("planifie */15 la fonction serveur, sous le nom décidé", () => {
    expect(code).toMatch(/cron\.schedule\('team-anforderung-auto-erinnern', '\*\/15 \* \* \* \*',\s*\$job\$select public\.team_anforderung_auto_erinnern\(\)\$job\$\)/);
  });
  it("idempotent : unschedule du même nom AVANT schedule, et seulement s'il existe", () => {
    const u = code.indexOf("cron.unschedule('team-anforderung-auto-erinnern')");
    expect(u).toBeGreaterThan(0);
    expect(u).toBeLessThan(code.indexOf("cron.schedule("));
    expect(code).toContain("from cron.job where jobname = 'team-anforderung-auto-erinnern'");
  });
  it("vient après la fonction ; seule 20261216300000 (signale_v2) touche aussi ce nom — décision du 17.12 : clé concept:signale_v2_1216 AN → '3 * * * *', AUS → */15 de 203050", () => {
    expect("20261108203050" > "20261108203000").toBe(true); const SV2 = "20261216300000_signale_v2.sql"; const sv2 = fs.readFileSync(path.join(MIG, SV2), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    const autres = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql") && !f.startsWith("20261108203050") && f !== SV2).filter((f) => fs.readFileSync(path.join(MIG, f), "utf8").includes("team-anforderung-auto-erinnern"));
    expect(autres, "toute autre migration qui touche ce job").toEqual([]); expect(sv2).toMatch(/signale_v2_cron_takt \(job, schedule, grund\) values\s*\('team-anforderung-auto-erinnern', '3 \* \* \* \*'/);
    expect(sv2).toMatch(/function public\.signale_v2_cron_anwenden\(\)[\s\S]*?if not public\.signale_v2_an\(\) then raise exception/); expect(sv2).toMatch(/function public\.signale_v2_cron_zurueck\(\)/); expect(sv2).toContain("'concept:signale_v2_1216'");   // AUS : zurueck rend */15 (signale_v2_cron_vorher)
  });
});
