// Les paquets déployés se chargent vraiment, comme sur le serveur (26.12.2026) : --pruefen dit seulement qu'ils sont à jour, pas qu'ils démarrent.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
const laden = (name) => JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e",
  `const m = await import(${JSON.stringify(new URL(`../../../supabase/functions/${name}/rechner.gen.js`, import.meta.url).href)}); console.log(JSON.stringify(Object.keys(m).filter((k) => typeof m[k] === "function")));`],
{ cwd: fileURLToPath(new URL("../../..", import.meta.url)), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { PATH: process.env.PATH } }));
describe("les paquets du serveur démarrent", () => {
  it("zwilling-nacht", () => { expect(laden("zwilling-nacht")).toEqual(expect.arrayContaining(["nachtLauf", "nachtMessen"])); });
  it("zwilling-ersatz", () => { expect(laden("zwilling-ersatz").length).toBeGreaterThan(0); });
});
