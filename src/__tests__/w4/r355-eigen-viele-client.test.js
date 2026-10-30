// ============================================================
//  R3.5.5 · EXT-27 · H4 (28.10.2026) — DER CLIENT LIEST DIE PARTS GEBÜNDELT.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390, 8b5fefa15) : je
//  Part ein `rpc/app_state_eigen_lesen` (8 + 25 beim Boot), 10 Wellen.
//   ① N Part-Schlüssel → EIN Aufruf `app_state_eigen_viele_lesen` (≤ 64 je
//     Aufruf : 70 → 2) ; Nicht-Part-Schlüssel fragen gar nicht ;
//   ② je Schlüssel dieselbe Form wie eigenLesen ({value, version, da}) bzw.
//     null ; `quelle_fehlt` meldet wie einzeln ;
//   ③ Server ohne die neue Tür (PGRST202/404) : Rückfall auf Einzelaufrufe,
//     und danach direkt einzeln (kein zweiter Fehlversuch) ;
//   ④ ein echter Fehler kommt beim Aufrufer an ;
//   ⑤ supabase.js#getViele nutzt die Bündelung (statt N × eigenTeil).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { eigenVieleLesen, quelleFehltListe, quelleWiederDa, _eigenVieleVergessen } from "../../lib/kvEigen.js";

const client = (antwort) => { const rpc = vi.fn(async (name, args) => antwort(name, args)); return { rpc }; };
beforeEach(() => { _eigenVieleVergessen(); quelleWiederDa("state:msgs"); });

describe("R3.5.5 · H4 : eigenVieleLesen", () => {
  it("① ein Aufruf für N Parts, ≤ 64 je Aufruf, Fremde fragen nicht", async () => {
    const c = client((name, { p_keys }) => ({ data: Object.fromEntries(p_keys.map((k) => [k, { value: "[]", version: 3 }])), error: null }));
    const keys = Array.from({ length: 70 }, (_, i) => "plan:week:w" + i);
    const r = await eigenVieleLesen(c, [...keys, "state:conf"]);
    expect(c.rpc).toHaveBeenCalledTimes(2);
    expect(c.rpc.mock.calls.map(([n, a]) => [n, a.p_keys.length])).toEqual([["app_state_eigen_viele_lesen", 64], ["app_state_eigen_viele_lesen", 6]]);
    expect(Object.keys(r)).toHaveLength(70);
    expect(r["state:conf"]).toBeUndefined();
  });

  it("② Form wie eigenLesen ; null bleibt null ; quelle_fehlt meldet", async () => {
    const c = client(() => ({ data: { "state:msgs": { value: "[1]", version: "7", quelle_fehlt: true }, "state:ln": null, "state:psaq": { value: null, version: 1 } }, error: null }));
    const r = await eigenVieleLesen(c, ["state:msgs", "state:ln", "state:psaq"]);
    expect(r).toEqual({ "state:msgs": { value: "[1]", version: 7, da: true }, "state:ln": null, "state:psaq": null });
    expect(quelleFehltListe()).toContain("state:msgs");
  });

  it("③ ohne neue Tür : Rückfall einzeln, danach direkt einzeln", async () => {
    const c = client(() => ({ data: null, error: { code: "PGRST202" }, status: 404 }));
    const einzeln = vi.fn(async (k) => ({ value: k, version: 1, da: true }));
    expect(await eigenVieleLesen(c, ["state:msgs", "state:ln"], { einzeln })).toEqual({ "state:msgs": { value: "state:msgs", version: 1, da: true }, "state:ln": { value: "state:ln", version: 1, da: true } });
    expect(c.rpc).toHaveBeenCalledTimes(1);
    await eigenVieleLesen(c, ["state:psaq"], { einzeln });
    expect(c.rpc).toHaveBeenCalledTimes(1);
    expect(einzeln).toHaveBeenCalledTimes(3);
  });

  it("④ echter Fehler : beim Aufrufer", async () => {
    const c = client(() => ({ data: null, error: { code: "57014", message: "timeout" }, status: 500 }));
    await expect(eigenVieleLesen(c, ["state:msgs"], { mitStatus: (e) => Object.assign(new Error(e.message), { code: e.code }) })).rejects.toMatchObject({ code: "57014" });
  });

  it("⑤ supabase.js#getViele bündelt", () => {
    const SRC = fs.readFileSync(path.join(process.cwd(), "src/supabase.js"), "utf8");
    expect(SRC).toMatch(/import \{ eigenSchluessel, eigenGedaechtnis, eigenLesen, eigenSchreiben, eigenVieleLesen \} from "\.\/lib\/kvEigen\.js";/);
    expect(SRC).toMatch(/const teile = await (vorabNehmen\(.*\(\) => )?eigenVieleLesen\(supabase, offen,/);   // W2-k 01-B6 (30.10.) : gebündelt, auch wenn der Teil vorab startet (lib/teilVorab.js)
    expect(SRC).not.toContain("await Promise.all(liste.filter((k) => !aus[k] && eigenSchluessel(k)).map(async (k) => { const t = await eigenTeil(k, sig);");
  });
});
