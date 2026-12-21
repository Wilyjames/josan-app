// PARCOURS 068 — joue un scénario de la sonde (build local + monde de banc + Playwright) et rend son ERGEBNIS.
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
const HIER = path.join(process.cwd(), "src/__tests__/preuves-1111");
export function spielen(szenario, ...flags) {
  const r = spawnSync(process.execPath, [path.join(HIER, "p068-sonde.mjs"), path.join(HIER, "p068-" + szenario), "--dist", path.join(process.env.BANK_TMP || process.env.TMPDIR || "/tmp", "josan-p068-dist-" + szenario.replace(/\W+/g, "-")), ...flags], { encoding: "utf8", timeout: 540000, env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$/.test(k))), TZ: "Europe/Berlin" } });
  const zeile = String(r.stdout || "").split("\n").find((z) => z.startsWith("ERGEBNIS "));
  if (!zeile) throw new Error("Sonde ohne Ergebnis (code " + r.status + "): " + String(r.stdout || "").slice(-800) + String(r.stderr || "").slice(-800));
  return JSON.parse(zeile.slice(9));
}
