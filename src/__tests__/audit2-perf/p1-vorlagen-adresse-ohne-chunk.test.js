// ============================================================
//  audit2 perf P1 · 10.11.2026 — L'ADRESSE D'UN FORMULAIRE ORIGINAL N'EST PLUS UN FICHIER À PART.
//  Avant : `import("….pdf?url")` — le build émettait, par formulaire, un chunk de 60 octets
//  (« var e=`/assets/lnw-fwd-….pdf`;export{e as default} ») : quatre fichiers de plus sous assets/
//  (140 = la borne MAX_ASSETS de public/sw.js), et un aller-retour de plus avant chaque PDF —
//  hors ligne, un fichier de plus qui devait déjà être au cache.
//  Maintenant : `new URL("….pdf", import.meta.url).href`, que Vite remplace au build par l'adresse
//  hachée, dans le chunk du chargeur lui-même. Mesuré : 140 → 136 fichiers sous assets/.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const QUELLE = readFileSync(new URL("../../lib/dokument/original/laden.js", import.meta.url), "utf8");
const code = QUELLE.split("\n").filter((z) => !/^\s*\/\//.test(z)).join("\n");

describe("audit2 perf P1 — les quatre originaux, sans chunk d'adresse", () => {
  it("aucun import() d'un « .pdf?url » dans le chargeur", () => {
    expect(code).not.toMatch(/import\(\s*["'][^"']+\.pdf\?url["']\s*\)/);
  });
  it("les quatre formulaires sont nommés par new URL(…, import.meta.url), et le fichier existe", () => {
    const pfade = [...code.matchAll(/new URL\("([^"]+\.pdf)", import\.meta\.url\)\.href/g)].map((m) => m[1]);
    expect(pfade.length).toBe(4);
    for (const p of pfade) expect(existsSync(new URL(p, new URL("../../lib/dokument/original/laden.js", import.meta.url))), p).toBe(true);
  });
  it("le chargeur du réseau reçoit toujours { default: adresse }", async () => {
    expect(code).toMatch(/const modul = await adresse\(\);\s*\n\s*const antwort = await fetch\(modul\.default\);/);
  });
});
