// PARCOURS 068 — joue un scénario de la sonde (build local + monde de banc + Playwright) et rend son ERGEBNIS.
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
const HIER = path.join(process.cwd(), "src/__tests__/parcours-068-1111");
export function spielen(szenario, ...flags) {
  // M1.c-stat (11.11.2026) : vitest pose NODE_ENV=test ; le build de la sonde fait alors 274 fichiers d'assets et le garde k4-asset-grenze (max 140) le refuse —
  // le banc ne passait que si le dist existait déjà. La sonde construit le build de PROD : elle reçoit NODE_ENV=production, sans les variables de vitest.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST/.test(k)));
  const r = spawnSync(process.execPath, [path.join(HIER, "sonde.mjs"), path.join(HIER, szenario), ...flags], { encoding: "utf8", timeout: 540000, env: { ...env, NODE_ENV: "production", TZ: "Europe/Berlin" } });
  const zeile = String(r.stdout || "").split("\n").find((z) => z.startsWith("ERGEBNIS "));
  if (!zeile) throw new Error("Sonde ohne Ergebnis (code " + r.status + "): " + String(r.stdout || "").slice(-800) + String(r.stderr || "").slice(-800));
  return JSON.parse(zeile.slice(9));
}
