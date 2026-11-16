// 07.11.2026 · T2-k — le Takt de l'auto-relance (Entscheid A, 23pv) : un seul job,
// */15, le bon nom, idempotent (unschedule avant schedule), la fonction de 203000.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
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
  it("vient après la fonction, et aucune autre migration ne planifie ce nom", () => {
    expect("20261108203050" > "20261108203000").toBe(true);
    const autres = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql") && !f.startsWith("20261108203050"))
      .filter((f) => fs.readFileSync(path.join(MIG, f), "utf8").includes("team-anforderung-auto-erinnern"));
    expect(autres).toEqual([]);
  });
});
