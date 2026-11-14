import { it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path"; import os from "node:os";
const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "a7-dist"); const BILDER = process.env.A7_BILDER || path.join(TMP, "a7-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vr-a7.mjs");
it("A7 captures", () => {
  let erst = true; const res = [];
  for (const [b, d] of [[390, "0"], [390, "1"], [1440, "0"], [1440, "1"]]) {
    const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--ein", ...(erst ? ["--neu-bauen"] : [])],
      { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin", A7_BREITE: String(b), A7_DUNKEL: d }, encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
    erst = false; res.push([b, d, (aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")) || "").length]);
  }
  console.log("A7", JSON.stringify(res)); expect(res.length).toBe(4);
}, 7200000);
