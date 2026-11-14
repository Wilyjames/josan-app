// LOCAL, NON COMMITÉ (M2.nav37, 14.11) : captures des interrupteurs du 38, AUS puis EIN, 390/1440, clair/sombre.
import { it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
it("captures 38", () => {
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" };
  const a = execFileSync(process.execPath, [path.join("src", "__tests__", "allumage-37-rendu", "rendu-38-lokal.mjs"), "--dist", process.env.R38_DIST, "--bilder", process.env.R38_BILDER, "--saetze", process.env.R38_SAETZE, "--breiten", process.env.R38_BREITEN || "390,1440", "--schemen", process.env.R38_SCHEMEN || "light,dark", ...(process.env.R38_NEU ? ["--neu-bauen"] : [])], { env, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "inherit"] });
  const z = a.split("\n").find((l) => l.startsWith("ERGEBNIS "));
  expect(!!z).toBe(true);
  fs.writeFileSync(path.join(process.env.R38_BILDER, "mesures.json"), z.slice(9));
}, 7000000);
