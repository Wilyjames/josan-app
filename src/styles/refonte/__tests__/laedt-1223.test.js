// 23.12.2026 — jede Stil-Datei der Refonte lädt. Ein Backtick in einem Kommentar beendet den Text : « x.side is not a function », und die App bleibt weiss.
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
const ORT = join(process.cwd(), "src/styles/refonte");
describe("Stil-Dateien der Refonte", () => {
  it.each(readdirSync(ORT).filter((f) => f.endsWith(".js")))("%s lädt und gibt Text", async (f) => {
    const texte = Object.values(await import(/* @vite-ignore */ join(ORT, f))).filter((x) => typeof x === "string"); expect(texte.every((t) => !/undefined|NaN/.test(t.slice(0, 200)))).toBe(true);
  });
});
