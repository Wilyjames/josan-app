// ============================================================
//  audit2 restes R6 (10.11.2026) — `npx eslint src/modules/dokumentation/
//  repository.js` : une erreur `no-useless-assignment` (« let stueck = null »
//  dans le dépôt de la pièce d'archive).
//
//  CE QUE LE CONSTAT CACHAIT : rien. Le `null` initial n'était jamais lu — la
//  première ligne du `try` pose `stueck` (les octets reçus, ou null), et le
//  `catch` pose son propre `null` (une pièce qu'on n'a pas pu dessiner ne se
//  dépose pas ; l'entrée d'archive, elle, s'écrit quand même). Le défaut était
//  le seul initialiseur mort ; il part, la logique reste ligne pour ligne.
//
//  Le banc : ① le fichier passe la règle, avec la configuration du dépôt ;
//  ② les trois poses qui COMPTENT sont toujours là (try, redessin, catch) et
//  le dépôt reste gardé par `if (stueck)`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const DATEI = fileURLToPath(new URL("../repository.js", import.meta.url));
const WURZEL = fileURLToPath(new URL("../../../../", import.meta.url));

describe("R6 — dokumentation/repository.js", () => {
  it("① plus aucune erreur ESLint (dont no-useless-assignment) avec la configuration du dépôt", async () => {
    const [r] = await new ESLint({ cwd: WURZEL }).lintFiles([DATEI]);
    expect(r.messages.filter((m) => m.severity === 2).map((m) => `${m.line}: ${m.ruleId}`)).toEqual([]);
  }, 120000);

  it("② la pièce : posée dans le try, redessinée si besoin, annulée dans le catch, déposée seulement si elle existe", () => {
    const s = readFileSync(DATEI, "utf8");
    const i = s.indexOf("    let stueck;");
    expect(i, "déclarée sans valeur morte").toBeGreaterThan(0);
    const bloc = s.slice(i, s.indexOf("await saveFile(dateiId", i));
    expect(bloc).toContain("stueck = datei && datei.data && nummerVon(dok) ? datei : null;");
    expect(bloc).toContain("stueck = await pdfDatenUrl(dokMitNummer);");
    expect(bloc).toMatch(/catch \(e\) \{\n\s+console\.warn\("\[dokumentation\] Pièce nicht abgelegt", e\);\n\s+stueck = null;\n\s+\}/);
    expect(bloc).toContain("    if (stueck) {");
    expect((s.match(/\blet stueck\b/g) || []).length).toBe(1);
  });
});
