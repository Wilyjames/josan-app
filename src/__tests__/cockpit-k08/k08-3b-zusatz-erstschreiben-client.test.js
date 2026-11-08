// K3-COCKPIT-08 · K08.3b — ② der Client : nach einem REST-Refus (42501/403) auf
// einen Teil-Schlüssel, den die Sitzung NICHT ganz gelesen hat, schreibt `set`
// über app_state_eigen_schreiben. Ein ganz gelesener Schlüssel und ein Schlüssel
// ohne Part behalten ihren Refus. Siehe k08-3b-zusatz-erstschreiben-pglite.test.js.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const kv = await import("../../lib/kvEigen.js");
const SB = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const refus = Object.assign(new Error("new row violates row-level security policy for table \"app_state\""), { code: "42501", status: 403 });

describe("K08.3b ② teilRueckfall", () => {
  it("die Regel existiert", () => { expect(typeof kv.teilRueckfall).toBe("function"); });
  it("Teil-Schlüssel, nicht ganz gelesen, REST-Refus → über die Part", () => {
    expect(kv.teilRueckfall("state:zeitbefunde", refus, { da: false, v: null })).toBe(true);
    expect(kv.teilRueckfall("state:zeitbefunde", refus, undefined)).toBe(true);
    expect(kv.teilRueckfall("state:zeitbefunde", { code: "PGRST", status: 403 }, null)).toBe(true);
  });
  it("ganz gelesen, Schlüssel ohne Part, anderer Fehler → der Refus bleibt", () => {
    expect(kv.teilRueckfall("state:zeitbefunde", refus, { da: true, v: 4 })).toBe(false);
    expect(kv.eigenSchluessel("state:lohnsaetze")).toBe(false);
    expect(kv.teilRueckfall("state:lohnsaetze", refus, { da: false })).toBe(false);
    expect(kv.teilRueckfall("state:zeitbefunde", Object.assign(new Error("netz"), { status: 0 }), { da: false })).toBe(false);
    const kol = Object.assign(new Error("Kollision: state:zeitbefunde"), { kollision: true });
    expect(kv.teilRueckfall("state:zeitbefunde", kol, { da: false })).toBe(false);
  });
  it("supabase.js verdrahtet die Regel um `set`, am Dateiende", () => {
    const i = SB.lastIndexOf("SUPABASE_SPEICHER.set = async function set(");
    expect(i).toBeGreaterThan(SB.indexOf("const eintragSet = SUPABASE_SPEICHER.set;"));
    const teil = SB.slice(i, i + 900);
    expect(teil).toContain("teilRueckfall(key, e, erwartung)");
    expect(teil).toContain("eigenSchreiben(");
  });
});
