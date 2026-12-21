// Le surveillant de scripts (scripts/paie-garde.wache.mjs) et son mode « laden » (C 19.12.2026, décision COORD 08:00Z / 08:05Z).
// Sur un FAUX module au nom de paie (lohnAttrappe.mjs, dans un dossier temporaire) : aucune vraie paie n'est touchée.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const WACHE = resolve("scripts/paie-garde.wache.mjs");
const dir = mkdtempSync(join(tmpdir(), "paie-wache-laden-"));
writeFileSync(join(dir, "lohnAttrappe.mjs"), "export const x = 42;\n");
writeFileSync(join(dir, "probe.mjs"), [
  'import fs from "node:fs";',
  'try { const m = await import("./lohnAttrappe.mjs"); console.log("IMPORT=" + m.x); } catch (e) { console.log("IMPORT=REFUS"); }',
  'try { fs.readFileSync(new URL("./lohnAttrappe.mjs", import.meta.url)); console.log("LESEN=OK"); } catch (e) { console.log("LESEN=REFUS"); }',
].join("\n"));
const lauf = (modus) => {
  const env = { ...process.env }; delete env.NODE_OPTIONS; if (modus) env.PAIE_GARDE_MODUS = modus; else delete env.PAIE_GARDE_MODUS;
  return execFileSync(process.execPath, ["--import", WACHE, join(dir, "probe.mjs")], { encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] });
};

describe("surveillant de paie : mode par défaut et mode laden", () => {
  it("par défaut : le chargeur de modules ET la lecture explicite sont refusés", () => {
    const out = lauf(null);
    expect(out).toMatch(/IMPORT=REFUS/);
    expect(out).toMatch(/LESEN=REFUS/);
  });
  it("laden : le chargeur de modules est toléré (et compté), la lecture explicite reste refusée (contre-épreuve)", () => {
    const out = lauf("laden");
    expect(out).toMatch(/IMPORT=42/);
    expect(out).toMatch(/LESEN=REFUS/);
  });
});
