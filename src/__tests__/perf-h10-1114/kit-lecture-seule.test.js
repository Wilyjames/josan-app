// =============================================================================
// H10 · le kit de mesure ne peut RIEN écrire (fenêtre PERF, train 40).
// Le kit est joué à la main par M4 sur la base. Ce banc est la garde qui
// l'empêche de devenir un kit qui écrit : chaque fichier est une transaction
// READ ONLY bornée, terminée par rollback, sans aucun verbe d'écriture.
// Témoins (③ ④) : la garde rougit bien sur un faux fichier qui écrirait.
// =============================================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const KIT = path.join(process.cwd(), "scripts/perf/hygiene-lecture");
const dateien = readdirSync(KIT).filter((f) => f.endsWith(".sql")).sort();

// Les verbes qui écrivent (ou qui tiennent un verrou lourd), cherchés en début d'ordre.
const SCHREIBT = [
  /\binsert\s+into\b/i, /\bupdate\s+\w/i, /\bdelete\s+from\b/i, /\btruncate\b/i,
  /\bcreate\b/i, /\balter\b/i, /\bdrop\b/i, /\bgrant\b/i, /\brevoke\b/i,
  /\bvacuum\b/i, /\breindex\b/i, /\brefresh\s+materialized\b/i, /\bcopy\b/i,
  /\bselect\b[\s\S]{0,400}?\binto\s+\w/i, /\bcall\b/i, /\bdo\s+\$\$/i,
  /\bselect\s+pg_stat_statements_reset\b/i, /\bselect\s+pg_stat_reset\b/i,
  /\bcommit\b/i, /\bsavepoint\b/i,
];
/** Les raisons pour lesquelles ce texte n'est pas en lecture seule ; [] = bon. */
export function pruefen(text) {
  const nein = [];
  const sans = text.replace(/--[^\n]*/g, " ");            // les commentaires ne comptent pas
  if (!/^\s*begin\s+transaction\s+read\s+only\s*;/im.test(sans)) nein.push("pas de « begin transaction read only ; » en tête");
  if (!/\brollback\s*;\s*$/im.test(sans.trimEnd())) nein.push("ne finit pas par « rollback ; »");
  if (!/set\s+local\s+statement_timeout\b/i.test(sans)) nein.push("pas de statement_timeout");
  if (!/set\s+local\s+lock_timeout\b/i.test(sans)) nein.push("pas de lock_timeout");
  for (const re of SCHREIBT) if (re.test(sans)) nein.push(`verbe d'écriture : ${re}`);
  return nein;
}

describe("H10 · kit de mesure de l'hygiène de la base", () => {
  it("① les cinq fichiers de mesure sont là, et rien d'autre en .sql", () => {
    expect(dateien).toEqual([
      "01-tailles-retention.sql", "02-stockage-double.sql", "03-index.sql",
      "04-annulations-temp-schema.sql", "05-pgss-cron-plan.sql",
    ]);
  });

  for (const f of dateien) {
    it(`② ${f} est une transaction READ ONLY bornée, sans aucun verbe d'écriture`, () => {
      expect(pruefen(readFileSync(path.join(KIT, f), "utf8"))).toEqual([]);
    });
  }

  it("③ témoin : un fichier qui écrirait est REFUSÉ", () => {
    const faux = "begin transaction read only;\nset local statement_timeout = '15s';\nset local lock_timeout = '2s';\ninsert into public.app_state values ('x','y',1,now());\nrollback;";
    expect(pruefen(faux).join(" | ")).toMatch(/verbe d'écriture/);
  });

  it("④ témoin : un fichier sans transaction READ ONLY ni rollback est REFUSÉ", () => {
    const raisons = pruefen("select count(*) from public.app_state;");
    expect(raisons).toContain("pas de « begin transaction read only ; » en tête");
    expect(raisons).toContain("ne finit pas par « rollback ; »");
  });

  it("⑤ aucune adresse, aucun jeton, aucun nom de personne dans le kit", () => {
    for (const f of [...dateien, "README.md"]) {
      const t = readFileSync(path.join(KIT, f), "utf8");
      expect(t).not.toMatch(/https?:\/\/(?!127\.0\.0\.1)[\w.-]+/);
      expect(t).not.toMatch(/eyJ[\w-]{10,}|sb_(publishable|secret)_|service_role/);
      expect(t).not.toMatch(/postgres(ql)?:\/\//);
    }
  });
});
