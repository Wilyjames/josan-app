// Chef, 23.12.2026 : « Planspiel » ne se lit plus nulle part dans l'app, l'outil s'appelle « Leitwerk ». Un nouveau texte avec l'ancien mot rend ce banc rouge : node scripts/name-leitwerk.mjs --schreiben
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const WURZEL = join(import.meta.dirname, "..", "..");

describe("le nom « Leitwerk »", () => {
  it("aucun texte lisible de l'app ne dit encore l'ancien nom", () => {
    let aus = "";
    try { aus = execFileSync("node", ["scripts/name-leitwerk.mjs", "--alles"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1e8 }); } catch (e) { aus = String(e.stdout || e.message); }
    const rest = aus.split("\n").filter((z) => z.startsWith("neu | ") && !/__tests__|\.test\./.test(z));
    expect(rest).toEqual([]);
    expect(aus).toMatch(/davon 0 in der App/);
  }, 90000);
});
