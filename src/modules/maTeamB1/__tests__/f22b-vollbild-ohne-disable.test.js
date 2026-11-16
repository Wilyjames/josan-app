// ============================================================
//  t-mateam · F22b (A.q-f22b, 11.11) — TeamVollbild.jsx:41 `react-refresh/only-export-components`.
//  Règle F22b : aucune règle désactivée (pas d'« eslint-disable »), comportement inchangé.
//  La correction : le hook (état, borne 1024, sessionStorage, Échap) vit dans useTeamVollbild.js ;
//  TeamVollbild.jsx n'exporte plus que le composant du bouton.
//  ① les deux fichiers passent ESLint avec la configuration du dépôt ;
//  ② aucun « eslint-disable » dans les deux ;
//  ③ TeamMaB1 prend le hook dans le fichier .js, un seul appel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const M = fileURLToPath(new URL("../", import.meta.url));
const WURZEL = fileURLToPath(new URL("../../../../", import.meta.url));
const KNOPF = M + "TeamVollbild.jsx";
const HAKEN = M + "useTeamVollbild.js";

describe("F22b — Team MA Vollbild sans règle désactivée", () => {
  it("① plus aucune erreur ESLint dans le bouton et dans le hook", async () => {
    expect(existsSync(HAKEN), "useTeamVollbild.js existe").toBe(true);
    const rs = await new ESLint({ cwd: WURZEL }).lintFiles([KNOPF, HAKEN]);
    expect(rs.flatMap((r) => r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.split("/").pop()}:${m.line} ${m.ruleId}`))).toEqual([]);
  }, 120000);
  it("② aucune règle désactivée", () => {
    expect(readFileSync(KNOPF, "utf8")).not.toMatch(/eslint-disable/);
    expect(existsSync(HAKEN) ? readFileSync(HAKEN, "utf8") : "").not.toMatch(/eslint-disable/);
  });
  it("③ TeamMaB1 prend le hook dans useTeamVollbild.js", () => {
    const b1 = readFileSync(M + "TeamMaB1.jsx", "utf8");
    expect(b1).toContain('import { useTeamVollbild } from "./useTeamVollbild.js";');
    expect(readFileSync(KNOPF, "utf8")).not.toMatch(/export function useTeamVollbild/);
  });
});
